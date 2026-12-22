import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  Center,
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';

interface JewelryViewer3DProps {
  modelUrl: string;
  metalColor?: string | null;
  stoneColor?: string | null;
}

function createGemEnvMap(stoneColor?: string | null): THREE.DataTexture {
  const width = 128;
  const height = 64;
  const data = new Uint8Array(width * height * 4);

  const rawColor = new THREE.Color(stoneColor || '#173B70');
  const hsl = { h: 0, s: 0, l: 0 };
  rawColor.getHSL(hsl);
  const isLightStone = hsl.l > 0.75;

  const facetCount = 64;
  const seeds: Array<[number, number, number]> = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < facetCount; i++) {
    const y = 1 - (i / (facetCount - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    seeds.push([Math.cos(theta) * radius, y, Math.sin(theta) * radius]);
  }

  const palette: THREE.Color[] = seeds.map((_, idx) => {
    const hash = ((idx * 2654435761) >>> 0) % 100;

    if (isLightStone) {
      if (hash < 20) return new THREE.Color('#FFFFFF');
      if (hash < 52) return new THREE.Color('#E2E8F0');
      if (hash < 80) return new THREE.Color('#64748B');
      return new THREE.Color('#1E293B');
    }

    if (hash < 14) {
      return new THREE.Color('#FFFFFF');
    }
    if (hash < 34) {
      return new THREE.Color().setHSL(hsl.h, Math.min(1, Math.max(hsl.s, 0.92)), 0.62);
    }
    if (hash < 70) {
      return new THREE.Color().setHSL(hsl.h, Math.min(1, Math.max(hsl.s, 0.95)), 0.34);
    }
    return new THREE.Color().setHSL(hsl.h, 0.96, 0.1);
  });

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    const phi = (1 - v) * Math.PI;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const theta = u * Math.PI * 2;
      const dx = sinPhi * Math.cos(theta);
      const dy = cosPhi;
      const dz = sinPhi * Math.sin(theta);

      let bestIdx = 0;
      let bestDot = -2;
      for (let i = 0; i < facetCount; i++) {
        const s = seeds[i];
        const dot = dx * s[0] + dy * s[1] + dz * s[2];
        if (dot > bestDot) {
          bestDot = dot;
          bestIdx = i;
        }
      }

      const c = palette[bestIdx];
      const offset = (y * width + x) * 4;
      data[offset] = Math.round(Math.min(1, c.r) * 255);
      data[offset + 1] = Math.round(Math.min(1, c.g) * 255);
      data[offset + 2] = Math.round(Math.min(1, c.b) * 255);
      data[offset + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function isStoneMesh(child: THREE.Mesh): boolean {
  const meshName = child.name.toLowerCase();
  const firstMat = Array.isArray(child.material) ? child.material[0] : child.material;
  const matName = firstMat?.name?.toLowerCase() || '';

  return (
    meshName.includes('stone') ||
    meshName.includes('gem') ||
    meshName.includes('diamond') ||
    matName.includes('stone') ||
    matName.includes('gem') ||
    matName.includes('diamond')
  );
}

function LoadedGlbModel({
  url,
  metalColor,
  stoneColor,
  onFocusCalculated,
}: {
  url: string;
  metalColor?: string | null;
  stoneColor?: string | null;
  onFocusCalculated?: (focus: [number, number, number], isPendant: boolean) => void;
}) {
  const { scene } = useGLTF(url);

  const gemEnvMap = useMemo(() => createGemEnvMap(stoneColor), [stoneColor]);

  useEffect(() => {
    return () => {
      gemEnvMap.dispose();
    };
  }, [gemEnvMap]);

  const { normalizedScene, focusTarget, isPendant } = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        child.material = Array.isArray(child.material)
          ? child.material.map((m) => m.clone())
          : child.material.clone();
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 0) {
      const scale = 2.1 / maxDim;
      clone.scale.setScalar(scale);
      clone.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    }

    clone.updateMatrixWorld(true);

    const pendantModel = url.toLowerCase().includes('pendant');
    if (!pendantModel) {
      return {
        normalizedScene: clone,
        focusTarget: [0, 0, 0] as [number, number, number],
        isPendant: false,
      };
    }

    const stoneBox = new THREE.Box3();
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh && isStoneMesh(child)) {
        stoneBox.expandByObject(child);
      }
    });

    if (!stoneBox.isEmpty()) {
      const stoneCenter = new THREE.Vector3();
      stoneBox.getCenter(stoneCenter);
      return {
        normalizedScene: clone,
        focusTarget: [stoneCenter.x, stoneCenter.y - 0.09, stoneCenter.z] as [number, number, number],
        isPendant: true,
      };
    }

    const scaledBox = new THREE.Box3().setFromObject(clone);
    return {
      normalizedScene: clone,
      focusTarget: [0, scaledBox.min.y + 0.35, 0] as [number, number, number],
      isPendant: true,
    };
  }, [scene, url]);

  useEffect(() => {
    return () => {
      normalizedScene.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => m.dispose());
        }
      });
    };
  }, [normalizedScene]);

  useEffect(() => {
    onFocusCalculated?.(focusTarget, isPendant);
  }, [focusTarget, isPendant, onFocusCalculated]);

  useEffect(() => {
    normalizedScene.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.material) return;

      child.visible = true;
      const firstMat = Array.isArray(child.material) ? child.material[0] : child.material;

      if (isStoneMesh(child)) {
        const rawColor = new THREE.Color(stoneColor || '#173B70');
        const hsl = { h: 0, s: 0, l: 0 };
        rawColor.getHSL(hsl);

        const isLightStone = hsl.l > 0.75;
        const bodyColor = isLightStone
          ? new THREE.Color('#F2F6FF')
          : new THREE.Color().setHSL(
              hsl.h,
              Math.min(1, Math.max(hsl.s, 0.92)),
              Math.min(0.24, Math.max(0.12, hsl.l * 0.65))
            );

        child.material = new THREE.MeshPhysicalMaterial({
          name: firstMat?.name || 'Stone',
          color: bodyColor,
          metalness: 0.12,
          roughness: 0.015,
          ior: isLightStone ? 2.4 : 1.77,
          reflectivity: 1.0,
          specularIntensity: 1.0,
          clearcoat: 1.0,
          clearcoatRoughness: 0.015,
          transmission: isLightStone ? 0.45 : 0.18,
          thickness: 0.7,
          attenuationColor: bodyColor,
          attenuationDistance: 0.8,
          envMap: gemEnvMap,
          envMapIntensity: isLightStone ? 1.8 : 2.35,
          flatShading: true,
        });
        return;
      }

      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((mat) => {
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;
        mat.metalness = 1;
        mat.roughness = 0.16;
        mat.envMapIntensity = 1.0;
        if (metalColor) {
          mat.color.set(metalColor);
        }
        mat.needsUpdate = true;
      });
    });
  }, [normalizedScene, metalColor, stoneColor, gemEnvMap]);

  return <primitive object={normalizedScene} />;
}

function CameraRig({
  target,
  isPendant,
}: {
  target: [number, number, number];
  isPendant: boolean;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  useEffect(() => {
    if (isPendant) {
      camera.position.set(target[0], target[1] + 0.45, 2.75);
    } else {
      camera.position.set(0, 1.4, 3.6);
    }

    if (controlsRef.current) {
      controlsRef.current.target.set(target[0], target[1], target[2]);
      controlsRef.current.update();
    }
  }, [camera, target, isPendant]);

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      minDistance={isPendant ? 0.75 : 1.6}
      maxDistance={7}
      autoRotate
      autoRotateSpeed={1.2}
    />
  );
}

function FallbackRingMesh({
  metalColor,
  stoneColor,
}: {
  metalColor?: string | null;
  stoneColor?: string | null;
}) {
  return (
    <Center>
      <group rotation={[0.45, 0.3, 0]}>
        <mesh>
          <torusGeometry args={[1, 0.13, 32, 100]} />
          <meshStandardMaterial color={metalColor || '#E5E4E2'} metalness={1} roughness={0.16} />
        </mesh>
        <mesh position={[0, 1.16, 0]}>
          <octahedronGeometry args={[0.3, 1]} />
          <meshPhysicalMaterial
            color={stoneColor || '#102A6B'}
            metalness={0.1}
            roughness={0.02}
            ior={1.77}
            clearcoat={1}
            flatShading
          />
        </mesh>
      </group>
    </Center>
  );
}

class ModelErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function JewelryViewer3D({ modelUrl, metalColor, stoneColor }: JewelryViewer3DProps) {
  const [focusState, setFocusState] = useState<{
    target: [number, number, number];
    isPendant: boolean;
  }>({
    target: [0, 0, 0],
    isPendant: false,
  });

  const handleFocusCalculated = useCallback(
    (target: [number, number, number], isPendant: boolean) => {
      setFocusState((prev) => {
        if (
          prev.isPendant === isPendant &&
          prev.target[0] === target[0] &&
          prev.target[1] === target[1] &&
          prev.target[2] === target[2]
        ) {
          return prev;
        }
        return { target, isPendant };
      });
    },
    []
  );

  const fallbackMesh = <FallbackRingMesh metalColor={metalColor} stoneColor={stoneColor} />;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.4, 3.6], fov: 35 }}
        gl={{
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.98,
          powerPreference: 'high-performance',
        }}
      >
        <color attach="background" args={['#F2EDE6']} />
        <pointLight position={[1.8, 3.5, 2.2]} intensity={2.2} distance={10} color="#FFFFFF" />

        <ModelErrorBoundary fallback={fallbackMesh}>
          <Suspense fallback={fallbackMesh}>
            <LoadedGlbModel
              url={modelUrl}
              metalColor={metalColor}
              stoneColor={stoneColor}
              onFocusCalculated={handleFocusCalculated}
            />
          </Suspense>
        </ModelErrorBoundary>

        <ContactShadows
          position={[0, -1.1, 0]}
          opacity={0.35}
          blur={2.5}
          scale={6}
          far={2}
          frames={1}
          resolution={256}
        />

        <Environment resolution={256}>
          <color attach="background" args={['#6d7580']} />
          <Lightformer form="rect" intensity={3.0} color="#FFFFFF" position={[0, 6, 2]} scale={[12, 4, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#FFFFFF" position={[6, 1, 3]} scale={[4, 8, 1]} />
          <Lightformer form="rect" intensity={2.2} color="#FFF9F0" position={[-6, 1, 3]} scale={[4, 8, 1]} />
          <Lightformer form="rect" intensity={2.0} color="#FFFFFF" position={[0, 2, -6]} scale={[12, 5, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#FFFFFF" position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />
          <Lightformer form="rect" intensity={1} color="#000000" position={[3, 2, -3]} scale={[1.6, 6, 1]} />
          <Lightformer form="rect" intensity={1} color="#000000" position={[-3, 2, 4]} scale={[1.6, 6, 1]} />
          <Lightformer form="rect" intensity={1} color="#000000" position={[0, 2.5, 5]} scale={[6, 1.3, 1]} />
        </Environment>

        <CameraRig target={focusState.target} isPendant={focusState.isPendant} />
      </Canvas>

      <div
        style={{
          position: 'absolute',
          top: '14px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(28, 27, 26, 0.78)',
          color: '#FFFFFF',
          fontSize: '12px',
          padding: '6px 14px',
          letterSpacing: '0.06em',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
        }}
      >
        Потягніть, щоб обертати
      </div>
    </div>
  );
}
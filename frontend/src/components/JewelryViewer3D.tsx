import { Component, Suspense, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Center, Environment, OrbitControls, useGLTF } from '@react-three/drei';

interface JewelryViewer3DProps {
  modelUrl: string;
}

function LoadedGlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

function FallbackRingMesh() {
  return (
    <Center>
      <group rotation={[0.45, 0.3, 0]}>
        <mesh>
          <torusGeometry args={[1, 0.13, 32, 100]} />
          <meshStandardMaterial color="#E5E4E2" metalness={0.92} roughness={0.14} />
        </mesh>
        <mesh position={[0, 1.16, 0]}>
          <octahedronGeometry args={[0.3, 1]} />
          <meshPhysicalMaterial
            color="#173B70"
            metalness={0.1}
            roughness={0.05}
            transmission={0.65}
            ior={1.77}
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

export function JewelryViewer3D({ modelUrl }: JewelryViewer3DProps) {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas camera={{ position: [0, 1.4, 3.6], fov: 42 }}>
        <color attach="background" args={['#F2EDE6']} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 8, 5]} intensity={1.4} />
        <directionalLight position={[-5, -3, -5]} intensity={0.5} />

        <ModelErrorBoundary fallback={<FallbackRingMesh />}>
          <Suspense fallback={<FallbackRingMesh />}>
            <LoadedGlbModel url={modelUrl} />
          </Suspense>
        </ModelErrorBoundary>

        <Environment preset="studio" />
        <OrbitControls enablePan={false} minDistance={1.8} maxDistance={7} autoRotate autoRotateSpeed={1.2} />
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
        Обертайте мишкою · Масштабуйте коліщатком
      </div>
    </div>
  );
}
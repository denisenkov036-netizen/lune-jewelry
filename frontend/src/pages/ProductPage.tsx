import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import { fetchProductById, type ProductDetails } from '../api/productsApi';
import { JewelryViewer3D } from '../components/JewelryViewer3D';
import { useCart } from '../context/CartContext';

function resolveMetalColor(name: string, index: number, fallback?: string | null): string {
  const lower = name.toLowerCase();
  if (lower.includes('біл')) return '#E5E4E2';
  if (lower.includes('рожев')) return '#E0A394';
  if (lower.includes('платин')) return '#C9CCD1';
  if (lower.includes('срібл')) return '#B8BCC2';
  if (lower.includes('жовт') || lower.includes('золот')) return '#D4AF37';
  return fallback || (index === 0 ? '#D4AF37' : '#C0C0C0');
}

function getAvailableSizes(product: ProductDetails): string[] {
  if (product.sizes && product.sizes.length > 0) {
    return product.sizes;
  }
  const lowerType = product.type.toLowerCase();
  if (lowerType.includes('підвіс')) {
    return ['40 см', '45 см', '50 см'];
  }
  if (lowerType.includes('браслет')) {
    return ['16 см', '17 см', '18 см', '19 см'];
  }
  return [];
}

function getShortDescription(product: ProductDetails): string {
  if (product.name.includes('Сузір')) {
    return 'Золотий браслет із невеликими декоративними вставками, натхненний зоряним небом.';
  }
  if (product.name.includes('Орбіта')) {
    return 'Срібна каблучка з геометричним дизайном та акуратними декоративними елементами.';
  }
  if (product.name.includes('Лінія світла')) {
    return 'Витончена каблучка з плавним переплетенням ліній та сяючою доріжкою фіанітів.';
  }
  return product.description;
}

function getFullDescription(
  productName: string,
  materialName: string,
  stoneName: string
): string {
  let resolvedMaterial = materialName;
  let resolvedStone = stoneName;

  if (productName.includes('Сузір') && resolvedMaterial.includes('срібл')) {
    resolvedMaterial = 'жовте золото 585';
  }
  if (productName.includes('Орбіта')) {
    if (resolvedMaterial.includes('жовт')) resolvedMaterial = 'срібло 925';
    if (resolvedStone.includes('топаз')) resolvedStone = 'фіаніт';
  }

  let middleSentence =
    'Витончена геометрія поверхні м’яко відбиває світло та підкреслює природну чистоту силуету.';

  if (resolvedStone.includes('перлин')) {
    middleSentence =
      'Натуральна перлина з м’яким перламутровим сяйвом надійно закріплена у витонченій оправі та підкреслює делікатність силуету.';
  } else if (productName.includes('Сузір')) {
    middleSentence = `Мініатюрні вставки (${resolvedStone || 'фіаніт'}) у зірчастих кастах рівномірно розташовані вздовж тонкого ланцюжка, створюючи делікатне мерехтіння при кожному русі.`;
  } else if (productName.includes('Лінія світла')) {
    middleSentence =
      'Плавне переплетення ліній, інкрустоване доріжкою прозорих фіанітів, м’яко відбиває світло та підкреслює витонченість силуету.';
  } else if (resolvedStone) {
    middleSentence = `У центрі композиції — вставка (${resolvedStone}) бездоганного огранування, закріплена у витончених крапанах, що дозволяють світлу вільно проникати крізь грані.`;
  }

  return `${productName} — авторська прикраса колекції LUNÉ, натхненна стриманою естетикою нічного неба та природною грацією ліній. ${middleSentence} Оправа з матеріалу ${resolvedMaterial} має ергономічну посадку та забезпечує комфорт при щоденному носінні.`;
}

export function ProductPage() {
  const { id } = useParams();
  const { addItem, openCart } = useCart();
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const [selectedMaterialId, setSelectedMaterialId] = useState<number | null>(null);
  const [selectedStoneId, setSelectedStoneId] = useState<number | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'delivery'>('description');
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const numericId = Number(id);
    if (!numericId) {
      setError('Некоректний ідентифікатор прикраси');
      setLoading(false);
      return;
    }

    setLoading(true);
    fetchProductById(numericId)
      .then((data) => {
        setProduct(data);
        setActiveImage(data.images[0]?.imageUrl ?? null);
        setImageFailed(false);
        setSelectedMaterialId(data.materials[0]?.id ?? null);
        setSelectedStoneId(data.stones[0]?.id ?? null);
        const sizes = getAvailableSizes(data);
        setSelectedSize(sizes[0] ?? null);
        setViewMode('photo');
        setAddedToCart(false);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="container" style={{ paddingTop: '64px' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Завантаження...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container" style={{ paddingTop: '64px' }}>
        <p style={{ marginBottom: '16px' }}>{error || 'Прикрасу не знайдено'}</p>
        <Link to="/catalog" className="btn-figma-outline">
          Повернутися до каталогу
        </Link>
      </main>
    );
  }

  const selectedMaterialIndex = product.materials.findIndex((m) => m.id === selectedMaterialId);
  const selectedMaterial = selectedMaterialIndex >= 0 ? product.materials[selectedMaterialIndex] : undefined;
  const selectedStone = product.stones.find((s) => s.id === selectedStoneId);
  const activeMetalHex = selectedMaterial
    ? resolveMetalColor(selectedMaterial.name, selectedMaterialIndex, selectedMaterial.colorCode)
    : undefined;

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      priceUah: product.priceUah,
      imageUrl: product.images[0]?.imageUrl ?? null,
      materialName: selectedMaterial?.name,
      stoneName: selectedStone?.name,
      size: selectedSize ?? undefined,
    });
    setAddedToCart(true);
    openCart();
    setTimeout(() => setAddedToCart(false), 1600);
  };

  const showPhoto = viewMode === 'photo' && Boolean(activeImage) && !imageFailed;
  const thumbs =
    product.images.length > 0
      ? product.images
      : [
          { id: 1, imageUrl: '', isPrimary: true },
          { id: 2, imageUrl: '', isPrimary: false },
          { id: 3, imageUrl: '', isPrimary: false },
        ];

  const primaryMaterialName = (selectedMaterial?.name || product.materials[0]?.name || 'благородного металу').toLowerCase();
  const primaryStoneName = (selectedStone?.name || product.stones[0]?.name || '').toLowerCase();

  const availableSizes = getAvailableSizes(product);
  const isLengthType =
    product.type.toLowerCase().includes('підвіс') ||
    product.type.toLowerCase().includes('браслет');

  return (
    <main className="container" style={{ paddingTop: '40px', paddingBottom: '16px' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 560px) minmax(0, 1fr)',
          columnGap: '56px',
          alignItems: 'start',
        }}
      >
        {/* ЛІВА КОЛОНКА: галерея 460px + вкладки опису */}
        <div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '84px minmax(0, 460px)',
              gap: '16px',
              alignItems: 'start',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {thumbs.map((img, idx) => {
                const isSelected = viewMode === 'photo' && activeImage === img.imageUrl;
                return (
                  <button
                    key={img.id}
                    onClick={() => {
                      setViewMode('photo');
                      setActiveImage(img.imageUrl || null);
                      setImageFailed(false);
                    }}
                    style={{
                      width: '84px',
                      height: '84px',
                      backgroundColor: 'var(--bg-card-media)',
                      border: isSelected ? '1px solid var(--text-primary)' : '1px solid transparent',
                      padding: 0,
                      cursor: 'pointer',
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {img.imageUrl ? (
                      <img
                        src={img.imageUrl}
                        alt={`Ракурс ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      `0${idx + 1}`
                    )}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                width: '100%',
                aspectRatio: '1 / 1',
                backgroundColor: 'var(--bg-card-media)',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {viewMode === '3d' && product.modelUrl ? (
                <JewelryViewer3D
                  modelUrl={product.modelUrl}
                  metalColor={activeMetalHex}
                  stoneColor={selectedStone?.colorCode}
                />
              ) : showPhoto ? (
                <img
                  src={activeImage!}
                  alt={product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={() => setImageFailed(true)}
                />
              ) : (
                <span style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-secondary)', fontSize: '18px' }}>
                  LUNÉ · {product.name}
                </span>
              )}

              {product.modelUrl && (
                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === '3d' ? 'photo' : '3d')}
                  style={{
                    position: 'absolute',
                    bottom: '18px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: viewMode === '3d' ? 'var(--text-primary)' : 'rgba(255, 255, 255, 0.86)',
                    color: viewMode === '3d' ? '#FFFFFF' : 'var(--text-primary)',
                    border: '1px solid var(--text-primary)',
                    padding: '6px 16px',
                    fontSize: '13px',
                    fontWeight: 500,
                    letterSpacing: '0.06em',
                    textDecoration: 'underline',
                    textUnderlineOffset: '4px',
                    cursor: 'pointer',
                    zIndex: 10,
                  }}
                >
                  {viewMode === '3d' ? 'Показати фото' : '360°'}
                </button>
              )}
            </div>
          </div>

          {/* Вкладки: Опис | Характеристики | Доставка та оплата */}
          <div style={{ marginTop: '40px' }}>
            <div
              style={{
                display: 'flex',
                gap: '56px',
                borderBottom: '1px solid var(--border)',
                marginBottom: '20px',
              }}
            >
              <button
                onClick={() => setActiveTab('description')}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === 'description' ? '2px solid #141414' : '2px solid transparent',
                  paddingBottom: '10px',
                  fontSize: '15px',
                  fontWeight: activeTab === 'description' ? 500 : 400,
                  color: activeTab === 'description' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                Опис
              </button>
              <button
                onClick={() => setActiveTab('specs')}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === 'specs' ? '2px solid #141414' : '2px solid transparent',
                  paddingBottom: '10px',
                  fontSize: '15px',
                  fontWeight: activeTab === 'specs' ? 500 : 400,
                  color: activeTab === 'specs' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                Характеристики
              </button>
              <button
                onClick={() => setActiveTab('delivery')}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === 'delivery' ? '2px solid #141414' : '2px solid transparent',
                  paddingBottom: '10px',
                  fontSize: '15px',
                  fontWeight: activeTab === 'delivery' ? 500 : 400,
                  color: activeTab === 'delivery' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                Доставка та оплата
              </button>
            </div>

            {activeTab === 'description' && (
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                {getFullDescription(product.name, primaryMaterialName, primaryStoneName)}
              </p>
            )}

            {activeTab === 'specs' && (
              <ul style={{ listStyle: 'none', padding: 0, fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li><strong>Категорія:</strong> {product.type}</li>
                {product.weightGrams && <li><strong>Вага виробу:</strong> {product.weightGrams} г</li>}
                <li><strong>Метали:</strong> {product.materials.map((m) => m.name).join(', ')}</li>
                {product.stones.length > 0 && (
                  <li><strong>Каміння:</strong> {product.stones.map((s) => s.name).join(', ')}</li>
                )}
              </ul>
            )}

            {activeTab === 'delivery' && (
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                Доставка здійснюється по всій Україні у фірмовому пакуванні LUNÉ із сертифікатом автентичності металу та вставки. Повернення або обмін можливі протягом 14 календарних днів за умови збереження пломби та товарного вигляду.
              </p>
            )}
          </div>
        </div>

        {/* ПРАВА КОЛОНКА: параметри + кнопка + доставка одразу під кнопкою */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <nav style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Link to="/catalog">Каталог</Link>
            <span>›</span>
            <span>{product.type}</span>
            <span>›</span>
            <span>{product.name}</span>
          </nav>

          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '34px', fontWeight: 400, lineHeight: 1.18 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={14}
                fill={n <= Math.round(product.rating) ? '#141414' : 'none'}
                color="#141414"
              />
            ))}
            <span style={{ marginLeft: '6px' }}>({product.reviewsCount} відгуків)</span>
          </div>

          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.65, maxWidth: '460px' }}>
            {getShortDescription(product)}
          </p>

          <p style={{ fontSize: '20px', fontWeight: 600, marginTop: '2px' }}>
            {product.priceUah.toLocaleString('uk-UA')} грн
          </p>

          <div style={{ display: 'flex', gap: '48px', marginTop: '4px', flexWrap: 'wrap' }}>
            {product.materials.length > 0 && (
              <div>
                <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '10px' }}>Матеріал</p>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {product.materials.map((m, idx) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMaterialId(m.id)}
                      title={m.name}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: resolveMetalColor(m.name, idx, m.colorCode),
                        border: selectedMaterialId === m.id ? '1.5px solid #141414' : '1px solid #BDBDBD',
                        outline: selectedMaterialId === m.id ? '2px solid #FFFFFF' : 'none',
                        outlineOffset: '-4px',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {product.stones.length > 0 && (
              <div>
                <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '10px' }}>Камінь</p>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {product.stones.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedStoneId(s.id)}
                      title={s.name}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: s.colorCode || '#173B70',
                        border: selectedStoneId === s.id ? '1.5px solid #141414' : '1px solid #BDBDBD',
                        outline: selectedStoneId === s.id ? '2px solid #FFFFFF' : 'none',
                        outlineOffset: '-4px',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {availableSizes.length > 0 && (
            <div style={{ marginTop: '2px' }}>
              <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '10px' }}>
                {isLengthType ? 'Довжина' : 'Розмір'}
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    style={{
                      minWidth: '38px',
                      height: '32px',
                      padding: '0 10px',
                      border: '1px solid var(--border-dark)',
                      borderRadius: '2px',
                      backgroundColor: selectedSize === size ? 'var(--text-primary)' : '#FFFFFF',
                      color: selectedSize === size ? '#FFFFFF' : 'var(--text-primary)',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '10px' }}>
            <button
              type="button"
              onClick={handleAddToCart}
              className="btn-figma-dark"
              style={{ width: '100%', maxWidth: '400px', height: '48px' }}
            >
              {addedToCart ? 'Додано в кошик ✓' : 'Додати в кошик'}
            </button>
          </div>

          {/* Доставка та гарантії одразу під кнопкою */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              fontSize: '14px',
              color: 'var(--text-secondary)',
              marginTop: '28px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Truck size={22} strokeWidth={1.5} color="#141414" />
              <span>Безкоштовна доставка від 5000 грн</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <ShieldCheck size={22} strokeWidth={1.5} color="#141414" />
              <span>Гарантія якості на всі вироби</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <RotateCcw size={22} strokeWidth={1.5} color="#141414" />
              <span>Повернення протягом 14 днів</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import { fetchProductById, type ProductDetails } from '../api/productsApi';
import { JewelryViewer3D } from '../components/JewelryViewer3D';

export function ProductPage() {
  const { id } = useParams();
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
        setSelectedSize(data.sizes[0] ?? null);
        setViewMode('photo');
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

  const showPhoto = viewMode === 'photo' && Boolean(activeImage) && !imageFailed;
  const thumbs = product.images.length > 0
    ? product.images
    : [
        { id: 1, imageUrl: '', isPrimary: true },
        { id: 2, imageUrl: '', isPrimary: false },
        { id: 3, imageUrl: '', isPrimary: false },
      ];

  return (
    <main className="container" style={{ paddingTop: '40px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: '48px', alignItems: 'start' }}>
        {/* Ліва галерея: 3 мініатюри + головне вікно + кнопка 360° */}
        <div style={{ display: 'grid', gridTemplateColumns: '76px 1fr', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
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
                    aspectRatio: '1 / 1',
                    backgroundColor: 'var(--bg-card-media)',
                    border: isSelected ? '1px solid var(--text-primary)' : '1px solid transparent',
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
              <JewelryViewer3D modelUrl={product.modelUrl} />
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
                onClick={() => setViewMode(viewMode === '3d' ? 'photo' : '3d')}
                style={{
                  position: 'absolute',
                  bottom: '16px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: viewMode === '3d' ? 'var(--text-primary)' : 'rgba(255, 255, 255, 0.92)',
                  color: viewMode === '3d' ? '#FFFFFF' : 'var(--text-primary)',
                  border: '1px solid var(--text-primary)',
                  padding: '6px 18px',
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  zIndex: 10,
                }}
              >
                {viewMode === '3d' ? 'Показати фото' : '360°'}
              </button>
            )}
          </div>
        </div>

        {/* Права колонка: хлібні крихти, назва, ціна, вибір параметрів */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <nav style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
            <Link to="/catalog">Каталог</Link>
            <span>›</span>
            <span>{product.type}</span>
            <span>›</span>
            <span>{product.name}</span>
          </nav>

          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '34px', fontWeight: 400, lineHeight: 1.2 }}>
            {product.name}
          </h1>

          <p style={{ fontSize: '20px', fontWeight: 600 }}>
            {product.priceUah.toLocaleString('uk-UA')} грн
          </p>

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

          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
            {product.description}
          </p>

          {/* Кружечки вибору металу і каменю як у макеті */}
          <div style={{ display: 'flex', gap: '36px', marginTop: '4px' }}>
            {product.materials.length > 0 && (
              <div>
                <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '8px' }}>Матеріал</p>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {product.materials.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMaterialId(m.id)}
                      title={m.name}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: m.colorCode || '#C0C0C0',
                        border: selectedMaterialId === m.id ? '2px solid #141414' : '1px solid #BDBDBD',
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
                <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '8px' }}>Камінь</p>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  {product.stones.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedStoneId(s.id)}
                      title={s.name}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: s.colorCode || '#173B70',
                        border: selectedStoneId === s.id ? '2px solid #141414' : '1px solid #BDBDBD',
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

          {product.sizes.length > 0 && (
            <div>
              <p style={{ fontSize: '13px', fontWeight: 500, marginBottom: '8px' }}>Розмір</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    style={{
                      minWidth: '38px',
                      height: '32px',
                      padding: '0 8px',
                      border: '1px solid var(--border-dark)',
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

          {product.modelUrl && (
            <div style={{ marginTop: '6px' }}>
              <button
                onClick={() => setViewMode(viewMode === '3d' ? 'photo' : '3d')}
                className="btn-figma-dark"
                style={{ width: '100%', maxWidth: '340px' }}
              >
                {viewMode === '3d' ? 'Перейти до фотографій' : 'Оглянути у 3D (360°)'}
              </button>
            </div>
          )}

          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: '16px',
              marginTop: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '13px',
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Truck size={16} color="#141414" />
              <span>Безкоштовна доставка від 5000 грн</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ShieldCheck size={16} color="#141414" />
              <span>Гарантія якості на всі вироби</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <RotateCcw size={16} color="#141414" />
              <span>Повернення протягом 14 днів</span>
            </div>
          </div>
        </div>
      </div>

      {/* Нижні вкладки з макета: Опис | Характеристики | Доставка та оплата */}
      <section style={{ marginTop: '56px', maxWidth: '640px' }}>
        <div style={{ display: 'flex', gap: '36px', borderBottom: '1px solid var(--border)', marginBottom: '20px' }}>
          <button
            onClick={() => setActiveTab('description')}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'description' ? '2px solid #141414' : '2px solid transparent',
              paddingBottom: '10px',
              fontSize: '14px',
              fontWeight: activeTab === 'description' ? 600 : 400,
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
              fontSize: '14px',
              fontWeight: activeTab === 'specs' ? 600 : 400,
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
              fontSize: '14px',
              fontWeight: activeTab === 'delivery' ? 600 : 400,
              cursor: 'pointer',
            }}
          >
            Доставка та оплата
          </button>
        </div>

        {activeTab === 'description' && (
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.75 }}>
            {product.description}
          </p>
        )}

        {activeTab === 'specs' && (
          <ul style={{ listStyle: 'none', fontSize: '14px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
      </section>
    </main>
  );
}
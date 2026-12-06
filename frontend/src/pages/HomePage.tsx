import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { fetchProducts, type ProductListItem } from '../api/productsApi';
import { ProductCard } from '../components/ProductCard';

const CATEGORIES = [
  { id: 1, title: 'Каблучки' },
  { id: 2, title: 'Сережки' },
  { id: 3, title: 'Підвіски' },
  { id: 4, title: 'Браслети' },
];

export function HomePage() {
  const [bestsellers, setBestsellers] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts({ featured: true })
      .then((items) => setBestsellers(items.slice(0, 4)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      {/* Hero-банер як у макеті */}
      <section style={{ backgroundColor: 'var(--bg-surface)', padding: '88px 0 56px' }}>
        <div className="container">
          <div style={{ maxWidth: '480px' }}>
            <p style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '12px' }}>
              Ювелірний бренд
            </p>
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(48px, 6vw, 68px)',
                fontWeight: 400,
                letterSpacing: '0.1em',
                lineHeight: 1.05,
                marginBottom: '20px',
              }}
            >
              LUNÉ
            </h1>
            <p style={{ fontSize: '17px', color: 'var(--text-primary)', marginBottom: '36px', maxWidth: '340px' }}>
              Прикраси, які підкреслюють твою унікальність
            </p>

            <Link to="/catalog" className="btn-figma-outline">
              Перейти до каталогу
              <ArrowRight size={16} />
            </Link>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                marginTop: '64px',
                fontSize: '12px',
                color: 'var(--text-secondary)',
              }}
            >
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>01</span>
              <span>02</span>
              <span>03</span>
              <ArrowRight size={14} />
            </div>
          </div>
        </div>
      </section>

      {/* Популярні категорії */}
      <section className="container" style={{ paddingTop: '64px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 500 }}>Популярні категорії</h2>
          <Link to="/catalog" style={{ fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            Переглянути всі <ArrowRight size={14} />
          </Link>
        </div>

        <div className="products-grid-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog?typeId=${cat.id}`}
              style={{
                aspectRatio: '1.15 / 1',
                backgroundColor: 'var(--bg-card-media)',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                padding: '20px',
                fontSize: '14px',
                fontWeight: 500,
                transition: 'opacity 0.2s',
              }}
            >
              {cat.title}
            </Link>
          ))}
        </div>
      </section>

      {/* Бестселери */}
      <section className="container" style={{ paddingTop: '64px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 500 }}>Бестселери</h2>
          <Link to="/catalog" style={{ fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            Переглянути всі <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Завантаження...</p>
        ) : (
          <div className="products-grid-4">
            {bestsellers.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        )}
      </section>

      {/* Банер "Більше, ніж прикраси" */}
      <section id="about-brand" className="container" style={{ paddingTop: '72px' }}>
        <div style={{ backgroundColor: 'var(--bg-card-media)', padding: '56px 64px' }}>
          <div style={{ maxWidth: '420px' }}>
            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '14px', letterSpacing: '0.12em', marginBottom: '12px' }}>
              LUNÉ
            </p>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 400, marginBottom: '16px' }}>
              Більше, ніж прикраси
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '28px', lineHeight: 1.6 }}>
              Ми створюємо прикраси, які стають частиною твоєї історії. Кожна деталь — це поєднання естетики, якості та сенсу.
            </p>
            <Link to="/catalog" className="btn-figma-outline">
              Дізнатися більше
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
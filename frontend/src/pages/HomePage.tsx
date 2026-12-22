import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { fetchProducts, type ProductListItem } from '../api/productsApi';
import { ProductCard } from '../components/ProductCard';

const HERO_SLIDES = [
  {
    subtitle: 'Ювелірний бренд',
    title: 'LUNÉ',
    text: 'Прикраси, які підкреслюють твою унікальність',
    link: '/catalog',
    cta: 'Перейти до каталогу',
    image: '/images/home/hero-1.jpg',
  },
  {
    subtitle: 'Ювелірний бренд',
    title: 'ПОЗА ЧАСОМ',
    text: 'Прикраси, які підкреслюють твою унікальність',
    link: '/catalog',
    cta: 'Переглянути каталог',
    image: '/images/home/hero-2.jpg',
  },
  {
    subtitle: 'Ювелірний бренд',
    title: 'LUNÉ 360°',
    text: 'Прикраси, які підкреслюють твою унікальність',
    link: '/product/1',
    cta: 'Спробувати 3D-огляд',
    image: '/images/home/hero-3.jpg',
  },
];

const CATEGORIES = [
  { id: 1, title: 'Каблучки', image: '/images/home/cat-rings.jpg', imgTransform: 'translateY(-10px)' },
  { id: 2, title: 'Сережки', image: '/images/home/cat-earrings.jpg', imgTransform: 'translateY(-10px)' },
  { id: 3, title: 'Підвіски', image: '/images/home/cat-pendants.jpg', imgTransform: 'none' },
  { id: 4, title: 'Браслети', image: '/images/home/cat-bracelets.jpg', imgTransform: 'translateY(-18px) scale(0.92)' },
];

export function HomePage() {
  const [bestsellers, setBestsellers] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    fetchProducts({ featured: true })
      .then((items) => setBestsellers(items.slice(0, 4)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  return (
    <main>
      {/* Hero-банер без автоперемикання і стрибків */}
      <section
        className="hero-section"
        style={{
          backgroundColor: 'var(--bg-surface)',
          backgroundImage: `url(${currentSlide.image})`,
          backgroundSize: 'cover',
          backgroundPosition: 'right center',
          height: '500px',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          overflow: 'hidden',
          transition: 'background-image 0.3s ease',
        }}
      >
        <div className="container" style={{ width: '100%', position: 'relative', zIndex: 2 }}>
          <div className="hero-content" style={{ maxWidth: '480px' }}>
            <p style={{ fontSize: '15px', color: '#2B2B2B', marginBottom: '10px', fontWeight: 500 }}>
              {currentSlide.subtitle}
            </p>
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(42px, 4.5vw, 56px)',
                fontWeight: 400,
                letterSpacing: '0.08em',
                lineHeight: 1.05,
                marginBottom: '16px',
                color: '#141414',
                whiteSpace: 'nowrap',
              }}
            >
              {currentSlide.title}
            </h1>
            <p
              style={{
                fontSize: '17px',
                color: '#1F1F1F',
                marginBottom: '28px',
                lineHeight: 1.5,
              }}
            >
              {currentSlide.text}
            </p>

            <Link to={currentSlide.link} className="btn-figma-outline">
              {currentSlide.cta}
              <ArrowRight size={16} />
            </Link>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '40px',
              }}
            >
              {HERO_SLIDES.map((_, idx) => {
                const active = slideIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Слайд ${idx + 1}`}
                    style={{
                      minWidth: '38px',
                      height: '38px',
                      padding: '0 6px',
                      background: 'none',
                      border: 'none',
                      borderBottom: active ? '2px solid #141414' : '2px solid transparent',
                      cursor: 'pointer',
                      color: active ? '#141414' : '#4A4A4A',
                      fontWeight: active ? 700 : 500,
                      fontSize: '15px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    0{idx + 1}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                aria-label="Наступний слайд"
                style={{
                  minWidth: '38px',
                  height: '38px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#141414',
                }}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Популярні категорії */}
      <section className="container" style={{ paddingTop: '64px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 500 }}>Популярні категорії</h2>
          <Link to="/catalog" style={{ fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#141414' }}>
            Переглянути всі <ArrowRight size={14} />
          </Link>
        </div>

        <div className="products-grid-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/catalog?typeId=${cat.id}`}
              style={{
                position: 'relative',
                aspectRatio: '1 / 1',
                backgroundColor: '#FFFFFF',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                padding: '20px',
                fontSize: '15px',
                fontWeight: 500,
                color: '#141414',
              }}
            >
              <img
                src={cat.image}
                alt={cat.title}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: cat.id === 3 ? 'top center' : 'center',
                  transform: cat.imgTransform,
                }}
              />
              <span
                style={{
                  position: 'relative',
                  zIndex: 1,
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  padding: '6px 14px',
                }}
              >
                {cat.title}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Бестселери */}
      <section className="container" style={{ paddingTop: '64px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 500 }}>Бестселери</h2>
          <Link to="/catalog" style={{ fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#141414' }}>
            Переглянути всі <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Завантаження...</p>
        ) : (
          <div className="products-grid-4 bestsellers-grid">
            {bestsellers.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        )}
      </section>

      {/* Банер "Більше, ніж прикраси" */}
      <section id="about-brand" className="container" style={{ paddingTop: '56px' }}>
        <div
          className="about-banner-box"
          style={{
            backgroundImage: 'url(/images/home/about-banner.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'right center',
            minHeight: '340px',
            display: 'flex',
            alignItems: 'center',
            padding: '56px 64px',
            color: '#F4F2EE',
          }}
        >
          <div style={{ maxWidth: '420px' }}>
            <p
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '20px',
                letterSpacing: '0.12em',
                marginBottom: '12px',
                color: '#D4AF37',
              }}
            >
              LUNÉ
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '28px',
                fontWeight: 400,
                marginBottom: '16px',
                color: '#FFFFFF',
              }}
            >
              Більше, ніж прикраси
            </h2>
            <p style={{ fontSize: '15px', color: '#E5E4E2', marginBottom: '28px', lineHeight: 1.6 }}>
              Ми створюємо прикраси, які стають частиною твоєї історії. Кожна деталь — це поєднання естетики, якості та сенсу.
            </p>
            <Link
              to="/about"
              className="btn-figma-outline"
              style={{
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                borderColor: 'rgba(255, 255, 255, 0.75)',
              }}
            >
              Дізнатися більше
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
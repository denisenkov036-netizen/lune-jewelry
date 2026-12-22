import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';

const MODELS_3D_SHOWCASE = [
  {
    id: 1,
    name: 'Каблучка «Нічний сапфір»',
    note: 'Огранений сапфір у чотирьох крапанах та ергономічна шинка',
    image: '/images/products/ring-night-sapphire.jpg',
  },
  {
    id: 2,
    name: 'Сережки «Квітка опівночі»',
    note: 'Ажурні пелюстки сакури з детальною інкрустацією',
    image: '/images/products/earrings-midnight-flower.jpg',
  },
  {
    id: 3,
    name: 'Підвіска «Серп місяця»',
    note: 'Лаконічний півмісяць із мініатюрним синім каменем',
    image: '/images/products/pendant-crescent-moon.jpg',
  },
];

export function AboutPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [hash]);

  return (
    <main className="container lune-about-page">
      {/* 1. Історія та філософія бренду */}
      <section className="lune-about-hero">
        <div className="lune-about-hero-text">
          <p className="lune-about-eyebrow">Про бренд</p>
          <h1 className="lune-about-title">
            LUNÉ — стримана естетика нічного неба
          </h1>
          <p className="lune-about-lead">
            Ми створюємо мінімалістичні ювелірні прикраси, натхненні природною
            грацією ліній, місячним світлом і позачасовими формами. Кожен виріб
            продуманий так, щоб органічно доповнювати як щоденний, так і
            вечірній образ.
          </p>
          <p className="lune-about-body">
            У колекції поєднано благородні метали — срібло 925 проби, золото 585
            проби та платину — із делікатними вставками сапфірів, перлів і
            фіанітів. Для нас важлива чесність у деталях: від посадки виробу до
            того, як світло грає на гранях каменю.
          </p>

          <div className="lune-about-stats">
            <div>
              <strong>925 / 585</strong>
              <span>Проби благородних металів</span>
            </div>
            <div>
              <strong>360°</strong>
              <span>Інтерактивний 3D-огляд прикрас</span>
            </div>
            <div>
              <strong>14 днів</strong>
              <span>Гарантований обмін і повернення</span>
            </div>
          </div>
        </div>

        <div className="lune-about-hero-media">
          <img
            src="/images/products/ring-night-sapphire-2.jpg"
            alt="Колекція прикрас LUNÉ"
            style={{ objectPosition: 'center' }}
          />
        </div>
      </section>

      {/* 2. 3D-візуалізація */}
      <section id="craft-3d" className="lune-about-section">
        <div style={{ maxWidth: '580px', marginBottom: '28px' }}>
          <p className="lune-about-eyebrow">Технології та деталізація</p>
          <h2 className="lune-about-h2" style={{ marginBottom: '12px' }}>
            Розглянь прикрасу з усіх боків
          </h2>
          <p className="lune-about-section-desc">
            Ключові моделі колекції створені в 3D — обертай виріб на 360°,
            наближай дрібні деталі та перемикай відтінок металу прямо в картці
            товару.
          </p>
        </div>

        <div className="lune-about-3d-grid">
          {MODELS_3D_SHOWCASE.map((item) => (
            <Link
              key={item.id}
              to={`/product/${item.id}`}
              className="lune-about-3d-card"
            >
              <div className="lune-about-3d-media">
                <img src={item.image} alt={item.name} />
                <span className="lune-about-3d-badge">
                  <Box size={13} strokeWidth={1.6} />
                  3D
                </span>
              </div>
              <h3>{item.name}</h3>
              <p>{item.note}</p>
              <span className="lune-about-3d-link">
                Оглянути в 360° <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Доставка та оплата */}
      <section id="delivery" className="lune-about-section lune-about-divider">
        <p className="lune-about-eyebrow">Сервіс</p>
        <h2 className="lune-about-h2" style={{ marginBottom: '28px' }}>
          Доставка та оплата
        </h2>

        <div className="lune-about-info-grid">
          <div className="lune-about-info-card">
            <Truck size={24} strokeWidth={1.5} color="#141414" />
            <h3>Доставка по Україні</h3>
            <p>
              Відправляємо замовлення у фірмовому пакуванні LUNÉ із сертифікатом
              автентичності. Для замовлень від 5 000 грн доставка безкоштовна.
            </p>
          </div>

          <div className="lune-about-info-card">
            <CreditCard size={24} strokeWidth={1.5} color="#141414" />
            <h3>Зручна оплата</h3>
            <p>
              Доступна оплата банківською карткою, безготівковий розрахунок або
              оплата після огляду виробу у відділенні служби доставки.
            </p>
          </div>

          <div className="lune-about-info-card">
            <RotateCcw size={24} strokeWidth={1.5} color="#141414" />
            <h3>Обмін і гарантія</h3>
            <p>
              На всі прикраси діє гарантія якості. Повернення або обмін
              можливі протягом 14 календарних днів за умови збереження пломби.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Контакти */}
      <section id="contacts" className="lune-about-section lune-about-divider">
        <div className="lune-about-contacts">
          <div>
            <p className="lune-about-eyebrow">Зв’язок із нами</p>
            <h2 className="lune-about-h2" style={{ marginBottom: '14px' }}>
              Контакти
            </h2>
            <p className="lune-about-body" style={{ maxWidth: '460px' }}>
              Допоможемо підібрати розмір каблучки, довжину ланцюжка або
              порадимо подарунок із колекції LUNÉ.
            </p>

            <div className="lune-about-contact-list">
              <div>
                <Phone size={18} strokeWidth={1.5} />
                <span>+38 (050) 123-45-67</span>
              </div>
              <div>
                <Mail size={18} strokeWidth={1.5} />
                <span>hello@lune-jewelry.ua</span>
              </div>
              <div>
                <MapPin size={18} strokeWidth={1.5} />
                <span>м. Харків, вул. Сумська, 24 (шоурум за записом)</span>
              </div>
              <div>
                <Clock size={18} strokeWidth={1.5} />
                <span>Пн–Сб: 10:00 – 19:00</span>
              </div>
            </div>
          </div>

          <div className="lune-about-cta-box">
            <ShieldCheck size={28} strokeWidth={1.4} color="#B69666" />
            <h3>Готові обрати свою прикрасу?</h3>
            <p>
              Перегляньте повний каталог із фільтрами за типом виробу, металом,
              каменем та діапазоном цін.
            </p>
            <Link to="/catalog" className="btn-figma-dark">
              Перейти до каталогу
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
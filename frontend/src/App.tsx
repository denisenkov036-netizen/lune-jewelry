import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { CartProvider } from './context/CartContext';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';
import { AboutPage } from './pages/AboutPage';

function LuneEmblem() {
  return (
    <svg
      width="26"
      height="28"
      viewBox="0 0 24 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M12 1.2L12.65 3.15L14.6 3.8L12.65 4.45L12 6.4L11.35 4.45L9.4 3.8L11.35 3.15L12 1.2Z"
        fill="#B69666"
      />
      <path
        d="M12 10.6L13.15 14.05L16.6 15.2L13.15 16.35L12 19.8L10.85 16.35L7.4 15.2L10.85 14.05L12 10.6Z"
        fill="#B69666"
      />
      <path
        d="M5.1 9.4C3.75 11.05 2.95 13.15 2.95 15.45C2.95 20.55 7.0 24.7 12 24.7C17.0 24.7 21.05 20.55 21.05 15.45C21.05 13.15 20.25 11.05 18.9 9.4C19.65 10.85 20.08 12.5 20.08 14.25C20.08 19.0 16.46 22.85 12 22.85C7.54 22.85 3.92 19.0 3.92 14.25C3.92 12.5 4.35 10.85 5.1 9.4Z"
        fill="#B69666"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <CartDrawer />

          <div style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/product/:id" element={<ProductPage />} />
              <Route path="/about" element={<AboutPage />} />
            </Routes>
          </div>

          <footer className="footer">
            <div className="container">
              <div className="footer-top">
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontFamily: 'var(--font-heading)', fontSize: '38px', letterSpacing: '0.14em', lineHeight: 1 }}>
                    <span>LUNÉ</span>
                    <LuneEmblem />
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                    Ювелірний бренд
                  </div>
                </div>

                <nav style={{ display: 'flex', gap: '36px', fontSize: '14px', flexWrap: 'wrap' }}>
                  <Link to="/catalog">Каталог</Link>
                  <Link to="/about">Про бренд</Link>
                  <Link to="/about#delivery">Доставка та оплата</Link>
                  <Link to="/about#contacts">Контакти</Link>
                </nav>

                <div style={{ display: 'flex', gap: '24px', alignItems: 'center', color: 'var(--text-primary)' }}>
                  <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                    <InstagramIcon />
                  </a>
                  <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                    <FacebookIcon />
                  </a>
                  <a href="tel:+380501234567" aria-label="Телефон">
                    <Phone size={26} strokeWidth={1.6} />
                  </a>
                </div>
              </div>

              <div className="footer-bottom">
                <span>© 2026 LUNÉ. Усі права захищені</span>
                <span>Політика конфіденційності</span>
              </div>
            </div>
          </footer>
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
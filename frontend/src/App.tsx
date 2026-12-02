import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductPage } from './pages/ProductPage';

export function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />

        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
          </Routes>
        </div>

        <footer className="footer">
          <div className="container">
            <div className="footer-top">
              <div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '26px', letterSpacing: '0.14em' }}>
                  LUNÉ
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Ювелірний бренд
                </div>
              </div>

              <nav style={{ display: 'flex', gap: '32px', fontSize: '13px', flexWrap: 'wrap' }}>
                <Link to="/catalog">Каталог</Link>
                <a href="/#about-brand">Про нас</a>
                <Link to="/catalog">Доставка та оплата</Link>
                <a href="/#about-brand">Контакти</a>
              </nav>
            </div>

            <div className="footer-bottom">
              <span>© 2026 LUNÉ. Усі права захищені</span>
              <span>Політика конфіденційності</span>
            </div>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
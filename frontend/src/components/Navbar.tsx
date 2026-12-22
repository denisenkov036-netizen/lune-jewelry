import { useState, type FormEvent } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

function LuneEmblem() {
  return (
    <svg
      width="33"
      height="36"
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

const getNavItemStyle = (isActive: boolean) => ({
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: '16px',
  lineHeight: 1.2,
  padding: '6px 0',
  borderBottom: isActive ? '1.5px solid var(--text-primary)' : '1.5px solid transparent',
});

export function Navbar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { totalCount, openCart } = useCart();

  const isCatalogPage =
    location.pathname === '/catalog' || location.pathname.startsWith('/catalog/');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/catalog?search=${encodeURIComponent(trimmed)}` : '/catalog');
  };

  return (
    <header className="navbar">
      <div
        className="container navbar-inner"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
        }}
      >
        <NavLink
          to="/"
          className="brand-logo"
          style={{
            justifySelf: 'start',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '32px',
            lineHeight: 1,
          }}
        >
          <span>LUNÉ</span>
          <LuneEmblem />
        </NavLink>

        <nav
          className="nav-links"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '44px',
          }}
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            style={({ isActive }) => getNavItemStyle(isActive)}
          >
            Головна
          </NavLink>
          <NavLink
            to="/catalog"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            style={({ isActive }) => getNavItemStyle(isActive)}
          >
            Каталог
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            style={({ isActive }) => getNavItemStyle(isActive)}
          >
            Про бренд
          </NavLink>
        </nav>

        <div
          style={{
            justifySelf: 'end',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
          }}
        >
          {!isCatalogPage && (
            <form onSubmit={handleSearch} className="header-search">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Пошук прикрас..."
              />
              <button
                type="submit"
                aria-label="Пошук"
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  color: 'var(--text-primary)',
                }}
              >
                <Search size={17} strokeWidth={1.7} />
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={openCart}
            className="lune-cart-btn"
            aria-label="Відкрити кошик"
          >
            <ShoppingBag size={21} strokeWidth={1.5} />
            {totalCount > 0 && <span className="lune-cart-badge">{totalCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
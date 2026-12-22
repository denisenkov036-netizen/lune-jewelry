import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function CartDrawer() {
  const {
    items,
    totalCount,
    totalPrice,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="lune-cart-backdrop" onClick={closeCart}>
      <aside
        className="lune-cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Кошик"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lune-cart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={19} strokeWidth={1.5} />
            <h2 className="lune-cart-title">Кошик ({totalCount})</h2>
          </div>
          <button
            type="button"
            className="lune-cart-close"
            onClick={closeCart}
            aria-label="Закрити кошик"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className="lune-cart-body">
          {items.length === 0 ? (
            <div className="lune-cart-empty">
              <ShoppingBag size={36} strokeWidth={1.2} color="#9a948c" />
              <p>Кошик поки що порожній.</p>
              <Link to="/catalog" className="btn-figma-outline" onClick={closeCart}>
                Перейти до каталогу
              </Link>
            </div>
          ) : (
            <ul className="lune-cart-list">
              {items.map((item) => {
                const details = [item.materialName, item.stoneName, item.size]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <li key={item.key} className="lune-cart-item">
                    <Link
                      to={`/product/${item.productId}`}
                      className="lune-cart-thumb"
                      onClick={closeCart}
                    >
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} />
                      ) : (
                        <span>LUNÉ</span>
                      )}
                    </Link>

                    <div className="lune-cart-info">
                      <div className="lune-cart-top-row">
                        <Link
                          to={`/product/${item.productId}`}
                          className="lune-cart-name"
                          onClick={closeCart}
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          className="lune-cart-remove"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Видалити ${item.name}`}
                        >
                          <Trash2 size={15} strokeWidth={1.5} />
                        </button>
                      </div>

                      {details && <p className="lune-cart-meta">{details}</p>}

                      <div className="lune-cart-bottom-row">
                        <div className="lune-cart-qty">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, -1)}
                            aria-label="Зменшити кількість"
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, 1)}
                            aria-label="Збільшити кількість"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <span className="lune-cart-price">
                          {(item.priceUah * item.quantity).toLocaleString('uk-UA')} грн
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="lune-cart-footer">
            <div className="lune-cart-total">
              <span>Разом</span>
              <strong>{totalPrice.toLocaleString('uk-UA')} грн</strong>
            </div>

            <button
              type="button"
              className="btn-figma-dark"
              style={{ width: '100%', height: '44px' }}
              onClick={closeCart}
            >
              Продовжити покупки
            </button>

            <button
              type="button"
              className="lune-cart-clear"
              onClick={clearCart}
            >
              Очистити кошик
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
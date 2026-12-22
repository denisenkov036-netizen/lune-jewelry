import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box } from 'lucide-react';
import { type ProductListItem } from '../api/productsApi';

interface ProductCardProps {
  product: ProductListItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(product.primaryImage) && !imageFailed;

  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-card-media">
        {showImage ? (
          <img
            src={product.primaryImage!}
            alt={product.name}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span style={{ fontFamily: 'var(--font-heading)', color: 'var(--text-secondary)', fontSize: '15px' }}>
            LUNÉ · {product.type}
          </span>
        )}

        {product.has3D && (
          <span className="badge-3d">
            <Box size={12} />
            3D
          </span>
        )}
      </div>

      <div>
        <div className="product-title">{product.name}</div>
        <div
          className="product-price"
          style={{
            color: '#4A4A4A',
            fontSize: '14px',
            fontWeight: 400,
            marginTop: '4px',
          }}
        >
          {product.priceUah.toLocaleString('uk-UA')} грн
        </div>
      </div>
    </Link>
  );
}
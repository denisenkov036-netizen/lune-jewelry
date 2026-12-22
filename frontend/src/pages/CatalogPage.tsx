import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import {
  fetchFilters,
  fetchProducts,
  type FiltersResponse,
  type ProductListItem,
} from '../api/productsApi';
import { ProductCard } from '../components/ProductCard';

interface PriceRangeFilterProps {
  minLimit?: number;
  maxLimit?: number;
  minPrice: number;
  maxPrice: number;
  onChange: (min: number, max: number) => void;
}

function PriceRangeFilter({
  minLimit = 0,
  maxLimit = 50000,
  minPrice,
  maxPrice,
  onChange,
}: PriceRangeFilterProps) {
  const step = 500;
  const minPercent = ((minPrice - minLimit) / (maxLimit - minLimit)) * 100;
  const maxPercent = ((maxPrice - minLimit) / (maxLimit - minLimit)) * 100;

  const handleMinInput = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.max(minLimit, Math.min(parsed, maxPrice - step));
    onChange(clamped, maxPrice);
  };

  const handleMaxInput = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(maxLimit, Math.max(parsed, minPrice + step));
    onChange(minPrice, clamped);
  };

  return (
    <div className="lune-price-box">
      <div className="lune-price-header">
        <span className="lune-price-title">Ціна</span>
        <span className="lune-price-value">
          {minPrice.toLocaleString('uk-UA')} – {maxPrice.toLocaleString('uk-UA')} грн
        </span>
      </div>

      <div className="lune-price-inputs">
        <input
          type="number"
          className="lune-price-input"
          min={minLimit}
          max={maxPrice - step}
          step={step}
          value={minPrice}
          placeholder="Від"
          aria-label="Ціна від"
          onChange={(e) => handleMinInput(e.target.value)}
        />
        <span className="lune-price-sep">—</span>
        <input
          type="number"
          className="lune-price-input"
          min={minPrice + step}
          max={maxLimit}
          step={step}
          value={maxPrice}
          placeholder="До"
          aria-label="Ціна до"
          onChange={(e) => handleMaxInput(e.target.value)}
        />
      </div>

      <div className="lune-range-slider">
        <div className="lune-range-track" />
        <div
          className="lune-range-fill"
          style={{
            left: `${minPercent}%`,
            width: `${maxPercent - minPercent}%`,
          }}
        />
        <input
          type="range"
          className="lune-range-thumb"
          min={minLimit}
          max={maxLimit}
          step={step}
          value={minPrice}
          aria-label="Мінімальна ціна"
          onChange={(e) => {
            const nextMin = Math.min(Number(e.target.value), maxPrice - step);
            onChange(nextMin, maxPrice);
          }}
        />
        <input
          type="range"
          className="lune-range-thumb"
          min={minLimit}
          max={maxLimit}
          step={step}
          value={maxPrice}
          aria-label="Максимальна ціна"
          onChange={(e) => {
            const nextMax = Math.max(Number(e.target.value), minPrice + step);
            onChange(minPrice, nextMax);
          }}
        />
      </div>
    </div>
  );
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [filters, setFilters] = useState<FiltersResponse>({ types: [], materials: [], stones: [] });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [selectedTypes, setSelectedTypes] = useState<number[]>(() => {
    const typeId = searchParams.get('typeId');
    return typeId ? [Number(typeId)] : [];
  });
  const [selectedMaterials, setSelectedMaterials] = useState<number[]>([]);
  const [selectedStones, setSelectedStones] = useState<number[]>([]);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(50000);
  const [sort, setSort] = useState('');

  useEffect(() => {
    fetchFilters().then(setFilters).catch(console.error);
  }, []);

  useEffect(() => {
    const urlSearch = searchParams.get('search');
    const urlType = searchParams.get('typeId');
    if (urlSearch !== null) setSearch(urlSearch);
    if (urlType !== null) setSelectedTypes([Number(urlType)]);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    fetchProducts({
      search,
      typeIds: selectedTypes,
      materialIds: selectedMaterials,
      stoneIds: selectedStones,
      maxPrice: maxPrice < 50000 ? maxPrice : undefined,
      sort,
    })
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, selectedTypes, selectedMaterials, selectedStones, maxPrice, sort]);

  const toggleId = (id: number, list: number[], setter: (v: number[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedTypes([]);
    setSelectedMaterials([]);
    setSelectedStones([]);
    setMinPrice(0);
    setMaxPrice(50000);
    setSort('');
    setSearchParams({});
  };

  const visibleProducts = products.filter(
    (item) => item.priceUah >= minPrice && item.priceUah <= maxPrice
  );

  return (
    <main className="container" style={{ paddingTop: '48px' }}>
      <div className="catalog-layout">
        {/* Ліва панель фільтрів */}
        <aside className="catalog-sidebar">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Фільтри</h2>
            <button
              onClick={resetFilters}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: '1px solid var(--text-secondary)',
                color: 'var(--text-secondary)',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Очистити
            </button>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Тип прикраси</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filters.types.map((t) => (
                <label
                  key={t.id}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    className="lune-checkbox"
                    checked={selectedTypes.includes(t.id)}
                    onChange={() => toggleId(t.id, selectedTypes, setSelectedTypes)}
                  />
                  {t.name}
                </label>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Матеріал</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filters.materials.map((m) => (
                <label
                  key={m.id}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    className="lune-checkbox"
                    checked={selectedMaterials.includes(m.id)}
                    onChange={() => toggleId(m.id, selectedMaterials, setSelectedMaterials)}
                  />
                  {m.name}
                </label>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>Камінь</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filters.stones.map((s) => (
                <label
                  key={s.id}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    className="lune-checkbox"
                    checked={selectedStones.includes(s.id)}
                    onChange={() => toggleId(s.id, selectedStones, setSelectedStones)}
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </div>

          <PriceRangeFilter
            minLimit={0}
            maxLimit={50000}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onChange={(nextMin, nextMax) => {
              setMinPrice(nextMin);
              setMaxPrice(nextMax);
            }}
          />
        </aside>

        {/* Права частина: Пошук + Сортування + 3 колонки карток */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '16px',
              marginBottom: '28px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '420px' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-secondary)',
                }}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Пошук прикрас"
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 38px',
                  border: '1px solid var(--border)',
                  backgroundColor: '#FFFFFF',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{
                padding: '10px 14px',
                border: '1px solid var(--border)',
                backgroundColor: '#FFFFFF',
                fontSize: '14px',
                minWidth: '190px',
                cursor: 'pointer',
              }}
            >
              <option value="">За популярністю</option>
              <option value="price_asc">Від дешевших</option>
              <option value="price_desc">Від дорожчих</option>
              <option value="rating">За рейтингом</option>
            </select>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-secondary)' }}>Завантаження...</p>
          ) : visibleProducts.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', border: '1px solid var(--border)' }}>
              <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>
                За вибраними фільтрами прикрас не знайдено.
              </p>
              <button onClick={resetFilters} className="btn-figma-outline">
                Очистити фільтри
              </button>
            </div>
          ) : (
            <div className="products-grid-3">
              {visibleProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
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
    setMaxPrice(50000);
    setSort('');
    setSearchParams({});
  };

  return (
    <main className="container" style={{ paddingTop: '48px' }}>
      <div className="catalog-layout">
        {/* Ліва панель фільтрів (як у макеті 02 — Catalog) */}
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
                <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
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
                <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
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
                <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={selectedStones.includes(s.id)}
                    onChange={() => toggleId(s.id, selectedStones, setSelectedStones)}
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Ціна</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              0 – {maxPrice.toLocaleString('uk-UA')} грн
            </p>
            <input
              type="range"
              min={5000}
              max={50000}
              step={1000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--text-primary)', cursor: 'pointer' }}
            />
          </div>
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
          ) : products.length === 0 ? (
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
              {products.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
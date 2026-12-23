import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { api } from '../lib/api';

const TAGS = [
  { label: 'Daily Essential', value: 'daily-essential' },
  { label: 'Cooking', value: 'cooking' },
  { label: 'Skin & Hair', value: 'skin-hair' },
  { label: 'Ayurvedic', value: 'ayurvedic' },
  { label: 'Spicy', value: 'spicy' },
  { label: 'Giftable', value: 'giftable' },
];

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const activeCategory = searchParams.get('category') || 'all';
  const activeQuery = searchParams.get('q') || '';
  const activeTag = searchParams.get('tag') || '';
  const activeSort = searchParams.get('sort') || 'featured';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const [searchDraft, setSearchDraft] = useState(activeQuery);

  useEffect(() => {
    setSearchDraft(activeQuery);
  }, [activeQuery]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/products', {
        params: {
          category: activeCategory === 'all' ? '' : activeCategory,
          q: activeQuery,
          tag: activeTag,
          sort: activeSort,
          inStock: inStockOnly ? 'true' : '',
          limit: 48,
        },
      })
      .then(({ data }) => {
        if (active) setProducts(data.products || []);
      })
      .catch((err) => {
        if (active) {
          setProducts([]);
          setError(err.message || 'Unable to load products right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCategory, activeQuery, activeTag, activeSort, inStockOnly, reloadKey]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all') next.delete(key);
    else next.set(key, val);
    setSearchParams(next);
  };

  const clearAll = () => setSearchParams({});

  const submitSearch = (e) => {
    e.preventDefault();
    updateParam('q', searchDraft.trim());
  };

  const hasFilters = activeCategory !== 'all' || activeQuery || activeTag || inStockOnly;

  return (
    <div className="pt-28 sm:pt-32 pb-16 px-5 sm:px-8 max-w-7xl mx-auto">
      {/* Editorial Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-earth mb-2">
            Small-Batch Catalog
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-forest leading-[1.02]">
            Shop Pure <span className="italic text-earth">Pantry</span>
          </h1>
          <p className="text-sm sm:text-base text-charcoal-soft mt-3 max-w-xl">
            Every bottle is wood-pressed fresh in small runs. Every pickle jar is sun-cured and sealed with our own sesame oil.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <Link
            to="/live-rates"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-forest text-ivory px-4 py-3 text-xs font-bold hover:bg-butter hover:text-forest transition shrink-0 shadow-sm"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Live Rates Board
          </Link>
          <form onSubmit={submitSearch} className="relative w-full sm:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-forest/60" />
          <input
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder="Search oils, pickles..."
            className="input-organic pl-11 pr-10 rounded-full"
          />
          {searchDraft && (
            <button
              type="button"
              onClick={() => {
                setSearchDraft('');
                updateParam('q', '');
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-forest"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>
        </div>
      </div>

      {/* Category Pills + Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-forest/10">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => updateParam('category', 'all')}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeCategory === 'all'
                ? 'bg-forest text-ivory shadow-sm'
                : 'bg-white/80 text-forest border border-forest/[0.12] hover:bg-butter/30'
            }`}
          >
            All Products
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => updateParam('category', c.slug)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCategory === c.slug
                  ? 'bg-forest text-ivory shadow-sm'
                  : 'bg-white/80 text-forest border border-forest/[0.12] hover:bg-butter/30'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-forest cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
              className="h-4 w-4 rounded accent-forest"
            />
            In stock only
          </label>
          <div className="flex items-center gap-1.5 rounded-full bg-white/85 border border-forest/15 px-3.5 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-forest/70" />
            <select
              value={activeSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-transparent text-xs font-semibold text-forest focus:outline-none cursor-pointer"
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest Batch</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tags strip */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-charcoal-muted mr-1">
          Filter by vibe:
        </span>
        {TAGS.map((t) => (
          <button
            key={t.value}
            onClick={() => updateParam('tag', activeTag === t.value ? '' : t.value)}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition border ${
              activeTag === t.value
                ? 'bg-butter text-forest border-butter-deep'
                : 'bg-ivory-soft text-charcoal-soft border-forest/10 hover:border-forest/30'
            }`}
          >
            {t.label}
          </button>
        ))}
        {hasFilters && (
          <button
            onClick={clearAll}
            className="ml-auto text-xs font-semibold text-earth hover:text-forest underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-[380px] rounded-[2rem] bg-white/60 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-[2.5rem] bg-white/80 border border-rose-200 p-14 text-center">
          <h2 className="font-display text-3xl text-forest mb-2">Unable to load products</h2>
          <p className="text-sm text-charcoal-muted mb-6">{error}</p>
          <button onClick={() => setReloadKey((k) => k + 1)} className="btn-primary">
            Retry Loading Catalog
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-[2.5rem] bg-white/70 border border-forest/10 p-14 text-center">
          <h2 className="font-display text-3xl text-forest mb-2">No bottles match that filter</h2>
          <p className="text-sm text-charcoal-muted mb-6">Try removing a tag or exploring our full range.</p>
          <button onClick={clearAll} className="btn-primary">
            Show All Products
          </button>
        </div>
      ) : (
        <>
          <p className="text-xs text-charcoal-muted mb-5">
            Showing <strong className="text-forest">{products.length}</strong> pure small-batch product{products.length === 1 ? '' : 's'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}

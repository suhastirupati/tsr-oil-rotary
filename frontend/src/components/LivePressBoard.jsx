import { motion } from 'framer-motion';
import {
  ArrowRight,
  Droplets,
  Flame,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api, resolveAssetUrl } from '../lib/api';
import { formatINR } from '../lib/format';

const POLL_MS = 30000;

export function LivePressBoard({ compact = false, maxItems = 10, onDataLoaded }) {
  const { addItem } = useCart();
  const [data, setData] = useState({ items: [], summary: null, updatedAt: null });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [defaultSizesOnly, setDefaultSizesOnly] = useState(compact);

  // Store callback in a ref so parent inline arrows never trigger re-fetch loops
  const onDataLoadedRef = useRef(onDataLoaded);
  useEffect(() => {
    onDataLoadedRef.current = onDataLoaded;
  }, [onDataLoaded]);

  const fetchRates = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setRefreshing(true);
    try {
      const { data: res } = await api.get('/products/live-rates');
      setData(res);
      setError('');
      if (onDataLoadedRef.current) onDataLoadedRef.current(res);
    } catch (err) {
      setError(err.message || 'Unable to load live rates right now.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRates({ silent: true });
    const interval = setInterval(() => {
      if (!document.hidden) fetchRates({ silent: true });
    }, POLL_MS);
    return () => clearInterval(interval);
  }, [fetchRates]);

  const categories = useMemo(() => {
    const map = new Map();
    for (const item of data.items) {
      if (item.category?.slug && !map.has(item.category.slug)) {
        map.set(item.category.slug, item.category.name);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [data.items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.items
      .filter((it) => (activeCat === 'all' ? true : it.category?.slug === activeCat))
      .filter((it) => (defaultSizesOnly ? it.isDefault : true))
      .filter((it) => (lowStockOnly ? it.stockStatus === 'low_stock' || it.stockStatus === 'sold_out' : true))
      .filter((it) =>
        q
          ? it.productName.toLowerCase().includes(q) ||
            it.label.toLowerCase().includes(q) ||
            it.origin.toLowerCase().includes(q) ||
            it.sku.toLowerCase().includes(q)
          : true
      )
      .slice(0, compact ? maxItems : 200);
  }, [data.items, activeCat, defaultSizesOnly, lowStockOnly, query, compact, maxItems]);

  const formattedTime = data.updatedAt
    ? new Date(data.updatedAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '—';

  const handleQuickAdd = (row) => {
    addItem(
      {
        id: row.productId,
        name: row.productName,
        slug: row.slug,
        imageUrl: row.imageUrl,
      },
      {
        id: row.variantId,
        label: row.label,
        sku: row.sku,
        price: row.price,
        compareAtPrice: row.compareAtPrice,
        stockQty: row.stockQty,
      },
      1
    );
  };

  return (
    <div className="rounded-[2.5rem] sm:rounded-[3rem] bg-white/90 border border-forest/10 shadow-soft overflow-hidden">
      {/* Forest-Green Live Board Header */}
      <div className="bg-forest text-ivory px-6 sm:px-9 py-6 sm:py-8 grain-surface relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-forest-light/80 border border-butter/35 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-butter mb-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              Live Mill Board · Auto-Updates Every 30s
            </div>
            <h2 className="font-display text-3xl sm:text-4xl text-ivory leading-tight">
              Today’s <span className="italic text-butter">Live Prices</span> &amp; Stock Left
            </h2>
            <p className="text-xs sm:text-sm text-ivory/75 mt-1.5">
              Synced directly from our PostgreSQL inventory — what you see is literally what’s left on the mill shelf right now.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {data.summary && (
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-ivory/15 px-4 py-2.5 text-center">
                  <p className="font-display text-xl sm:text-2xl font-semibold text-butter leading-none">
                    {data.summary.totalUnitsLeft}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-ivory/70 mt-1">Units Left</p>
                </div>
                <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-ivory/15 px-4 py-2.5 text-center">
                  <p className="font-display text-xl sm:text-2xl font-semibold text-ivory leading-none">
                    {data.summary.totalSkus}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-ivory/70 mt-1">Sizes Live</p>
                </div>
                {data.summary.lowStockCount > 0 && (
                  <div className="rounded-2xl bg-butter/20 border border-butter/40 px-4 py-2.5 text-center">
                    <p className="font-display text-xl sm:text-2xl font-semibold text-butter leading-none">
                      {data.summary.lowStockCount}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-butter/90 mt-1">Filling Fast</p>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => fetchRates()}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-full bg-ivory/10 border border-ivory/25 px-4 py-2.5 text-xs font-semibold text-ivory hover:bg-butter hover:text-forest hover:border-butter transition"
              title="Refresh live rates"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{formattedTime}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="px-5 sm:px-8 py-4 bg-ivory-soft/90 border-b border-forest/10 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
          <button
            onClick={() => setActiveCat('all')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              activeCat === 'all'
                ? 'bg-forest text-ivory shadow-sm'
                : 'bg-white text-forest border border-forest/[0.12] hover:bg-butter/30'
            }`}
          >
            All Items
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              onClick={() => setActiveCat(c.slug)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeCat === c.slug
                  ? 'bg-forest text-ivory shadow-sm'
                  : 'bg-white text-forest border border-forest/[0.12] hover:bg-butter/30'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!compact && (
            <div className="relative flex-1 sm:flex-none sm:w-52">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-forest/60" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter oil, size, SKU..."
                className="w-full rounded-full border border-forest/15 bg-white pl-9 pr-3 py-1.5 text-xs text-forest placeholder:text-charcoal-muted/70 focus:border-forest focus:outline-none"
              />
            </div>
          )}

          <button
            onClick={() => setDefaultSizesOnly((v) => !v)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-bold border transition ${
              defaultSizesOnly
                ? 'bg-forest/10 text-forest border-forest/25'
                : 'bg-white text-charcoal-soft border-forest/15'
            }`}
          >
            {defaultSizesOnly ? 'Popular Sizes' : 'All Sizes'}
          </button>

          <button
            onClick={() => setLowStockOnly((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold border transition ${
              lowStockOnly
                ? 'bg-butter text-forest border-butter-deep'
                : 'bg-white text-charcoal-soft border-forest/15 hover:border-forest/35'
            }`}
          >
            <Flame className="h-3 w-3" />
            Low Stock
          </button>
        </div>
      </div>

      {/* Live Rate Rows */}
      <div className="divide-y divide-forest/[0.07]">
        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="h-16 rounded-2xl bg-ivory animate-pulse" />
            ))}
          </div>
        ) : error && data.items.length === 0 ? (
          <div className="py-14 text-center px-6">
            <Droplets className="h-8 w-8 text-rose-500 mx-auto mb-2" />
            <p className="font-display text-xl text-forest mb-1">Couldn’t reach the live mill board</p>
            <p className="text-xs text-charcoal-muted mb-4">{error}</p>
            <button onClick={() => fetchRates()} className="btn-primary py-2.5 px-5 text-xs">
              <RefreshCw className="h-3.5 w-3.5" /> Retry Live Rates
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-14 text-center px-6">
            <Droplets className="h-8 w-8 text-earth/60 mx-auto mb-2" />
            <p className="font-display text-xl text-forest">No matching live rates right now</p>
            <p className="text-xs text-charcoal-muted mt-1">Try switching category filters or disabling Low Stock.</p>
          </div>
        ) : (
          filtered.map((row, idx) => {
            const isLow = row.stockStatus === 'low_stock';
            const isOut = row.stockStatus === 'sold_out';
            const barColor = isOut ? 'bg-rose-400' : isLow ? 'bg-butter-deep' : 'bg-emerald-600';
            const badgeStyle = isOut
              ? 'bg-rose-100 text-rose-800 border-rose-200'
              : isLow
              ? 'bg-butter/35 text-earth-dark border-butter-deep/40'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200';

            return (
              <motion.div
                key={row.variantId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.025, 0.2) }}
                className="group grid grid-cols-12 items-center gap-3 sm:gap-4 px-5 sm:px-8 py-4 hover:bg-ivory-soft/80 transition-colors"
              >
                {/* Product & Origin */}
                <div className="col-span-12 md:col-span-5 flex items-center gap-3.5 min-w-0">
                  <Link
                    to={`/product/${row.slug}`}
                    className="h-14 w-14 rounded-2xl bg-ivory border border-forest/[0.08] overflow-hidden shrink-0"
                  >
                    <img
                      src={resolveAssetUrl(row.imageUrl)}
                      alt={row.productName}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        to={`/product/${row.slug}`}
                        className="font-display text-base sm:text-lg font-medium text-forest hover:text-earth transition truncate"
                      >
                        {row.productName}
                      </Link>
                      {row.isBestseller && (
                        <span className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-butter/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-forest">
                          <Sparkles className="h-2.5 w-2.5" /> Hot
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-charcoal-muted mt-0.5 flex-wrap">
                      <span className="rounded-full bg-ivory-warm px-2 py-0.5 font-bold text-forest">
                        {row.label}
                      </span>
                      <span className="truncate">{row.origin || row.category?.name}</span>
                    </div>
                  </div>
                </div>

                {/* Live Stock Meter */}
                <div className="col-span-6 md:col-span-3">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badgeStyle}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isOut ? 'bg-rose-600' : isLow ? 'bg-butter-deep animate-pulse' : 'bg-emerald-600'
                        }`}
                      />
                      {isOut ? 'Sold Out' : isLow ? `${row.stockQty} left · Hurry!` : `${row.stockQty} left`}
                    </span>
                    <span className="hidden xl:inline text-[10px] font-mono text-charcoal-muted">
                      {row.sku}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-ivory-warm overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${row.stockPct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className={`h-full rounded-full ${barColor}`}
                    />
                  </div>
                </div>

                {/* Live Price */}
                <div className="col-span-4 md:col-span-2 md:text-right">
                  <div className="flex md:justify-end items-baseline gap-1.5 flex-wrap">
                    <span className="font-display text-xl sm:text-2xl font-semibold text-forest">
                      {formatINR(row.price)}
                    </span>
                    {row.compareAtPrice > row.price && (
                      <span className="text-[11px] text-charcoal-muted line-through">
                        {formatINR(row.compareAtPrice)}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-medium text-earth">
                    {row.pricePer100 ? `₹${row.pricePer100} / ${row.unitLabel}` : row.discountPct > 0 ? `Save ${row.discountPct}%` : 'Batch fresh'}
                  </p>
                </div>

                {/* Quick Add */}
                <div className="col-span-2 md:col-span-2 flex justify-end">
                  <button
                    onClick={() => handleQuickAdd(row)}
                    disabled={isOut}
                    className="inline-flex items-center gap-1 rounded-full bg-forest px-3.5 sm:px-4 py-2 text-xs font-semibold text-ivory hover:bg-butter hover:text-forest transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{isOut ? 'Out' : 'Add'}</span>
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Footer CTA inside board */}
      <div className="bg-ivory-soft/80 border-t border-forest/10 px-6 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <span className="inline-flex items-center gap-2 text-charcoal-soft">
          <PackageCheck className="h-4 w-4 text-emerald-700 shrink-0" />
          Prices inclusive of 5% GST · Free shipping above <strong className="text-forest">₹999</strong>
        </span>
        {compact && (
          <Link
            to="/live-rates"
            className="inline-flex items-center gap-1.5 font-bold text-forest hover:text-earth transition"
          >
            Open Full Live Rates Board ({data.items.length} sizes)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

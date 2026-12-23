import { motion } from 'framer-motion';
import { Eye, Heart, Plus, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { resolveAssetUrl } from '../lib/api';
import { discountPercent, formatINR } from '../lib/format';

export function ProductCard({ product, onQuickView, index = 0 }) {
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const [selectedIdx, setSelectedIdx] = useState(() => {
    const defIdx = product.variants?.findIndex((v) => v.isDefault);
    return defIdx >= 0 ? defIdx : 0;
  });

  const activeVariant = product.variants?.[selectedIdx] || product.defaultVariant;
  const saved = isSaved(product.id);
  const off = activeVariant ? discountPercent(activeVariant.price, activeVariant.compareAtPrice) : 0;
  const stockQty = activeVariant?.stockQty ?? 0;
  const isLowStock = stockQty > 0 && stockQty <= 15;
  const isOut = stockQty <= 0;
  const stockPct = isOut ? 0 : Math.min(100, Math.max(8, Math.round((stockQty / 80) * 100)));

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="group relative flex flex-col rounded-[2rem] bg-white/90 border border-forest/[0.08] p-3.5 shadow-card hover:shadow-float hover:border-butter/70 transition-all duration-500 hover:-translate-y-1.5"
    >
      {/* Image container */}
      <div className="relative aspect-square overflow-hidden rounded-[1.5rem] bg-ivory">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={resolveAssetUrl(product.imageUrl)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          {product.badge && (
            <span className="rounded-full bg-forest/[0.92] backdrop-blur-sm px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-butter shadow-sm">
              {product.badge}
            </span>
          )}
          {off > 0 && (
            <span className="rounded-full bg-butter px-2.5 py-0.5 text-[10px] font-bold text-forest">
              -{off}%
            </span>
          )}
        </div>

        {/* Wishlist + Quick view floating buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={() => toggle(product.id, product.name)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-forest shadow-sm hover:scale-105 transition"
            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-rose-600 text-rose-600' : 'text-forest'}`} />
          </button>
          {onQuickView && (
            <button
              onClick={() => onQuickView(product)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-forest shadow-sm hover:bg-butter hover:scale-105 transition lg:opacity-0 lg:group-hover:opacity-100"
              aria-label={`Quick view ${product.name}`}
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Quick add variant strip */}
        {product.variants?.length > 1 && (
          <div className="absolute bottom-3 left-3 right-3 flex justify-center gap-1.5 opacity-95 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-300">
            {product.variants.slice(0, 3).map((v, i) => (
              <button
                key={v.id}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedIdx(i);
                }}
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md transition ${
                  i === selectedIdx
                    ? 'bg-forest text-ivory shadow'
                    : 'bg-white/85 text-forest hover:bg-butter'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-earth truncate">
            {product.category?.name || 'Pure Craft'}
          </span>
          {product.ratingCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest shrink-0">
              <Star className="h-3 w-3 fill-butter text-butter-deep" />
              {product.ratingAvg}
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug}`} className="group/title">
          <h3 className="font-display text-lg font-medium text-forest leading-snug group-hover/title:text-earth transition line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="text-xs text-charcoal-muted mt-0.5 line-clamp-1">{product.subtitle}</p>

        <div className="mt-auto pt-4 space-y-2.5">
          {/* Live Quantity Left Indicator Bar */}
          <div>
            <div className="flex items-center justify-between text-[10px] font-semibold mb-1">
              <span
                className={`inline-flex items-center gap-1 ${
                  isOut ? 'text-rose-700' : isLowStock ? 'text-earth-dark' : 'text-emerald-800'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isOut ? 'bg-rose-500' : isLowStock ? 'bg-butter-deep animate-pulse' : 'bg-emerald-500'
                  }`}
                />
                {isOut ? 'Sold out' : isLowStock ? `Only ${stockQty} left!` : `${stockQty} left in stock`}
              </span>
              <span className="text-charcoal-muted">{activeVariant?.label || ''}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-ivory-warm overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isOut ? 'bg-rose-400' : isLowStock ? 'bg-butter-deep' : 'bg-emerald-600'
                }`}
                style={{ width: `${stockPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-forest font-display">
                {activeVariant ? formatINR(activeVariant.price) : formatINR(product.minPrice)}
              </span>
              {activeVariant?.compareAtPrice > activeVariant?.price && (
                <span className="text-[11px] text-charcoal-muted line-through">
                  {formatINR(activeVariant.compareAtPrice)}
                </span>
              )}
            </div>

            <button
              onClick={() => addItem(product, activeVariant, 1)}
              disabled={isOut}
              className="inline-flex items-center gap-1 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-ivory hover:bg-butter hover:text-forest transition-all duration-300 disabled:opacity-50 shadow-sm"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{isOut ? 'Out' : 'Add'}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

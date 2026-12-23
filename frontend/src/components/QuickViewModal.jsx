import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Heart, ShoppingBag, Star, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { resolveAssetUrl } from '../lib/api';
import { discountPercent, formatINR } from '../lib/format';

export function QuickViewModal({ product, onClose }) {
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.defaultVariant || product.variants?.[0] || null);
    }
  }, [product]);

  if (!product) return null;
  const active = selectedVariant || product.defaultVariant || product.variants?.[0];
  const off = active ? discountPercent(active.price, active.compareAtPrice) : 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[88] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-forest-dark/50 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="relative z-10 grid md:grid-cols-2 w-full max-w-3xl rounded-4xl bg-ivory-soft shadow-float overflow-hidden border border-forest/10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-forest shadow hover:bg-butter transition"
            aria-label="Close quick view"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="bg-ivory-warm flex items-center justify-center p-6 sm:p-8">
            <img
              src={resolveAssetUrl(product.imageUrl)}
              alt={product.name}
              className="w-full max-w-[300px] aspect-square object-contain rounded-3xl"
            />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product.category && (
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-earth">
                    {product.category.name}
                  </span>
                )}
                {product.ratingCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-butter/30 px-2 py-0.5 text-xs font-semibold text-forest">
                    <Star className="h-3 w-3 fill-butter text-butter-deep" />
                    {product.ratingAvg}
                  </span>
                )}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl text-forest leading-tight mb-2">
                {product.name}
              </h2>
              <p className="text-sm text-charcoal-soft leading-relaxed mb-5 line-clamp-3">
                {product.description}
              </p>

              {/* Price */}
              {active && (
                <div className="flex items-baseline gap-2.5 mb-5">
                  <span className="font-display text-3xl text-forest">{formatINR(active.price)}</span>
                  {active.compareAtPrice > active.price && (
                    <>
                      <span className="text-sm text-charcoal-muted line-through">
                        {formatINR(active.compareAtPrice)}
                      </span>
                      <span className="rounded-full bg-forest text-butter text-[11px] font-bold px-2.5 py-0.5">
                        SAVE {off}%
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Variants */}
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-charcoal-muted mb-2.5">
                  Choose Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants?.map((v) => {
                    const selected = active?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v)}
                        disabled={v.stockQty < 1}
                        className={`rounded-full px-4 py-2 text-xs font-semibold border transition ${
                          selected
                            ? 'bg-forest text-ivory border-forest shadow-sm'
                            : 'bg-white text-forest border-forest/15 hover:border-forest'
                        } ${v.stockQty < 1 ? 'opacity-40 line-through cursor-not-allowed' : ''}`}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {product.benefits?.[0] && (
                <p className="flex items-center gap-2 text-xs text-forest/80 mb-6">
                  <Check className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span>{product.benefits[0]}</span>
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex gap-2.5">
                <button
                  onClick={() => {
                    addItem(product, active, 1);
                    onClose();
                  }}
                  disabled={!active || active.stockQty < 1}
                  className="btn-primary flex-1 py-3.5"
                >
                  <ShoppingBag className="h-4 w-4 text-butter" />
                  {active?.stockQty < 1 ? 'Out of Stock' : 'Add to Bag'}
                </button>
                <button
                  onClick={() => toggle(product.id, product.name)}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-forest/20 bg-white hover:bg-butter/20 transition"
                  aria-label="Toggle wishlist"
                >
                  <Heart
                    className={`h-5 w-5 ${isSaved(product.id) ? 'fill-rose-600 text-rose-600' : 'text-forest'}`}
                  />
                </button>
              </div>
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-forest hover:text-earth transition"
              >
                View full nutrition & craft details
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

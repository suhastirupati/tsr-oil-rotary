import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { resolveAssetUrl } from '../lib/api';
import { formatINR } from '../lib/format';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    remainingForFreeShipping,
    freeShippingThreshold,
    coupon,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  const progress = Math.min(100, Math.round(((freeShippingThreshold - remainingForFreeShipping) / freeShippingThreshold) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[80] bg-forest-dark/45 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-3 right-3 bottom-3 z-[85] w-[calc(100vw-1.5rem)] max-w-md rounded-4xl bg-ivory-soft shadow-float border border-forest/10 flex flex-col overflow-hidden"
            role="dialog"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-forest/10 bg-white/60">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-forest" />
                <h2 className="font-display text-2xl text-forest">Your Bag</h2>
                <span className="rounded-full bg-butter/40 px-2.5 py-0.5 text-xs font-bold text-forest">
                  {itemCount}
                </span>
              </div>
              <button
                onClick={closeCart}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-forest/10 text-forest transition"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Meter */}
            <div className="px-6 py-3.5 bg-forest text-ivory">
              <div className="flex items-center justify-between text-xs font-medium mb-2">
                {remainingForFreeShipping > 0 ? (
                  <span>
                    Add <strong className="text-butter">{formatINR(remainingForFreeShipping)}</strong> more for free shipping
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-butter">
                    <Sparkles className="h-3.5 w-3.5" />
                    Unlocked Free Pan-India Shipping!
                  </span>
                )}
                <span className="text-ivory/65">{progress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-ivory/20 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.45 }}
                  className="h-full rounded-full bg-butter"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="h-20 w-20 rounded-full bg-butter/20 flex items-center justify-center mb-4">
                    <ShoppingBag className="h-9 w-9 text-forest/60" />
                  </div>
                  <h3 className="font-display text-2xl text-forest mb-2">Your bag is empty</h3>
                  <p className="text-sm text-charcoal-muted mb-6 max-w-[240px]">
                    Fill it with fresh wood-pressed oils & small-batch sun-cured pickles.
                  </p>
                  <Link to="/shop" onClick={closeCart} className="btn-primary">
                    Explore the Shop
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    layout
                    key={item.variantId}
                    className="flex gap-4 rounded-3xl bg-white p-3 border border-forest/[0.06] shadow-sm"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="h-20 w-20 shrink-0 rounded-2xl bg-ivory overflow-hidden"
                    >
                      <img
                        src={resolveAssetUrl(item.imageUrl)}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="font-display text-[15px] font-medium text-forest leading-tight hover:underline truncate"
                        >
                          {item.productName}
                        </Link>
                        <button
                          onClick={() => removeItem(item)}
                          className="text-charcoal-muted hover:text-rose-700 transition p-1"
                          aria-label={`Remove ${item.productName}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-earth font-medium mt-0.5">{item.variantLabel}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center rounded-full border border-forest/15 bg-ivory-soft">
                          <button
                            onClick={() => updateQuantity(item, item.quantity - 1)}
                            className="flex h-7 w-7 items-center justify-center text-forest hover:bg-forest/10 rounded-full transition"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold text-forest">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item, item.quantity + 1)}
                            className="flex h-7 w-7 items-center justify-center text-forest hover:bg-forest/10 rounded-full transition"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-forest">{formatINR(item.lineTotal)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer totals */}
            {items.length > 0 && (
              <div className="border-t border-forest/10 bg-white/80 px-6 py-5 space-y-3">
                <div className="flex justify-between text-sm text-charcoal-soft">
                  <span>Subtotal</span>
                  <span className="font-semibold text-forest">{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && coupon && (
                  <div className="flex justify-between text-sm text-emerald-700">
                    <span>Discount ({coupon.code})</span>
                    <span>−{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-charcoal-soft">
                  <span>Shipping</span>
                  <span className="font-semibold text-forest">
                    {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-forest pt-2 border-t border-forest/10">
                  <span>Total (incl. GST)</span>
                  <span>{formatINR(totalAmount)}</span>
                </div>
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="btn-primary w-full py-3.5 text-sm mt-2"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="text-center text-[11px] text-charcoal-muted">
                  Have a coupon? Apply <span className="font-semibold text-forest">PURE10</span> at checkout.
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

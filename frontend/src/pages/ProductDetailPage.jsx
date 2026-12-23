import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Droplets,
  Heart,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { api, resolveAssetUrl } from '../lib/api';
import { discountPercent, formatDate, formatINR } from '../lib/format';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState('benefits');
  const [loading, setLoading] = useState(true);

  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revBody, setRevBody] = useState('');
  const [submittingRev, setSubmittingRev] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then(({ data }) => {
        if (!active) return;
        setProduct(data.product);
        setReviews(data.reviews || []);
        setRelated(data.related || []);
        setSelectedVariant(data.product.defaultVariant || data.product.variants?.[0] || null);
        setQty(1);
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingRev(true);
    try {
      const { data } = await api.post(`/products/${product.id}/reviews`, {
        rating: revRating,
        title: revTitle,
        body: revBody,
      });
      setReviews((prev) => [data.review, ...prev]);
      setRevTitle('');
      setRevBody('');
      setRevRating(5);
      toast.success('Thanks for sharing your review!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingRev(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="aspect-square rounded-[3rem] bg-white/60 animate-pulse" />
          <div className="space-y-4 py-8">
            <div className="h-6 w-32 bg-white/60 rounded-full animate-pulse" />
            <div className="h-14 w-3/4 bg-white/60 rounded-2xl animate-pulse" />
            <div className="h-28 w-full bg-white/60 rounded-2xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-36 pb-24 px-6 text-center max-w-lg mx-auto">
        <h1 className="font-display text-4xl text-forest mb-3">Product not found</h1>
        <p className="text-sm text-charcoal-muted mb-6">This bottle might be out of season or moved.</p>
        <Link to="/shop" className="btn-primary">Back to Shop</Link>
      </div>
    );
  }

  const active = selectedVariant || product.defaultVariant;
  const off = active ? discountPercent(active.price, active.compareAtPrice) : 0;
  const saved = isSaved(product.id);

  return (
    <div className="pt-28 sm:pt-32 pb-16 px-5 sm:px-8 max-w-7xl mx-auto">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest/75 hover:text-forest mb-8">
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      {/* Main PDP Split */}
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Visual Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="relative rounded-[2.75rem] bg-ivory-warm border border-forest/[0.08] overflow-hidden shadow-soft p-6 sm:p-10">
            <img
              src={resolveAssetUrl(product.imageUrl)}
              alt={product.name}
              className="w-full aspect-square object-contain rounded-3xl"
            />
            {product.badge && (
              <span className="absolute top-6 left-6 rounded-full bg-forest px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-butter shadow">
                {product.badge}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="rounded-2xl bg-white/80 p-3.5 text-center border border-forest/[0.06]">
              <Droplets className="h-4 w-4 mx-auto text-butter-deep mb-1" />
              <p className="text-[11px] font-semibold text-forest">Cold Pressed</p>
            </div>
            <div className="rounded-2xl bg-white/80 p-3.5 text-center border border-forest/[0.06]">
              <ShieldCheck className="h-4 w-4 mx-auto text-forest mb-1" />
              <p className="text-[11px] font-semibold text-forest">Lab Pure</p>
            </div>
            <div className="rounded-2xl bg-white/80 p-3.5 text-center border border-forest/[0.06]">
              <Leaf className="h-4 w-4 mx-auto text-emerald-700 mb-1" />
              <p className="text-[11px] font-semibold text-forest">Zero Chemicals</p>
            </div>
          </div>
        </div>

        {/* Details & Buy Box */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            {product.category && (
              <Link
                to={`/shop?category=${product.category.slug}`}
                className="text-xs font-bold uppercase tracking-[0.22em] text-earth hover:text-forest"
              >
                {product.category.name}
              </Link>
            )}
            {product.ratingCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-butter/35 px-3 py-0.5 text-xs font-bold text-forest">
                <Star className="h-3.5 w-3.5 fill-butter text-butter-deep" />
                {product.ratingAvg} ({product.ratingCount})
              </span>
            )}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl text-forest leading-[1.06] mb-3">
            {product.name}
          </h1>
          <p className="text-sm font-medium text-earth mb-5">{product.subtitle}</p>
          <p className="text-base text-charcoal-soft leading-relaxed mb-7">{product.description}</p>

          {/* Price */}
          {active && (
            <div className="flex items-baseline gap-3 mb-7">
              <span className="font-display text-4xl font-semibold text-forest">{formatINR(active.price)}</span>
              {active.compareAtPrice > active.price && (
                <>
                  <span className="text-lg text-charcoal-muted line-through">
                    {formatINR(active.compareAtPrice)}
                  </span>
                  <span className="rounded-full bg-forest text-butter px-3 py-1 text-xs font-bold">
                    SAVE {off}%
                  </span>
                </>
              )}
              <span className="text-xs text-charcoal-muted ml-auto">Incl. of all taxes</span>
            </div>
          )}

          {/* Variant Selector */}
          <div className="mb-7">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-widest text-forest">Select Size</span>
              {active && (
                <span className={`text-xs font-semibold ${active.stockQty > 10 ? 'text-emerald-700' : active.stockQty > 0 ? 'text-earth-dark' : 'text-rose-700'}`}>
                  {active.stockQty > 10
                    ? 'In stock · ships in 24 hrs'
                    : active.stockQty > 0
                    ? `Only ${active.stockQty} left in this batch!`
                    : 'Currently sold out'}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.variants?.map((v) => {
                const selected = active?.id === v.id;
                return (
                  <button
                    key={v.id}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQty(1);
                    }}
                    className={`rounded-2xl border px-5 py-3 text-left transition ${
                      selected
                        ? 'bg-forest text-ivory border-forest shadow-md'
                        : 'bg-white text-forest border-forest/15 hover:border-forest'
                    }`}
                  >
                    <p className="text-sm font-bold">{v.label}</p>
                    <p className={`text-xs ${selected ? 'text-butter' : 'text-charcoal-muted'}`}>
                      {formatINR(v.price)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + CTA */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <div className="flex items-center rounded-full border border-forest/20 bg-white h-12 px-2">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-forest/10 text-forest"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center font-bold text-forest">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(active?.stockQty || 10, q + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-forest/10 text-forest"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => addItem(product, active, qty)}
              disabled={!active || active.stockQty < 1}
              className="btn-primary flex-1 min-w-[200px] py-4 text-sm"
            >
              <ShoppingBag className="h-4 w-4 text-butter" />
              {active?.stockQty < 1 ? 'Out of Stock' : `Add to Bag · ${formatINR((active?.price || 0) * qty)}`}
            </button>

            <button
              onClick={() => toggle(product.id, product.name)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/20 bg-white hover:bg-butter/25 transition shrink-0"
              aria-label="Save to wishlist"
            >
              <Heart className={`h-5 w-5 ${saved ? 'fill-rose-600 text-rose-600' : 'text-forest'}`} />
            </button>
          </div>

          {/* Shipping perk */}
          <div className="rounded-3xl bg-butter/25 border border-butter/50 px-5 py-3.5 flex items-center gap-3 text-sm text-forest mb-8">
            <Truck className="h-5 w-5 shrink-0" />
            <span>Free eco-safe shipping on orders above <strong>₹999</strong>. Glass-protected leak-proof packaging.</span>
          </div>

          {/* Specs grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7 text-xs">
            {product.origin && (
              <div className="rounded-2xl bg-white/80 p-3.5 border border-forest/[0.07]">
                <p className="uppercase tracking-widest text-earth font-bold mb-1">Origin</p>
                <p className="text-forest font-medium">{product.origin}</p>
              </div>
            )}
            {product.extractionMethod && (
              <div className="rounded-2xl bg-white/80 p-3.5 border border-forest/[0.07]">
                <p className="uppercase tracking-widest text-earth font-bold mb-1">Extraction</p>
                <p className="text-forest font-medium">{product.extractionMethod}</p>
              </div>
            )}
            {product.shelfLife && (
              <div className="rounded-2xl bg-white/80 p-3.5 border border-forest/[0.07]">
                <p className="uppercase tracking-widest text-earth font-bold mb-1">Shelf Life</p>
                <p className="text-forest font-medium">{product.shelfLife}</p>
              </div>
            )}
          </div>

          {/* Accordions */}
          <div className="rounded-3xl bg-white/80 border border-forest/[0.08] divide-y divide-forest/10 overflow-hidden">
            {[
              {
                key: 'benefits',
                title: 'Why You’ll Love It',
                content: (
                  <ul className="space-y-2 text-sm text-charcoal-soft">
                    {(product.benefits || []).map((b, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ),
              },
              {
                key: 'ingredients',
                title: 'Ingredients & Purity',
                content: <p className="text-sm text-charcoal-soft leading-relaxed">{product.ingredients || '100% pure single-origin ingredients.'}</p>,
              },
              {
                key: 'nutrition',
                title: 'Nutrition & Profile (per 100g)',
                content: (
                  <div className="grid grid-cols-2 gap-2.5 text-sm">
                    {Object.entries(product.nutritionFacts || {}).map(([k, v]) => (
                      <div key={k} className="flex justify-between rounded-xl bg-ivory-soft px-3.5 py-2">
                        <span className="text-charcoal-muted">{k}</span>
                        <span className="font-semibold text-forest">{v}</span>
                      </div>
                    ))}
                  </div>
                ),
              },
            ].map((item) => (
              <div key={item.key}>
                <button
                  onClick={() => setOpenAccordion(openAccordion === item.key ? '' : item.key)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left font-display text-lg text-forest hover:bg-ivory/60 transition"
                >
                  <span>{item.title}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${
                      openAccordion === item.key ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === item.key && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5">{item.content}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-24 pt-16 border-t border-forest/10 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-earth mb-2">Customer Love</p>
          <h2 className="font-display text-3xl sm:text-4xl text-forest mb-4">Reviews & Impressions</h2>
          <p className="text-sm text-charcoal-soft mb-6">
            Average rating of <strong className="text-forest">{product.ratingAvg || '5.0'}</strong> from {reviews.length} customer review{reviews.length === 1 ? '' : 's'}.
          </p>

          {isAuthenticated ? (
            <form onSubmit={handleReviewSubmit} className="rounded-3xl bg-white/85 border border-forest/10 p-6 space-y-4 shadow-card">
              <h3 className="font-display text-xl text-forest">Write a review</h3>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRevRating(star)}
                    className="p-1"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-6 w-6 transition ${
                        star <= revRating ? 'fill-butter text-butter-deep' : 'text-forest/20'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
                placeholder="Headline (optional)"
                className="input-organic"
              />
              <textarea
                required
                minLength={10}
                rows={3}
                value={revBody}
                onChange={(e) => setRevBody(e.target.value)}
                placeholder="How are you using this oil or pickle in your kitchen?"
                className="input-organic resize-none"
              />
              <button type="submit" disabled={submittingRev} className="btn-primary w-full">
                {submittingRev ? 'Posting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="rounded-3xl bg-ivory-warm p-6 border border-forest/10">
              <p className="text-sm text-forest mb-3">Sign in to leave a verified customer review.</p>
              <Link to={`/account?redirect=${encodeURIComponent(`/product/${product.slug}`)}`} className="btn-outline">
                Sign In to Review
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-3xl bg-white/60 border border-forest/10 p-10 text-center text-sm text-charcoal-muted">
              No reviews yet — be the first to review this batch!
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="rounded-3xl bg-white/85 border border-forest/[0.08] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex gap-0.5">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-butter text-butter-deep" />
                    ))}
                  </div>
                  <span className="text-xs text-charcoal-muted">{formatDate(r.createdAt)}</span>
                </div>
                {r.title && <h4 className="font-display text-lg text-forest mb-1">{r.title}</h4>}
                <p className="text-sm text-charcoal-soft leading-relaxed">{r.body}</p>
                <div className="flex items-center gap-2 mt-4 text-xs">
                  <span className="font-semibold text-forest">{r.authorName}</span>
                  {r.isVerifiedPurchase && (
                    <span className="rounded-full bg-emerald-50 text-emerald-800 px-2 py-0.5 font-semibold text-[10px]">
                      Verified Purchase
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-3xl sm:text-4xl text-forest mb-8">Pairs beautifully with</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

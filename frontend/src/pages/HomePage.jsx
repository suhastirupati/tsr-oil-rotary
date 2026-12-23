import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Check,
  Droplets,
  Flame,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LivePressBoard } from '../components/LivePressBoard';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { api, resolveAssetUrl } from '../lib/api';
import { formatINR } from '../lib/format';

const MARQUEE_ITEMS = [
  '100% Wood-Pressed',
  'Below 45°C Cold Extraction',
  'Zero Hexane · Zero Refining',
  'Single-Origin Indian Farms',
  'Sun-Cured Artisan Pickles',
  'Fresh Small Batches',
];

const PURITY_PILLARS = [
  {
    icon: ThermometerSnowflake,
    title: 'Never Heated Above 45°C',
    text: 'Slow 12 RPM Vagai wood rotaries keep natural antioxidants, Vitamin E, and true aroma intact.',
  },
  {
    icon: Leaf,
    title: 'Single-Origin Sun-Dried Seeds',
    text: 'Sourced directly from partner farms in Salem, Pollachi, Karur & Alwar — zero middleman blends.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Chemicals, Ever',
    text: 'No hexane solvents, no bleaching earth, no synthetic essence, no preservatives. Just food.',
  },
  {
    icon: Truck,
    title: 'Bottled Fresh in 48 Hours',
    text: 'Micro-batch pressing means the golden bottle at your door was pressed days ago, not last year.',
  },
];

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [pickles, setPickles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [liveRates, setLiveRates] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bottleY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const dropletY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -28]);

  const handleRatesLoaded = useCallback((res) => {
    if (res?.items) setLiveRates(res.items.filter((i) => i.isDefault));
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const results = await Promise.allSettled([
          api.get('/categories'),
          api.get('/products', { params: { bestseller: 'true', limit: 4 } }),
          api.get('/products', { params: { category: 'artisan-pickles', limit: 3 } }),
          api.get('/reviews/featured'),
        ]);
        if (!active) return;
        if (results[0].status === 'fulfilled') setCategories(results[0].value.data.categories || []);
        if (results[1].status === 'fulfilled') setBestsellers(results[1].value.data.products || []);
        if (results[2].status === 'fulfilled') setPickles(results[2].value.data.products || []);
        if (results[3].status === 'fulfilled') setReviews(results[3].value.data.reviews || []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="overflow-hidden">
      {/* SECTION 1: OVERSIZED EDITORIAL HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[96vh] pt-28 pb-16 sm:pt-32 sm:pb-24 px-5 sm:px-8 grain-surface"
        style={{
          background:
            'radial-gradient(circle at 80% 25%, rgba(233,188,82,0.22) 0%, rgba(245,240,230,0) 48%), radial-gradient(circle at 12% 80%, rgba(23,61,43,0.10) 0%, rgba(245,240,230,0) 45%), #F5F0E6',
        }}
      >
        <div className="relative mx-auto max-w-7xl grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Editorial Typography */}
          <div className="lg:col-span-7 z-10">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/75 backdrop-blur-md border border-forest/[0.12] px-4 py-1.5 text-xs font-semibold text-forest mb-7 shadow-sm"
            >
              <span className="flex h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
              <span>Freshly Wood-Pressed · Use code PURE10 for 10% off</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[3.1rem] sm:text-[4.6rem] xl:text-[5.5rem] font-medium leading-[0.96] tracking-[-0.03em] text-forest"
            >
              PURE GOODNESS.
              <br />
              <span className="italic font-normal text-earth">NATURALLY</span>{' '}
              <span className="relative inline-block">
                PRESSED.
                <svg
                  viewBox="0 0 320 18"
                  className="absolute -bottom-2 left-0 w-full h-3 sm:h-4 text-butter -z-10"
                  fill="none"
                >
                  <path
                    d="M4 13C78 3 212 2 316 11"
                    stroke="currentColor"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18 }}
              className="mt-7 text-base sm:text-xl text-charcoal-soft max-w-xl leading-relaxed"
            >
              Bringing traditional goodness to your everyday kitchen. Single-origin oils slow-extracted in Vagai wood rotaries — bottled golden, fragrant, and living.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="mt-9 flex flex-wrap items-center gap-3.5"
            >
              <Link to="/shop" className="btn-primary px-8 py-4 text-sm">
                Shop Pure Oils
                <ArrowRight className="h-4 w-4 text-butter" />
              </Link>
              <Link to="/our-story" className="btn-outline px-7 py-4 text-sm">
                Watch Our Process
              </Link>
            </motion.div>

            {/* Quick social proof metrics */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.38 }}
              className="mt-12 grid grid-cols-3 gap-5 max-w-lg pt-8 border-t border-forest/[0.12]"
            >
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-forest">100%</p>
                <p className="text-xs text-charcoal-muted mt-0.5">Unrefined & Hexane-Free</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-forest">&lt;45°C</p>
                <p className="text-xs text-charcoal-muted mt-0.5">Cold Wooden Pressing</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-forest flex items-center gap-1">
                  4.9 <Star className="h-4 w-4 fill-butter text-butter-deep" />
                </p>
                <p className="text-xs text-charcoal-muted mt-0.5">Happy Kitchen Reviews</p>
              </div>
            </motion.div>
          </div>

          {/* Right Hero Visual with Parallax & Floating Glass Labels */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            {/* Soft decorative organic blob */}
            <motion.div
              style={{ y: dropletY }}
              className="absolute -top-6 right-2 h-64 w-64 rounded-full bg-butter/25 blur-3xl -z-10"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{ y: bottleY }}
              className="relative w-full max-w-[430px]"
            >
              <img
                src="/images/hero-bottle.svg"
                alt="TSR Oil Rotary Pure Gold Wood-Pressed Oil Bottle"
                className="w-full h-auto drop-shadow-[0_28px_45px_rgba(23,61,43,0.18)]"
              />

              {/* Floating glass badge top-left */}
              <motion.div
                style={{ y: cardY }}
                className="absolute top-10 -left-2 sm:-left-10"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="glass-panel rounded-3xl px-4 py-3 shadow-float flex items-center gap-3"
                >
                  <div className="h-10 w-10 rounded-2xl bg-forest text-butter flex items-center justify-center shrink-0">
                    <Droplets className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-earth">Fresh Batch</p>
                    <p className="text-xs font-bold text-forest">No. 01 · Cold Pressed</p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Floating LIVE OIL RATES mini-card bottom-right */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="absolute bottom-6 -right-2 sm:-right-8 glass-dark text-ivory rounded-3xl p-4 shadow-float w-[228px] sm:w-[252px]"
              >
                <div className="flex items-center justify-between mb-2.5">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-butter">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Mill Rates
                  </p>
                  <Link to="/live-rates" className="text-[10px] text-ivory/75 hover:text-butter transition">
                    All →
                  </Link>
                </div>
                <div className="space-y-2">
                  {(liveRates.slice(0, 3).length ? liveRates.slice(0, 3) : []).map((r) => (
                    <Link
                      key={r.variantId}
                      to={`/product/${r.slug}`}
                      className="flex items-center justify-between gap-2 text-[11px] rounded-xl bg-white/5 hover:bg-white/15 px-2.5 py-1.5 transition"
                    >
                      <span className="truncate text-ivory/90 font-medium">
                        {r.productName.replace('Wood-Pressed ', '').replace('Virgin ', '')}
                      </span>
                      <span className="shrink-0 flex items-center gap-1.5">
                        <strong className="text-butter">{formatINR(r.price)}</strong>
                        <span className="text-[9px] text-emerald-300">{r.stockQty} left</span>
                      </span>
                    </Link>
                  ))}
                  {!liveRates.length && (
                    <p className="text-[11px] leading-snug text-ivory/85">
                      Pressed slowly below 45°C to lock in Vitamin E &amp; golden aroma.
                    </p>
                  )}
                </div>
              </motion.div>

              {/* Floating miniature golden droplet */}
              <motion.div
                style={{ y: dropletY }}
                animate={{ rotate: [0, 6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity }}
                className="hidden sm:flex absolute top-1/2 -right-6 h-12 w-12 rounded-full bg-butter text-forest items-center justify-center shadow-lg border-2 border-ivory"
              >
                <Sparkles className="h-5 w-5" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* LIVE RATES & STOCK MARQUEE TICKER */}
      <div className="bg-forest text-butter py-3.5 overflow-hidden border-y border-butter/25 shadow-sm">
        <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
          {(liveRates.length
            ? [...liveRates, ...liveRates]
            : [...MARQUEE_ITEMS, ...MARQUEE_ITEMS]
          ).map((item, idx) =>
            typeof item === 'string' ? (
              <span key={idx} className="inline-flex items-center gap-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.22em]">
                <span className="h-1.5 w-1.5 rounded-full bg-butter" />
                {item}
              </span>
            ) : (
              <Link
                key={`${item.variantId}-${idx}`}
                to="/live-rates"
                className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-semibold tracking-[0.12em] hover:text-white transition"
              >
                <span className={`h-2 w-2 rounded-full ${item.stockQty <= 15 ? 'bg-butter animate-pulse' : 'bg-emerald-400'}`} />
                <span className="text-ivory/90 uppercase">{item.productName.replace('Wood-Pressed ', '')} {item.label}</span>
                <span className="text-butter font-bold">{formatINR(item.price)}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-emerald-300">
                  {item.stockQty} left
                </span>
              </Link>
            )
          )}
        </div>
      </div>

      {/* LIVE PRESS & STOCK BOARD (INTERACTIVE PREVIEW) */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pt-16 sm:pt-24 pb-4">
        <LivePressBoard
          compact
          maxItems={8}
          onDataLoaded={handleRatesLoaded}
        />
      </section>

      {/* SECTION 2: SHOP BY CATEGORY */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-earth mb-2">
              The TSR Pantry
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-forest leading-tight">
              Crafted in <span className="italic">four pure lines</span>
            </h2>
          </div>
          <Link to="/our-products" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-earth transition">
            Explore all families
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
            >
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group block rounded-[2.25rem] bg-white/80 border border-forest/[0.08] p-4 shadow-card hover:shadow-soft hover:-translate-y-1 transition-all duration-500 h-full"
              >
                <div className="aspect-[4/3.6] rounded-[1.75rem] bg-ivory overflow-hidden mb-4">
                  <img
                    src={resolveAssetUrl(cat.image_url)}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-1">
                  <div>
                    <h3 className="font-display text-xl text-forest group-hover:text-earth transition">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-charcoal-muted mt-0.5">
                      {cat.product_count} small-batch {cat.product_count === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-forest group-hover:bg-forest group-hover:text-butter transition">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 3: BESTSELLERS */}
      <section className="bg-ivory-warm/75 py-20 sm:py-28 border-y border-forest/[0.06] grain-surface">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-earth mb-2">
                Most Loved
              </p>
              <h2 className="font-display text-4xl sm:text-5xl text-forest leading-tight">
                Kitchen <span className="italic">icons</span> right now
              </h2>
            </div>
            <Link to="/shop" className="btn-primary self-start sm:self-auto">
              View All Products
              <ArrowRight className="h-4 w-4 text-butter" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-96 rounded-[2rem] bg-white/60 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestsellers.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={i}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: THE WOOD-PRESSED STORY (EDITORIAL SPLIT) */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 relative"
          >
            <div className="rounded-[2.75rem] overflow-hidden shadow-float border border-forest/10">
              <img
                src="/images/story-chekku.svg"
                alt="Traditional Vagai Wood Rotary Oil Extraction"
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="hidden sm:flex absolute -bottom-6 -right-6 rounded-3xl bg-butter px-6 py-4 shadow-float items-center gap-3 text-forest">
              <Award className="h-8 w-8 shrink-0" />
              <div>
                <p className="font-display text-2xl font-bold leading-none">12 RPM</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider mt-0.5">Slow Artisan Press</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 lg:pl-6"
          >
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-earth mb-3">
              Why Wood-Pressed Matters
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-forest leading-[1.06] mb-6">
              Real oil isn’t refined in a factory. It’s <span className="italic text-earth">patiently pressed.</span>
            </h2>
            <p className="text-base text-charcoal-soft leading-relaxed mb-7">
              Commercial refined oils hit 200°C+, stripping away aroma, polyphenols, and soul before adding chemical solvents back to stabilize shelf life. At TSR Oil Rotary, seasoned Vagai wood crushes sun-dried seeds gently at room temperature — just like our grandmothers knew it should.
            </p>

            {/* Cold-Press vs Refined Temperature Visual Gauge */}
            <div className="rounded-3xl bg-white/90 border border-forest/10 p-5 mb-7 shadow-sm space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-earth">
                Extraction Temperature Comparison
              </p>
              <div className="space-y-2.5 text-xs">
                <div>
                  <div className="flex justify-between font-semibold text-forest mb-1">
                    <span>TSR Vagai Wood Rotary (Cold)</span>
                    <span className="text-emerald-700 font-bold">~42°C · Nutrients Alive</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-ivory overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: '24%' }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7 }}
                      className="h-full rounded-full bg-emerald-600"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-medium text-charcoal-muted mb-1">
                    <span>Commercial Refined Oil</span>
                    <span className="text-rose-600 font-semibold">240°C+ · Hexane &amp; Heat</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-ivory overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: '92%' }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, delay: 0.15 }}
                      className="h-full rounded-full bg-gradient-to-r from-butter-deep to-rose-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-9">
              {PURITY_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="rounded-3xl bg-white/80 p-4 border border-forest/[0.08] shadow-sm"
                  >
                    <div className="h-9 w-9 rounded-2xl bg-forest text-butter flex items-center justify-center mb-3">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-forest mb-1">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-charcoal-muted leading-relaxed">{pillar.text}</p>
                  </div>
                );
              })}
            </div>

            <Link to="/our-story" className="btn-outline">
              Read Our Full Story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* SECTION 5: ARTISAN PICKLES SPOTLIGHT */}
      {pickles.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-20 sm:pb-28">
          <div className="rounded-[3rem] bg-forest text-ivory p-7 sm:p-12 lg:p-14 grain-surface overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-butter mb-3">
                  <Flame className="h-4 w-4" />
                  Small-Batch Sun-Cured Pickles
                </p>
                <h2 className="font-display text-4xl sm:text-5xl text-ivory leading-[1.05]">
                  Heirloom heat, drenched in our <span className="italic text-butter">own sesame oil.</span>
                </h2>
              </div>
              <Link to="/shop?category=artisan-pickles" className="btn-butter self-start lg:self-auto">
                Shop All Pickles
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {pickles.map((p) => (
                <Link
                  key={p.id}
                  to={`/product/${p.slug}`}
                  className="group rounded-[2rem] bg-ivory-soft/10 backdrop-blur-md border border-ivory/15 p-4 hover:bg-ivory-soft/[0.16] transition-all duration-300"
                >
                  <div className="aspect-square rounded-[1.5rem] overflow-hidden bg-ivory mb-4">
                    <img
                      src={resolveAssetUrl(p.imageUrl)}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-display text-xl text-ivory group-hover:text-butter transition">
                    {p.name}
                  </h3>
                  <p className="text-xs text-ivory/70 mt-1 line-clamp-2">{p.subtitle}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-bold text-butter">From ₹{p.minPrice}</span>
                    <span className="inline-flex items-center gap-1 text-xs text-ivory/85">
                      Taste it <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: COMMUNITY REVIEWS */}
      {reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-20 sm:pb-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-earth mb-2">
              Real Kitchens. Real Reviews.
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-forest">
              Tasted, smelled, <span className="italic">obsessed over.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {reviews.slice(0, 6).map((rev, idx) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="rounded-[2rem] bg-white/85 border border-forest/[0.08] p-6 shadow-card flex flex-col"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex gap-0.5">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-butter text-butter-deep" />
                    ))}
                  </div>
                  {rev.isVerifiedPurchase && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      <Check className="h-3 w-3" /> Verified
                    </span>
                  )}
                </div>
                {rev.title && (
                  <h3 className="font-display text-lg text-forest mb-1.5 leading-snug">{rev.title}</h3>
                )}
                <p className="text-sm text-charcoal-soft leading-relaxed flex-1">“{rev.body}”</p>
                <div className="mt-5 pt-4 border-t border-forest/[0.07] flex items-center justify-between text-xs">
                  <span className="font-semibold text-forest">{rev.authorName}</span>
                  <Link to={`/product/${rev.productSlug}`} className="text-earth hover:underline truncate max-w-[160px]">
                    {rev.productName}
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 7: COMBO CTA BANNER */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8 pb-8">
        <div className="rounded-[3rem] bg-butter/85 p-8 sm:p-14 grid lg:grid-cols-12 gap-8 items-center border border-forest/10 shadow-soft">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-forest/75 mb-3">
              Ready To Switch?
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-forest leading-[1.04] mb-4">
              Start with The Pure Pantry Starter Trio & save 15%.
            </h2>
            <p className="text-sm sm:text-base text-forest/80 max-w-lg mb-7">
              Groundnut, Sesame & Virgin Coconut in one plastic-free gift box — everything your kitchen needs to ditch refined oil for good.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/product/pure-pantry-starter-trio" className="btn-primary px-8 py-4">
                Shop Starter Trio — ₹799
                <ArrowRight className="h-4 w-4 text-butter" />
              </Link>
              <Link to="/shop" className="btn-outline border-forest/35 px-7 py-4">
                Browse All Bottles
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 flex justify-center">
            <img
              src="/images/combo-pantry.svg"
              alt="TSR Oil Rotary Pure Pantry Starter Trio"
              className="w-full max-w-[340px] rounded-[2rem] shadow-float"
            />
          </div>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}

import { motion } from 'framer-motion';
import { ArrowRight, Check, Leaf, ShieldCheck, Sun, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const STEPS = [
  {
    num: '01',
    title: 'Direct Farm Harvest',
    text: 'We partner directly with smallholder growers in Salem, Pollachi, Karur & Alwar for peak-season groundnuts, sesame, coconuts, and mustard.',
    icon: Leaf,
  },
  {
    num: '02',
    title: 'Sun-Dried Naturally',
    text: 'Zero sulphur fumes or industrial dryers. Seeds rest under warm South Indian sun until moisture drops to the exact sweet spot.',
    icon: Sun,
  },
  {
    num: '03',
    title: 'Slow Vagai Wood Rotary',
    text: 'Seasoned Vagai wood crushes seeds at a calm 12 RPM, keeping temperatures under 45°C so delicate fatty acids, Vitamin E & aroma stay alive.',
    icon: ShieldCheck,
  },
  {
    num: '04',
    title: 'Natural Sediment & Bottling',
    text: 'Oil settles peacefully in steel tanks (no bleaching, no centrifuge), then flows into clean protective bottles within 48 hours of pressing.',
    icon: Check,
  },
];

const COMPARE = [
  { label: 'Extraction Temp', tsr: 'Under 45°C (Cold)', refined: '200°C – 260°C (High Heat)' },
  { label: 'Chemical Solvents (Hexane)', tsr: 'Never used (0%)', refined: 'Commonly used to boost yield' },
  { label: 'Aroma & Flavor', tsr: 'Natural roasted nutty notes', refined: 'Stripped & deodorized' },
  { label: 'Antioxidants & Vitamin E', tsr: 'Naturally intact', refined: 'Degraded by heat & bleaching' },
  { label: 'Batch Freshness', tsr: 'Pressed in small weekly runs', refined: 'Mass-produced & warehouse-aged' },
];

export function OurStoryPage() {
  return (
    <div className="pt-28 sm:pt-36 pb-16 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="max-w-4xl mb-16">
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-earth mb-3">Our Story & Heritage</p>
        <h1 className="font-display text-5xl sm:text-7xl text-forest leading-[0.98] mb-6">
          Honest oil didn’t need <span className="italic text-earth">reinvention.</span> Just respect.
        </h1>
        <p className="text-lg text-charcoal-soft leading-relaxed max-w-2xl">
          TSR Oil Rotary began with a simple frustration: supermarket bottles looked golden, yet smelled like nothing. We returned to the slow wooden chekku rhythm our families trusted for generations — wrapped in clean transparency for today’s kitchen.
        </p>
      </div>

      {/* Hero Story Image */}
      <div className="grid lg:grid-cols-12 gap-10 items-center mb-24">
        <div className="lg:col-span-7 rounded-[3rem] overflow-hidden shadow-float border border-forest/10">
          <img src="/images/story-chekku.svg" alt="Vagai wood rotary press" className="w-full h-auto" />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-[2.25rem] bg-forest text-ivory p-8 shadow-soft">
            <p className="font-display text-3xl text-butter mb-2">“When you open a bottle of real oil, you should instantly know the seed it came from.”</p>
            <p className="text-xs uppercase tracking-[0.22em] text-ivory/70">— TSR Oil Rotary Founders</p>
          </div>
          <p className="text-sm sm:text-base text-charcoal-soft leading-relaxed">
            Every batch from our Erode mill is traced back to its farm region, pressed slowly in seasoned Vagai wood, and never filtered through synthetic chemicals. That same oil also becomes the preservative soul of our heirloom raw mango, garlic, and lemon pickles.
          </p>
        </div>
      </div>

      {/* 4 Step Process */}
      <section className="mb-24">
        <h2 className="font-display text-4xl sm:text-5xl text-forest mb-12 text-center">
          From sun-kissed farm to <span className="italic">your stove</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-[2.25rem] bg-white/85 border border-forest/[0.08] p-7 shadow-card"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-display text-3xl text-butter-deep">{s.num}</span>
                  <div className="h-10 w-10 rounded-2xl bg-forest text-butter flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="font-display text-xl text-forest mb-2">{s.title}</h3>
                <p className="text-sm text-charcoal-soft leading-relaxed">{s.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="rounded-[3rem] bg-white/85 border border-forest/10 p-6 sm:p-12 shadow-soft mb-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-earth mb-2">Transparency Check</p>
          <h2 className="font-display text-3xl sm:text-5xl text-forest">Wood-Pressed vs Refined</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-forest/15 text-left">
                <th className="py-4 pr-4 font-semibold text-charcoal-muted">Standard</th>
                <th className="py-4 px-4 font-display text-lg text-forest bg-butter/25 rounded-t-2xl">TSR Oil Rotary</th>
                <th className="py-4 pl-4 font-medium text-charcoal-muted">Commercial Refined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/[0.08]">
              {COMPARE.map((row) => (
                <tr key={row.label}>
                  <td className="py-4 pr-4 font-semibold text-forest">{row.label}</td>
                  <td className="py-4 px-4 bg-butter/15 font-medium text-forest">
                    <span className="inline-flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-700 shrink-0" />
                      {row.tsr}
                    </span>
                  </td>
                  <td className="py-4 pl-4 text-charcoal-muted">
                    <span className="inline-flex items-center gap-2">
                      <X className="h-4 w-4 text-rose-500 shrink-0" />
                      {row.refined}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="text-center">
        <Link to="/shop" className="btn-primary px-9 py-4">
          Taste the Difference
          <ArrowRight className="h-4 w-4 text-butter" />
        </Link>
      </div>
    </div>
  );
}

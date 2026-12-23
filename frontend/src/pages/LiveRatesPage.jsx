import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, ThermometerSnowflake, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LivePressBoard } from '../components/LivePressBoard';

export function LiveRatesPage() {
  return (
    <div className="pt-28 sm:pt-36 pb-20 px-5 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.26em] text-earth mb-3">
            <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
            Real-Time Mill Transparency
          </p>
          <h1 className="font-display text-5xl sm:text-6xl text-forest leading-[0.98] mb-4">
            Live Oil Rates &amp; <span className="italic text-earth">Stock Board.</span>
          </h1>
          <p className="text-base sm:text-lg text-charcoal-soft leading-relaxed">
            Every price and bottle count below is pulled straight from our live inventory. Seed harvests move, batches sell out — check today’s exact rates before you order.
          </p>
        </div>

        <Link to="/shop" className="btn-outline self-start lg:self-auto shrink-0">
          Browse Visual Shop
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Live interactive table */}
      <LivePressBoard compact={false} />

      {/* Trust pills */}
      <div className="grid sm:grid-cols-3 gap-4 mt-10">
        {[
          {
            icon: ThermometerSnowflake,
            title: 'Pressed Fresh Daily',
            text: 'Stock updates immediately as orders are placed or new wood-pressed batches are bottled.',
          },
          {
            icon: ShieldCheck,
            title: 'Honest Batch Pricing',
            text: 'Zero hidden surcharges — every listed rate includes 5% GST and single-origin purity.',
          },
          {
            icon: Truck,
            title: 'Fast Leak-Proof Dispatch',
            text: 'Orders placed before 3 PM ship in cushioned honeycomb sleeves within 24 hours.',
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className="rounded-3xl bg-white/80 border border-forest/[0.08] p-6 shadow-card flex gap-4"
            >
              <div className="h-11 w-11 rounded-2xl bg-forest text-butter flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg text-forest mb-1">{item.title}</h2>
                <p className="text-xs text-charcoal-soft leading-relaxed">{item.text}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

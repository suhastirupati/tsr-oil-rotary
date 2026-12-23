import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Droplets, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const GUIDE_OPTIONS = [
  {
    goal: 'Everyday Indian cooking & frying',
    rec: 'Wood-Pressed Groundnut Oil',
    slug: 'wood-pressed-groundnut-oil',
    why: 'High 225°C smoke point with a clean roasted aroma and zero heavy aftertaste.',
  },
  {
    goal: 'Pickles, dosa & rich tadka',
    rec: 'Wood-Pressed Sesame Oil',
    slug: 'wood-pressed-sesame-oil',
    why: 'Pressed with palm jaggery for nostalgic warmth and natural shelf stability.',
  },
  {
    goal: 'Skin, hair & light baking',
    rec: 'Virgin Wood-Pressed Coconut Oil',
    slug: 'virgin-wood-pressed-coconut-oil',
    why: 'Sulphur-free Pollachi copra pressed cool so lauric acid stays fully active.',
  },
  {
    goal: 'Instant flavor upgrade on meals',
    rec: 'Avakaya Raw Mango Pickle',
    slug: 'avakaya-raw-mango-pickle',
    why: 'Sun-cured 21 days in glazed ceramic barnis with our own sesame oil.',
  },
];

export function FloatingConcierge() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 left-5 z-[60]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="mb-3 w-[300px] sm:w-[330px] rounded-4xl bg-ivory-soft/95 backdrop-blur-xl border border-forest/15 shadow-float p-5 overflow-hidden"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-earth mb-1">
                  <Sparkles className="h-3 w-3 text-butter-deep" />
                  Oil Finder Widget
                </p>
                <h3 className="font-display text-xl text-forest leading-tight">
                  Which bottle fits your vibe?
                </h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="h-7 w-7 flex items-center justify-center rounded-full hover:bg-forest/10 text-forest"
                aria-label="Close oil guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {GUIDE_OPTIONS.map((opt) => (
                <Link
                  key={opt.slug}
                  to={`/product/${opt.slug}`}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl bg-white p-3 border border-forest/[0.07] hover:border-forest/30 hover:shadow-sm transition group"
                >
                  <p className="text-[11px] font-medium text-earth">{opt.goal}</p>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="font-display text-sm font-semibold text-forest">{opt.rec}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-forest group-hover:translate-x-0.5 transition" />
                  </div>
                  <p className="text-[11px] text-charcoal-muted mt-1 leading-snug">{opt.why}</p>
                </Link>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-forest/10 flex items-center justify-between text-[11px]">
              <span className="text-charcoal-muted">Need bulk or custom orders?</span>
              <Link to="/contact" onClick={() => setOpen(false)} className="font-semibold text-forest hover:text-earth">
                Talk to us →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full bg-forest px-4 py-3 text-xs font-semibold text-ivory shadow-float border border-butter/40 hover:bg-forest-light transition"
      >
        <Droplets className="h-4 w-4 text-butter" />
        <span>{open ? 'Hide Guide' : 'Find Your Oil'}</span>
      </motion.button>
    </div>
  );
}

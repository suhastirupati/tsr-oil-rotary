import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, resolveAssetUrl } from '../lib/api';
import { formatINR } from '../lib/format';

const QUICK_TERMS = ['Groundnut', 'Sesame', 'Coconut', 'Avakaya', 'Garlic Pickle', 'Trio'];

export function SearchModal({ open, onClose }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setTerm('');
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products', { params: { q: term, limit: 6 } });
        setResults(data.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [term, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (term.trim()) {
      navigate(`/shop?q=${encodeURIComponent(term.trim())}`);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[88] flex items-start justify-center pt-16 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-forest-dark/45 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative z-10 w-full max-w-2xl rounded-4xl bg-ivory-soft p-5 sm:p-6 shadow-float border border-forest/15 overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-3 pb-4 border-b border-forest/10">
              <Search className="h-5 w-5 text-forest shrink-0" />
              <input
                ref={inputRef}
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search wood-pressed oils, pickles, combos..."
                className="flex-1 bg-transparent text-base sm:text-lg text-forest placeholder:text-charcoal-muted/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-forest/10 text-forest"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="flex flex-wrap gap-2 py-3.5">
              {QUICK_TERMS.map((qt) => (
                <button
                  key={qt}
                  onClick={() => setTerm(qt)}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-forest border border-forest/10 hover:bg-butter/40 transition"
                >
                  {qt}
                </button>
              ))}
            </div>

            <div className="max-h-[50vh] overflow-y-auto space-y-2 pr-1">
              {loading ? (
                <div className="py-10 text-center text-sm text-charcoal-muted">Searching pantry...</div>
              ) : results.length === 0 ? (
                <div className="py-10 text-center text-sm text-charcoal-muted">
                  No matches found for “{term}”. Try searching for Sesame or Mango.
                </div>
              ) : (
                results.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.slug}`}
                    onClick={onClose}
                    className="flex items-center gap-4 rounded-2xl p-2.5 hover:bg-white transition group"
                  >
                    <img
                      src={resolveAssetUrl(p.imageUrl)}
                      alt={p.name}
                      className="h-14 w-14 rounded-xl bg-ivory object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-base text-forest truncate">{p.name}</p>
                      <p className="text-xs text-charcoal-muted truncate">{p.subtitle}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-forest">{formatINR(p.minPrice)}</p>
                      <span className="inline-flex items-center gap-0.5 text-[11px] text-earth group-hover:translate-x-0.5 transition">
                        View <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

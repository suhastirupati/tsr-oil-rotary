import { ArrowUpRight, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { BrandLogo } from './Navbar';

export function Footer() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/newsletter', { email });
      toast.success(data.message);
      setEmail('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-forest text-ivory rounded-t-[2.5rem] sm:rounded-t-[3.5rem] mt-20 overflow-hidden grain-surface">
      <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-20">
        {/* Top CTA strip */}
        <div className="grid lg:grid-cols-12 gap-10 pb-14 border-b border-ivory/15 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-butter mb-3">
              Join the Pure Pantry Club
            </p>
            <h2 className="font-display text-3xl sm:text-5xl leading-[1.08] text-ivory">
              Fresh pressing alerts, heirloom recipes & <span className="italic text-butter">10% off</span> your first bottle.
            </h2>
          </div>
          <form onSubmit={handleSubscribe} className="lg:col-span-5 flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 rounded-full border border-ivory/25 bg-forest-light/60 px-5 py-3.5 text-sm text-ivory placeholder:text-ivory/55 focus:border-butter focus:outline-none"
            />
            <button type="submit" disabled={loading} className="btn-butter shrink-0 px-7 py-3.5">
              {loading ? 'Joining...' : 'Get PURE10'}
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-14">
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="text-sm text-ivory/75 leading-relaxed max-w-xs">
              Slow-pressed in traditional Vagai wood rotaries at under 45°C. Bottled fresh in small batches so your kitchen tastes real, living nutrition every single day.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 text-ivory/80 hover:bg-butter hover:text-forest hover:border-butter transition"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="mailto:hello@tsroilrotary.com"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 text-ivory/80 hover:bg-butter hover:text-forest hover:border-butter transition"
                aria-label="Email"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-butter mb-5">
              Shop
            </h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li><Link to="/shop" className="hover:text-butter transition">All Products</Link></li>
              <li><Link to="/live-rates" className="hover:text-butter transition">Live Rates &amp; Stock</Link></li>
              <li><Link to="/shop?category=wood-pressed-oils" className="hover:text-butter transition">Wood-Pressed Oils</Link></li>
              <li><Link to="/shop?category=traditional-oils" className="hover:text-butter transition">Traditional Wellness Oils</Link></li>
              <li><Link to="/shop?category=artisan-pickles" className="hover:text-butter transition">Artisan Pickles</Link></li>
              <li><Link to="/shop?category=kitchen-combos" className="hover:text-butter transition">Kitchen Combos & Gifts</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-butter mb-5">
              Explore
            </h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li><Link to="/our-story" className="hover:text-butter transition">Our Story & Craft</Link></li>
              <li><Link to="/our-products" className="hover:text-butter transition">Our Product Families</Link></li>
              <li><Link to="/account" className="hover:text-butter transition">My Account & Orders</Link></li>
              <li><Link to="/contact" className="hover:text-butter transition">Contact & Wholesale</Link></li>
              <li><Link to="/admin" className="hover:text-butter transition">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-butter mb-5">
              Visit The Mill
            </h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-butter shrink-0 mt-0.5" />
                <span>TSR Oil Rotary Mill, Heritage Market Road, Erode, Tamil Nadu 638001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-butter shrink-0" />
                <span>+91 98400 00108</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-butter shrink-0" />
                <span>hello@tsroilrotary.com</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Giant watermark typography */}
        <div className="pt-8 border-t border-ivory/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
          <p>© {new Date().getFullYear()} TSR Oil Rotary. Pressed fresh with tradition & transparency.</p>
          <p className="tracking-widest uppercase">Zero Hexane · Zero Preservatives · 100% Pure</p>
        </div>
      </div>
    </footer>
  );
}

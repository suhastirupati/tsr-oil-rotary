import { AnimatePresence, motion } from 'framer-motion';
import { Heart, LayoutDashboard, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Live Rates', to: '/live-rates', live: true },
  { label: 'Our Story', to: '/our-story' },
  { label: 'Our Products', to: '/our-products' },
  { label: 'Contact', to: '/contact' },
  { label: 'Account', to: '/account' },
];

export function BrandLogo({ dark = false }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5 shrink-0">
      <div
        className={`relative flex h-9 w-9 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${
          dark ? 'bg-butter text-forest' : 'bg-forest text-butter'
        }`}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
          <path
            d="M16 4C16 4 25 14.2 25 20.4C25 25.4 21 29 16 29C11 29 7 25.4 7 20.4C7 14.2 16 4 16 4Z"
            fill="currentColor"
          />
          <path
            d="M12.2 20.5C12.2 22.8 13.7 24.5 16 24.9"
            stroke={dark ? '#173D2B' : '#173D2B'}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.45"
          />
          <circle cx="19.8" cy="17.4" r="1.5" fill="#FAF7F1" opacity="0.88" />
        </svg>
      </div>
      <div className="leading-none">
        <span
          className={`block font-display text-lg font-semibold tracking-tight ${
            dark ? 'text-ivory' : 'text-forest'
          }`}
        >
          TSR Oil Rotary
        </span>
        <span
          className={`block text-[9px] font-semibold uppercase tracking-[0.26em] mt-0.5 ${
            dark ? 'text-butter/90' : 'text-earth'
          }`}
        >
          Wood-Pressed Purity
        </span>
      </div>
    </Link>
  );
}

export function Navbar({ onOpenSearch }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const { count: wishCount } = useWishlist();
  const { user, isAdmin } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? 'py-2.5 px-3 sm:px-6' : 'py-4 px-3 sm:px-8'
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 sm:px-6 transition-all duration-500 ${
            scrolled
              ? 'py-2.5 bg-ivory-soft/85 backdrop-blur-xl border border-forest/10 shadow-glass'
              : 'py-3 bg-transparent border border-transparent'
          }`}
        >
          <BrandLogo />

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full bg-white/45 px-2 py-1.5 backdrop-blur-md border border-forest/[0.06]">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative px-3.5 py-1.5 text-[13px] font-medium transition-colors rounded-full whitespace-nowrap ${
                    isActive ? 'text-ivory' : 'text-charcoal hover:text-forest'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-forest -z-10 shadow-sm"
                      />
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      {link.live && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      )}
                      {link.label}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-butter/85 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-butter transition"
                title="Admin Dashboard"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}

            <button
              onClick={onOpenSearch}
              className="flex h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-forest/[0.08] transition"
              aria-label="Search products"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <Link
              to="/account?tab=wishlist"
              className="relative hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-forest/[0.08] transition"
              aria-label="Wishlist"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-earth px-1 text-[10px] font-bold text-white">
                  {wishCount}
                </span>
              )}
            </Link>

            <Link
              to="/account"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-forest/[0.08] transition"
              aria-label="My Account"
              title={user ? `Signed in as ${user.fullName}` : 'Sign in'}
            >
              <User className="h-[18px] w-[18px]" />
            </Link>

            <button
              onClick={openCart}
              className="relative flex h-9 items-center gap-1.5 rounded-full bg-forest px-3.5 text-xs font-semibold text-ivory hover:bg-forest-light transition shadow-sm"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="h-4 w-4 text-butter" />
              <span className="hidden sm:inline">Bag</span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-butter px-1.5 text-[11px] font-bold text-forest">
                {itemCount}
              </span>
            </button>

            <button
              onClick={() => setMobileOpen(true)}
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-forest/[0.08] transition"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-[70] bg-forest-dark/45 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed top-0 right-0 bottom-0 z-[75] w-[82%] max-w-xs bg-ivory-soft p-6 shadow-float flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between mb-8">
                <BrandLogo />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-forest/10 text-forest"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `rounded-2xl px-4 py-3 text-base font-medium transition ${
                        isActive ? 'bg-forest text-ivory' : 'text-charcoal hover:bg-forest/[0.08]'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    className="rounded-2xl px-4 py-3 text-base font-semibold bg-butter/80 text-forest mt-2 flex items-center gap-2"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Admin Dashboard
                  </NavLink>
                )}
              </nav>
              <div className="mt-auto pt-6 border-t border-forest/10">
                <p className="text-xs text-charcoal-muted mb-2">Free shipping on orders above ₹999</p>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSearch();
                  }}
                  className="btn-outline w-full"
                >
                  <Search className="h-4 w-4" />
                  Search Oils & Pickles
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

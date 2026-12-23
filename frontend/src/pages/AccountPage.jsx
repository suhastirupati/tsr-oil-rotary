import {
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { api, resolveAssetUrl } from '../lib/api';
import { formatDate, formatINR, ORDER_STATUS_STYLES, PAYMENT_METHOD_LABELS } from '../lib/format';

function AuthCard({ redirect }) {
  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      toast.success(`Welcome${mode === 'register' ? ' to TSR Oil Rotary' : ' back'}, ${u.fullName}!`);
      if (redirect) navigate(redirect);
      else if (u.role === 'admin') navigate('/admin');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-32 pb-20 px-5 sm:px-8 max-w-md mx-auto">
      <div className="rounded-[2.75rem] bg-white/90 border border-forest/10 p-7 sm:p-10 shadow-soft">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-earth text-center mb-2">
          TSR Pantry Account
        </p>
        <h1 className="font-display text-3xl sm:text-4xl text-forest text-center mb-6">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>

        <div className="grid grid-cols-2 rounded-full bg-ivory p-1 mb-6 border border-forest/10">
          {['login', 'register'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full py-2 text-xs font-bold transition ${
                mode === m ? 'bg-forest text-ivory shadow-sm' : 'text-forest/70 hover:text-forest'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <input
                required
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-organic"
              />
              <input
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-organic"
              />
            </>
          )}
          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input-organic"
          />
          <input
            required
            type="password"
            minLength={mode === 'register' ? 8 : 1}
            placeholder={mode === 'register' ? 'Password (min 8 chars)' : 'Password'}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input-organic"
          />
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 mt-2">
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-forest/10 text-[11px] text-charcoal-muted space-y-1.5">
          <p className="font-semibold text-forest">Seeded local demo credentials:</p>
          <p>Customer: <code>ananya@example.com</code> / <code>Welcome@TSR2026</code></p>
          <p>Admin: <code>admin@tsroilrotary.com</code> / <code>ChangeMe@TSR2026</code></p>
        </div>
      </div>
    </div>
  );
}

export function AccountPage() {
  const { user, loading, isAdmin, logout, updateProfile } = useAuth();
  const { items: wishlistItems, toggle: toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');
  const activeTab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [profile, setProfile] = useState({ fullName: '', phone: '' });
  const [addrForm, setAddrForm] = useState({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', isDefault: true });
  const [showAddrForm, setShowAddrForm] = useState(false);

  const loadAccountData = async () => {
    try {
      const [ordRes, addrRes] = await Promise.all([api.get('/orders/mine'), api.get('/addresses')]);
      setOrders(ordRes.data.orders || []);
      setAddresses(addrRes.data.addresses || []);
    } catch {
      // Ignore silent failure
    }
  };

  useEffect(() => {
    if (!user) return;
    setProfile({ fullName: user.fullName || '', phone: user.phone || '' });
    loadAccountData();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-forest/20 border-t-forest animate-spin" />
      </div>
    );
  }

  if (!user) return <AuthCard redirect={redirect} />;

  const handleCancelOrder = async (orderId) => {
    try {
      await api.post(`/orders/${orderId}/cancel`);
      toast.info('Order cancelled and stock restored.');
      loadAccountData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profile);
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/addresses', addrForm);
      toast.success('Address saved.');
      setShowAddrForm(false);
      setAddrForm({ label: 'Home', fullName: user.fullName, phone: user.phone || '', line1: '', line2: '', city: '', state: '', postalCode: '', isDefault: false });
      loadAccountData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/addresses/${id}`);
      loadAccountData();
      toast.info('Address deleted.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const TABS = [
    { key: 'orders', label: 'Orders', icon: Package, count: orders.length },
    { key: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistItems.length },
    { key: 'addresses', label: 'Addresses', icon: MapPin, count: addresses.length },
    { key: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-5 sm:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="rounded-[2.5rem] bg-forest text-ivory p-7 sm:p-10 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 grain-surface">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-butter mb-1">
            {isAdmin ? 'Administrator Account' : 'Customer Account'}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-ivory">Hi, {user.fullName}</h1>
          <p className="text-sm text-ivory/70 mt-1">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {isAdmin && (
            <Link to="/admin" className="btn-butter">
              <LayoutDashboard className="h-4 w-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            onClick={() => {
              logout();
              toast.info('Signed out safely.');
            }}
            className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-5 py-3 text-sm font-semibold text-ivory hover:bg-ivory/10 transition"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tab strip */}
      <div className="flex flex-wrap gap-2 mb-8">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setSearchParams({ tab: t.key })}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                active ? 'bg-forest text-ivory shadow-sm' : 'bg-white/80 text-forest border border-forest/[0.12] hover:bg-butter/30'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
              {t.count !== undefined && (
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? 'bg-butter text-forest' : 'bg-ivory text-forest'}`}>
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-[2.25rem] bg-white/80 border border-forest/10 p-12 text-center">
              <Package className="h-10 w-10 text-forest/40 mx-auto mb-3" />
              <h2 className="font-display text-2xl text-forest mb-2">No orders yet</h2>
              <p className="text-sm text-charcoal-muted mb-6">Your future kitchen favorites are waiting in the shop.</p>
              <Link to="/shop" className="btn-primary">Start Shopping</Link>
            </div>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="rounded-[2rem] bg-white/85 border border-forest/10 p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-forest/10">
                  <div>
                    <p className="font-display text-xl text-forest">{o.orderNumber}</p>
                    <p className="text-xs text-charcoal-muted">
                      {formatDate(o.createdAt)} · {PAYMENT_METHOD_LABELS[o.paymentMethod] || o.paymentMethod}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${ORDER_STATUS_STYLES[o.status] || ''}`}>
                      {o.status}
                    </span>
                    <span className="font-display text-xl font-semibold text-forest">{formatINR(o.totalAmount)}</span>
                  </div>
                </div>
                <div className="py-4 space-y-2">
                  {o.items?.map((it) => (
                    <div key={it.id} className="flex items-center justify-between text-sm">
                      <span className="text-charcoal-soft">
                        <strong className="text-forest">{it.productName}</strong> ({it.variantLabel}) × {it.quantity}
                      </span>
                      <span className="font-semibold text-forest">{formatINR(it.lineTotal)}</span>
                    </div>
                  ))}
                </div>
                {['pending', 'confirmed'].includes(o.status) && (
                  <div className="pt-3 border-t border-forest/10 flex justify-end">
                    <button onClick={() => handleCancelOrder(o.id)} className="text-xs font-semibold text-rose-700 hover:underline">
                      Cancel Order
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'wishlist' && (
        <div>
          {wishlistItems.length === 0 ? (
            <div className="rounded-[2.25rem] bg-white/80 border border-forest/10 p-12 text-center">
              <Heart className="h-10 w-10 text-forest/40 mx-auto mb-3" />
              <h2 className="font-display text-2xl text-forest mb-2">Nothing saved yet</h2>
              <p className="text-sm text-charcoal-muted mb-6">Tap the heart icon on any oil or pickle to keep it here.</p>
              <Link to="/shop" className="btn-primary">Explore Products</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {wishlistItems.map((item) => (
                <div key={item.id} className="rounded-[2rem] bg-white/85 border border-forest/10 p-4 shadow-card flex flex-col">
                  <Link to={`/product/${item.slug}`} className="aspect-square rounded-2xl overflow-hidden bg-ivory mb-3">
                    <img src={resolveAssetUrl(item.imageUrl)} alt={item.name} className="h-full w-full object-cover" />
                  </Link>
                  <Link to={`/product/${item.slug}`} className="font-display text-lg text-forest leading-tight">
                    {item.name}
                  </Link>
                  <p className="text-xs text-charcoal-muted mt-0.5 mb-3">From {formatINR(item.minPrice)}</p>
                  <div className="mt-auto flex gap-2">
                    {item.defaultVariant && (
                      <button
                        onClick={() => addItem(item, item.defaultVariant, 1)}
                        className="btn-primary flex-1 py-2 text-xs"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> Add
                      </button>
                    )}
                    <button
                      onClick={() => toggleWishlist(item.id, item.name)}
                      className="rounded-full border border-forest/15 px-3 text-rose-600 hover:bg-rose-50 transition"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="space-y-4">
          <button onClick={() => setShowAddrForm((v) => !v)} className="btn-outline">
            <Plus className="h-4 w-4" /> {showAddrForm ? 'Hide Form' : 'Add New Address'}
          </button>
          {showAddrForm && (
            <form onSubmit={handleAddAddress} className="rounded-[2rem] bg-white/90 border border-forest/10 p-6 grid sm:grid-cols-2 gap-3.5 max-w-2xl shadow-card">
              <input required placeholder="Label (Home, Work)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} className="input-organic" />
              <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="input-organic" />
              <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="input-organic" />
              <input required placeholder="PIN Code" value={addrForm.postalCode} onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })} className="input-organic" />
              <input required placeholder="Address Line 1" value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} className="input-organic sm:col-span-2" />
              <input placeholder="Landmark / Line 2" value={addrForm.line2} onChange={(e) => setAddrForm({ ...addrForm, line2: e.target.value })} className="input-organic sm:col-span-2" />
              <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="input-organic" />
              <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="input-organic" />
              <button type="submit" className="btn-primary sm:col-span-2">Save Address</button>
            </form>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            {addresses.map((a) => (
              <div key={a.id} className="rounded-3xl bg-white/85 border border-forest/10 p-5 shadow-sm flex justify-between gap-4">
                <div className="text-sm">
                  <span className="inline-block rounded-full bg-butter/40 px-2.5 py-0.5 text-[10px] font-bold uppercase text-forest mb-2">
                    {a.label} {a.isDefault ? '· Default' : ''}
                  </span>
                  <p className="font-semibold text-forest">{a.fullName}</p>
                  <p className="text-charcoal-soft">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</p>
                  <p className="text-charcoal-soft">{a.city}, {a.state} {a.postalCode}</p>
                  <p className="text-xs text-charcoal-muted mt-1">{a.phone}</p>
                </div>
                <button onClick={() => handleDeleteAddress(a.id)} className="self-start text-charcoal-muted hover:text-rose-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="rounded-[2.25rem] bg-white/85 border border-forest/10 p-7 max-w-lg space-y-4 shadow-card">
          <h2 className="font-display text-2xl text-forest">Profile Details</h2>
          <div>
            <label className="block text-xs font-semibold text-forest mb-1">Full Name</label>
            <input required value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} className="input-organic" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest mb-1">Phone</label>
            <input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input-organic" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-forest mb-1">Email (read-only)</label>
            <input disabled value={user.email} className="input-organic opacity-60 cursor-not-allowed" />
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
      )}
    </div>
  );
}

import { ArrowLeft, Banknote, CheckCircle2, CreditCard, Lock, Smartphone, Tag, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { api, resolveAssetUrl } from '../lib/api';
import { formatINR } from '../lib/format';

export function CheckoutPage() {
  const { user, isAuthenticated } = useAuth();
  const {
    items,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    coupon,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [paymentReference, setPaymentReference] = useState('');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);

  const [address, setAddress] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get('/addresses')
      .then(({ data }) => {
        const list = data.addresses || [];
        setSavedAddresses(list);
        const def = list.find((a) => a.isDefault) || list[0];
        if (def) {
          setAddress({
            fullName: def.fullName,
            email: user?.email || '',
            phone: def.phone,
            line1: def.line1,
            line2: def.line2 || '',
            city: def.city,
            state: def.state,
            postalCode: def.postalCode,
            country: def.country || 'India',
          });
        }
      })
      .catch(() => {});
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return toast.error('Your bag is empty.');
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        shippingAddress: address,
        paymentMethod,
        paymentReference: paymentMethod === 'upi' ? paymentReference : paymentMethod === 'card_demo' ? 'DEMO-CARD-TXN' : '',
        couponCode: coupon?.code || '',
        notes,
      });
      await clearCart();
      toast.success(`Order ${data.order.orderNumber} confirmed!`);
      navigate('/order-success', { state: { order: data.order } });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="pt-36 pb-24 px-6 max-w-lg mx-auto text-center">
        <div className="rounded-[2.5rem] bg-white/85 border border-forest/10 p-12 shadow-card">
          <h1 className="font-display text-3xl text-forest mb-2">Your bag is empty</h1>
          <p className="text-sm text-charcoal-muted mb-6">Add a bottle or pickle jar before checking out.</p>
          <Link to="/shop" className="btn-primary">Browse Shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-5 sm:px-8 max-w-7xl mx-auto">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest/75 hover:text-forest mb-6">
        <ArrowLeft className="h-4 w-4" /> Continue Shopping
      </Link>

      <h1 className="font-display text-4xl sm:text-5xl text-forest mb-10">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Left: Address & Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved addresses picker */}
          {savedAddresses.length > 0 && (
            <div className="rounded-3xl bg-white/80 border border-forest/10 p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-earth mb-3">Quick-Fill Saved Address</p>
              <div className="flex flex-wrap gap-2">
                {savedAddresses.map((sa) => (
                  <button
                    type="button"
                    key={sa.id}
                    onClick={() =>
                      setAddress({
                        fullName: sa.fullName,
                        email: user?.email || '',
                        phone: sa.phone,
                        line1: sa.line1,
                        line2: sa.line2 || '',
                        city: sa.city,
                        state: sa.state,
                        postalCode: sa.postalCode,
                        country: sa.country || 'India',
                      })
                    }
                    className="rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-forest border border-forest/15 hover:bg-butter/40 transition"
                  >
                    {sa.label}: {sa.city}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="rounded-[2.25rem] bg-white/85 border border-forest/10 p-6 sm:p-8 shadow-card space-y-4">
            <h2 className="font-display text-2xl text-forest mb-2">1. Delivery Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-forest mb-1">Full Name *</label>
                <input required value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} className="input-organic" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest mb-1">Phone Number *</label>
                <input required value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="+91 98400 ..." className="input-organic" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest mb-1">Email Address *</label>
              <input required type="email" value={address.email} onChange={(e) => setAddress({ ...address, email: e.target.value })} className="input-organic" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest mb-1">Address Line 1 *</label>
              <input required value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} placeholder="House/flat no., street name" className="input-organic" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest mb-1">Landmark / Apartment (optional)</label>
              <input value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} className="input-organic" />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-forest mb-1">City *</label>
                <input required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="input-organic" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest mb-1">State *</label>
                <input required value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} className="input-organic" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest mb-1">PIN Code *</label>
                <input required value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} className="input-organic" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-forest mb-1">Delivery Notes (optional)</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Leave with security, call on arrival..." className="input-organic" />
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-[2.25rem] bg-white/85 border border-forest/10 p-6 sm:p-8 shadow-card space-y-4">
            <h2 className="font-display text-2xl text-forest mb-2">2. Payment Method</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { key: 'upi', label: 'UPI Transfer', sub: 'GPay / PhonePe', icon: Smartphone },
                { key: 'cod', label: 'Cash on Delivery', sub: 'Pay at doorstep', icon: Banknote },
                { key: 'card_demo', label: 'Card (Demo)', sub: 'Test checkout', icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.key;
                return (
                  <button
                    type="button"
                    key={m.key}
                    onClick={() => setPaymentMethod(m.key)}
                    className={`rounded-2xl border p-4 text-left transition ${
                      active ? 'bg-forest text-ivory border-forest shadow-md' : 'bg-ivory-soft text-forest border-forest/[0.12] hover:border-forest/40'
                    }`}
                  >
                    <Icon className={`h-5 w-5 mb-2 ${active ? 'text-butter' : 'text-forest'}`} />
                    <p className="text-sm font-bold">{m.label}</p>
                    <p className={`text-[11px] ${active ? 'text-ivory/75' : 'text-charcoal-muted'}`}>{m.sub}</p>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'upi' && (
              <div className="rounded-2xl bg-ivory-warm p-4 text-xs text-forest space-y-2">
                <p>
                  Send <strong>{formatINR(totalAmount)}</strong> to UPI ID <code className="rounded bg-white px-2 py-0.5 font-bold">tsroilrotary@upi</code> (enter UTR/ref below or leave blank to confirm via WhatsApp/phone).
                </p>
                <input
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Optional UPI Reference / UTR ID"
                  className="input-organic"
                />
              </div>
            )}
            {paymentMethod === 'card_demo' && (
              <div className="rounded-2xl bg-butter/25 border border-butter/50 p-4 text-xs text-forest">
                <strong>Demo Card Checkout:</strong> No real card charge occurs. Plug in Razorpay/Stripe keys later whenever you go live with online card processing.
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <div className="rounded-[2.5rem] bg-white/90 border border-forest/10 p-6 sm:p-8 shadow-soft space-y-5">
            <h2 className="font-display text-2xl text-forest">Order Summary</h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.variantId} className="flex items-center gap-3">
                  <img src={resolveAssetUrl(item.imageUrl)} alt={item.productName} className="h-14 w-14 rounded-2xl bg-ivory object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-sm font-medium text-forest truncate">{item.productName}</p>
                    <p className="text-xs text-charcoal-muted">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-forest">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-4 border-t border-forest/10">
              {coupon ? (
                <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-900">
                  <span className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    {coupon.code} applied (−{formatINR(discountAmount)})
                  </span>
                  <button type="button" onClick={removeCoupon} className="text-rose-700 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-earth" />
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (try PURE10)"
                      className="input-organic pl-9 py-2.5 text-xs uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={applyingCoupon}
                    className="rounded-2xl bg-forest/10 px-4 py-2 text-xs font-bold text-forest hover:bg-forest hover:text-ivory transition"
                  >
                    {applyingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2.5 text-sm pt-4 border-t border-forest/10">
              <div className="flex justify-between text-charcoal-soft">
                <span>Subtotal</span>
                <span className="font-semibold text-forest">{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>−{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-charcoal-soft">
                <span>Shipping</span>
                <span className="font-semibold text-forest">{shippingFee === 0 ? 'Free' : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-forest pt-3 border-t border-forest/10">
                <span>Total (incl. 5% GST)</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            <button type="submit" disabled={placing} className="btn-primary w-full py-4 text-sm">
              <Lock className="h-4 w-4 text-butter" />
              {placing ? 'Placing Order...' : `Place Order · ${formatINR(totalAmount)}`}
            </button>
            <p className="text-[11px] text-center text-charcoal-muted">
              Totals & stock are securely verified server-side against PostgreSQL inside a database transaction.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

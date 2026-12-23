import {
  AlertTriangle,
  BarChart3,
  Check,
  Edit3,
  Mail,
  MessageSquare,
  Package,
  Plus,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { api, resolveAssetUrl } from '../lib/api';
import { formatDate, formatINR, ORDER_STATUS_STYLES } from '../lib/format';

const EMPTY_PRODUCT = {
  name: '',
  categoryId: '',
  subtitle: '',
  description: '',
  origin: '',
  extractionMethod: 'Vagai Wood Rotary (Cold-Pressed)',
  shelfLife: '12 months',
  ingredients: '',
  badge: '',
  imageUrl: '/images/oil-groundnut.svg',
  isFeatured: false,
  isBestseller: false,
  isActive: true,
  variants: [{ label: '500 ml', sku: '', price: 299, compareAtPrice: null, stockQty: 25, isDefault: true }],
};

export function AdminDashboardPage() {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [messages, setMessages] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [orderFilter, setOrderFilter] = useState('all');

  const [productModal, setProductModal] = useState(null); // null | { mode, data }
  const [savingProduct, setSavingProduct] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ code: '', description: '', discountType: 'percent', discountValue: 10, minOrderAmount: 499, maxDiscountAmount: 250, usageLimit: 100 });

  const loadTab = useCallback(async (t) => {
    try {
      if (t === 'overview') {
        const { data } = await api.get('/admin/overview');
        setOverview(data);
      } else if (t === 'products') {
        const [pRes, cRes] = await Promise.all([api.get('/admin/products'), api.get('/categories')]);
        setProducts(pRes.data.products || []);
        setCategories(cRes.data.categories || []);
      } else if (t === 'orders') {
        const { data } = await api.get('/admin/orders', { params: { status: orderFilter } });
        setOrders(data.orders || []);
      } else if (t === 'customers') {
        const { data } = await api.get('/admin/customers');
        setCustomers(data.customers || []);
      } else if (t === 'coupons') {
        const { data } = await api.get('/admin/coupons');
        setCoupons(data.coupons || []);
      } else if (t === 'reviews') {
        const { data } = await api.get('/admin/reviews');
        setReviews(data.reviews || []);
      } else if (t === 'messages') {
        const [mRes, nRes] = await Promise.all([api.get('/admin/messages'), api.get('/admin/newsletter')]);
        setMessages(mRes.data.messages || []);
        setSubscribers(nRes.data.subscribers || []);
      }
    } catch (err) {
      toast.error(err.message);
    }
  }, [orderFilter, toast]);

  useEffect(() => {
    loadTab(tab);
  }, [tab, loadTab]);

  const handleOrderStatus = async (id, status, paymentStatus) => {
    try {
      await api.patch(`/admin/orders/${id}/status`, { status, paymentStatus });
      toast.success('Order updated.');
      loadTab('orders');
      if (overview) loadTab('overview');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleImageUpload = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const { data } = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProductModal((prev) => ({ ...prev, data: { ...prev.data, imageUrl: data.url } }));
      toast.success('Image uploaded!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    const d = productModal.data;
    const payload = {
      ...d,
      categoryId: d.categoryId || null,
      variants: d.variants.map((v) => ({
        ...v,
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        stockQty: Number(v.stockQty),
      })),
    };
    try {
      if (productModal.mode === 'create') {
        await api.post('/admin/products', payload);
        toast.success('Product added to catalog!');
      } else {
        await api.put(`/admin/products/${d.id}`, payload);
        toast.success('Product updated!');
      }
      setProductModal(null);
      loadTab('products');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await api.delete(`/admin/products/${id}`);
      toast.info('Product deleted.');
      loadTab('products');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/coupons', {
        ...newCoupon,
        discountValue: Number(newCoupon.discountValue),
        minOrderAmount: Number(newCoupon.minOrderAmount),
        maxDiscountAmount: newCoupon.maxDiscountAmount ? Number(newCoupon.maxDiscountAmount) : null,
        usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : null,
        isActive: true,
      });
      toast.success('Coupon created!');
      setNewCoupon({ code: '', description: '', discountType: 'percent', discountValue: 10, minOrderAmount: 499, maxDiscountAmount: 250, usageLimit: 100 });
      loadTab('coupons');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const NAV = [
    { key: 'overview', label: 'Overview', icon: BarChart3 },
    { key: 'orders', label: 'Orders', icon: ShoppingCart },
    { key: 'products', label: 'Products', icon: Package },
    { key: 'customers', label: 'Customers', icon: Users },
    { key: 'coupons', label: 'Coupons', icon: Tag },
    { key: 'reviews', label: 'Reviews', icon: Star },
    { key: 'messages', label: 'Inbox', icon: MessageSquare },
  ];

  const maxTrend = Math.max(1, ...(overview?.salesTrend?.map((d) => d.revenue) || [1]));

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.26em] text-earth mb-1">Admin Command Center</p>
          <h1 className="font-display text-4xl sm:text-5xl text-forest">TSR Oil Rotary Dashboard</h1>
        </div>
        {tab === 'products' && (
          <button
            onClick={() => setProductModal({ mode: 'create', data: { ...EMPTY_PRODUCT, categoryId: categories[0]?.id || '' } })}
            className="btn-primary self-start sm:self-auto"
          >
            <Plus className="h-4 w-4 text-butter" /> Add Product
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = tab === n.key;
          return (
            <button
              key={n.key}
              onClick={() => setTab(n.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                active ? 'bg-forest text-ivory shadow-sm' : 'bg-white/85 text-forest border border-forest/[0.12] hover:bg-butter/30'
              }`}
            >
              <Icon className="h-4 w-4" />
              {n.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && overview && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Revenue', val: formatINR(overview.kpis.totalRevenue), accent: 'bg-forest text-ivory' },
              { label: 'Total Orders', val: overview.kpis.totalOrders, sub: `${overview.kpis.openOrders} open`, accent: 'bg-white text-forest' },
              { label: 'Customers', val: overview.kpis.totalCustomers, sub: `${overview.kpis.subscribers} subscribers`, accent: 'bg-white text-forest' },
              { label: 'Active Products', val: overview.kpis.totalProducts, sub: `${overview.kpis.newMessages} new inbox`, accent: 'bg-butter/85 text-forest' },
            ].map((k) => (
              <div key={k.label} className={`rounded-[2rem] border border-forest/10 p-6 shadow-card ${k.accent}`}>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-70 mb-2">{k.label}</p>
                <p className="font-display text-3xl sm:text-4xl font-semibold">{k.val}</p>
                {k.sub && <p className="text-xs opacity-70 mt-1">{k.sub}</p>}
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Sales Trend Bar Chart */}
            <div className="lg:col-span-7 rounded-[2.25rem] bg-white/90 border border-forest/10 p-6 sm:p-7 shadow-card">
              <h2 className="font-display text-2xl text-forest mb-6">Recent Revenue Trend</h2>
              {overview.salesTrend?.length ? (
                <div className="flex items-end gap-3 h-52 pt-4">
                  {overview.salesTrend.map((d) => {
                    const pct = Math.max(8, Math.round((d.revenue / maxTrend) * 100));
                    return (
                      <div key={d.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[10px] font-bold text-forest opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                          {formatINR(d.revenue)}
                        </span>
                        <div className="w-full max-w-[44px] rounded-t-2xl bg-forest group-hover:bg-butter transition-colors" style={{ height: `${pct}%` }} />
                        <span className="text-[10px] text-charcoal-muted">{d.day.slice(5)}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-charcoal-muted py-12 text-center">Revenue chart populates as orders arrive.</p>
              )}
            </div>

            {/* Category Breakdown */}
            <div className="lg:col-span-5 rounded-[2.25rem] bg-white/90 border border-forest/10 p-6 sm:p-7 shadow-card">
              <h2 className="font-display text-2xl text-forest mb-6">Revenue by Line</h2>
              <div className="space-y-4">
                {(overview.categorySales || []).map((c) => {
                  const pct = overview.kpis.totalRevenue > 0 ? Math.round((c.revenue / overview.kpis.totalRevenue) * 100) : 0;
                  return (
                    <div key={c.category}>
                      <div className="flex justify-between text-xs font-semibold text-forest mb-1.5">
                        <span>{c.category} ({c.units} units)</span>
                        <span>{formatINR(c.revenue)}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-ivory overflow-hidden">
                        <div className="h-full rounded-full bg-butter-deep" style={{ width: `${Math.max(4, pct)}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            {/* Recent Orders */}
            <div className="lg:col-span-7 rounded-[2.25rem] bg-white/90 border border-forest/10 p-6 shadow-card">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-display text-2xl text-forest">Recent Orders</h2>
                <button onClick={() => setTab('orders')} className="text-xs font-semibold text-earth hover:text-forest">View all →</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="text-left text-charcoal-muted border-b border-forest/10">
                    <tr><th className="py-2.5">Order</th><th>Customer</th><th>Status</th><th className="text-right">Total</th></tr>
                  </thead>
                  <tbody className="divide-y divide-forest/[0.06]">
                    {overview.recentOrders?.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 font-semibold text-forest">{o.orderNumber}</td>
                        <td>{o.customerName}</td>
                        <td><span className={`rounded-full border px-2 py-0.5 font-bold capitalize ${ORDER_STATUS_STYLES[o.status]}`}>{o.status}</span></td>
                        <td className="text-right font-bold text-forest">{formatINR(o.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Low Stock Alerts */}
            <div className="lg:col-span-5 rounded-[2.25rem] bg-white/90 border border-forest/10 p-6 shadow-card">
              <h2 className="font-display text-2xl text-forest mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-earth" /> Low Stock Watch
              </h2>
              {overview.lowStock?.length ? (
                <div className="space-y-2.5">
                  {overview.lowStock.map((ls) => (
                    <div key={ls.id} className="flex items-center justify-between rounded-2xl bg-ivory-soft px-4 py-3 text-xs">
                      <div>
                        <p className="font-semibold text-forest">{ls.product_name}</p>
                        <p className="text-charcoal-muted">{ls.label} · {ls.sku}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 font-bold ${ls.stock_qty <= 5 ? 'bg-rose-100 text-rose-800' : 'bg-butter/40 text-forest'}`}>
                        {ls.stock_qty} left
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-charcoal-muted py-6">All SKUs comfortably stocked!</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => setOrderFilter(s)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                  orderFilter === s ? 'bg-forest text-ivory' : 'bg-white text-forest border border-forest/15'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="rounded-[2.25rem] bg-white/90 border border-forest/10 p-5 shadow-card overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-charcoal-muted border-b border-forest/10">
                <tr>
                  <th className="py-3 pr-3">Order</th><th className="pr-3">Customer</th><th className="pr-3">Items</th>
                  <th className="pr-3">Total</th><th className="pr-3">Payment</th><th>Order Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/[0.06]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3.5 pr-3">
                      <p className="font-bold text-forest">{o.orderNumber}</p>
                      <p className="text-[11px] text-charcoal-muted">{formatDate(o.createdAt)}</p>
                    </td>
                    <td className="pr-3">
                      <p className="font-semibold text-forest">{o.shippingAddress?.fullName}</p>
                      <p className="text-[11px] text-charcoal-muted">{o.shippingAddress?.city}</p>
                    </td>
                    <td className="pr-3 max-w-[200px]">
                      {o.items?.map((i) => `${i.productName} (${i.variantLabel})×${i.quantity}`).join(', ')}
                    </td>
                    <td className="pr-3 font-bold text-forest">{formatINR(o.totalAmount)}</td>
                    <td className="pr-3">
                      <select
                        value={o.paymentStatus}
                        onChange={(e) => handleOrderStatus(o.id, o.status, e.target.value)}
                        className="rounded-xl border border-forest/15 bg-ivory-soft px-2 py-1 text-[11px] font-semibold text-forest"
                      >
                        <option value="pending">pending</option><option value="paid">paid</option><option value="failed">failed</option><option value="refunded">refunded</option>
                      </select>
                    </td>
                    <td>
                      <select
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                        className="rounded-xl border border-forest/15 bg-ivory-soft px-2.5 py-1.5 text-[11px] font-bold text-forest"
                      >
                        {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="rounded-[2.25rem] bg-white/90 border border-forest/10 p-5 shadow-card overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-charcoal-muted border-b border-forest/10">
              <tr><th className="py-3">Product</th><th>Category</th><th>Variants / Stock</th><th>Status</th><th className="text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-forest/[0.06]">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-3 flex items-center gap-3">
                    <img src={resolveAssetUrl(p.imageUrl)} alt={p.name} className="h-12 w-12 rounded-xl bg-ivory object-cover shrink-0" />
                    <div>
                      <p className="font-semibold text-forest">{p.name}</p>
                      <p className="text-[11px] text-charcoal-muted">{p.badge || 'Standard'}</p>
                    </div>
                  </td>
                  <td className="pr-3">{p.categoryName}</td>
                  <td className="pr-3">
                    <div className="flex flex-wrap gap-1.5">
                      {p.variants?.map((v) => (
                        <span key={v.id} className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] text-forest">
                          {v.label}: {formatINR(v.price)} ({v.stockQty})
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>
                    <span className={`rounded-full px-2.5 py-0.5 font-bold ${p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}>
                      {p.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <button
                      onClick={() => setProductModal({ mode: 'edit', data: p })}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-butter/40 text-forest mr-1"
                      aria-label="Edit product"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-rose-100 text-rose-700"
                      aria-label="Delete product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CUSTOMERS */}
      {tab === 'customers' && (
        <div className="rounded-[2.25rem] bg-white/90 border border-forest/10 p-5 shadow-card overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-left text-charcoal-muted border-b border-forest/10">
              <tr><th className="py-3">Customer</th><th>Email</th><th>Role</th><th>Orders</th><th className="text-right">Lifetime Spend</th></tr>
            </thead>
            <tbody className="divide-y divide-forest/[0.06]">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5 font-semibold text-forest">{c.fullName}</td>
                  <td>{c.email}</td>
                  <td><span className={`rounded-full px-2.5 py-0.5 font-bold capitalize ${c.role === 'admin' ? 'bg-butter text-forest' : 'bg-ivory text-forest'}`}>{c.role}</span></td>
                  <td>{c.orderCount}</td>
                  <td className="text-right font-bold text-forest">{formatINR(c.lifetimeSpend)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COUPONS */}
      {tab === 'coupons' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateCoupon} className="lg:col-span-4 rounded-[2rem] bg-white/90 border border-forest/10 p-6 shadow-card space-y-3 self-start">
            <h2 className="font-display text-2xl text-forest mb-2">Create Coupon</h2>
            <input required placeholder="CODE (e.g. FRESH20)" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} className="input-organic uppercase" />
            <input placeholder="Description" value={newCoupon.description} onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })} className="input-organic" />
            <div className="grid grid-cols-2 gap-2">
              <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="input-organic">
                <option value="percent">Percent %</option><option value="fixed">Fixed ₹</option>
              </select>
              <input required type="number" min="1" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} placeholder="Value" className="input-organic" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="0" value={newCoupon.minOrderAmount} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })} placeholder="Min Order ₹" className="input-organic" />
              <input type="number" min="1" value={newCoupon.usageLimit} onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })} placeholder="Usage limit" className="input-organic" />
            </div>
            <button type="submit" className="btn-primary w-full">Save Coupon</button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {coupons.map((c) => (
              <div key={c.id} className="rounded-3xl bg-white/90 border border-forest/10 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="rounded-full bg-butter/50 px-3 py-1 text-xs font-bold text-forest">{c.code}</span>
                  <p className="text-sm font-semibold text-forest mt-2">
                    {c.discountType === 'percent' ? `${c.discountValue}% off` : `Flat ₹${c.discountValue} off`} (min ₹{c.minOrderAmount})
                  </p>
                  <p className="text-xs text-charcoal-muted">{c.description} · Used {c.usedCount}/{c.usageLimit || '∞'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      await api.patch(`/admin/coupons/${c.id}`, { isActive: !c.isActive });
                      loadTab('coupons');
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    onClick={async () => {
                      await api.delete(`/admin/coupons/${c.id}`);
                      loadTab('coupons');
                    }}
                    className="p-2 text-rose-700 hover:bg-rose-50 rounded-full"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVIEWS */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-3xl bg-white/90 border border-forest/10 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-earth">{r.productName} · {r.rating}★ by {r.authorName}</p>
                <p className="font-display text-lg text-forest">{r.title || 'Customer review'}</p>
                <p className="text-xs text-charcoal-soft mt-1">{r.body}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={async () => {
                    await api.patch(`/admin/reviews/${r.id}`, { isApproved: !r.isApproved });
                    loadTab('reviews');
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${r.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}
                >
                  {r.isApproved ? 'Approved' : 'Hidden'}
                </button>
                <button
                  onClick={async () => {
                    await api.patch(`/admin/reviews/${r.id}`, { isFeatured: !r.isFeatured });
                    loadTab('reviews');
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${r.isFeatured ? 'bg-butter text-forest' : 'bg-ivory text-forest'}`}
                >
                  {r.isFeatured ? 'Featured ★' : 'Feature'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MESSAGES & NEWSLETTER */}
      {tab === 'messages' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-display text-2xl text-forest mb-2">Contact Inquiries</h2>
            {messages.map((m) => (
              <div key={m.id} className="rounded-3xl bg-white/90 border border-forest/10 p-5 shadow-sm">
                <div className="flex justify-between gap-2 mb-1">
                  <p className="font-semibold text-forest">{m.subject}</p>
                  <select
                    value={m.status}
                    onChange={async (e) => {
                      await api.patch(`/admin/messages/${m.id}`, { status: e.target.value });
                      loadTab('messages');
                    }}
                    className="rounded-full bg-ivory px-3 py-1 text-[11px] font-bold text-forest border border-forest/15"
                  >
                    <option value="new">new</option><option value="in_progress">in_progress</option><option value="resolved">resolved</option>
                  </select>
                </div>
                <p className="text-xs text-earth mb-2">{m.name} · {m.email} {m.phone ? `· ${m.phone}` : ''}</p>
                <p className="text-sm text-charcoal-soft">{m.message}</p>
              </div>
            ))}
          </div>
          <div className="lg:col-span-4 rounded-[2rem] bg-white/90 border border-forest/10 p-6 shadow-card self-start">
            <h2 className="font-display text-2xl text-forest mb-4 flex items-center gap-2">
              <Mail className="h-5 w-5 text-earth" /> Newsletter ({subscribers.length})
            </h2>
            <ul className="space-y-2 text-xs text-charcoal-soft">
              {subscribers.map((s) => (
                <li key={s.id} className="flex justify-between py-1.5 border-b border-forest/[0.06]">
                  <span className="font-medium text-forest">{s.email}</span>
                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {productModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-forest-dark/50 backdrop-blur-sm">
          <form onSubmit={handleSaveProduct} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] bg-ivory-soft p-6 sm:p-8 shadow-float border border-forest/15 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-forest">
                {productModal.mode === 'create' ? 'Add New Product' : 'Edit Product'}
              </h2>
              <button type="button" onClick={() => setProductModal(null)} className="h-9 w-9 rounded-full hover:bg-forest/10 flex items-center justify-center text-forest">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <input required placeholder="Product Name" value={productModal.data.name} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, name: e.target.value } })} className="input-organic" />
              <select value={productModal.data.categoryId || ''} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, categoryId: e.target.value } })} className="input-organic">
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input placeholder="Subtitle" value={productModal.data.subtitle} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, subtitle: e.target.value } })} className="input-organic" />
              <input placeholder="Badge (e.g. New Batch)" value={productModal.data.badge} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, badge: e.target.value } })} className="input-organic" />
            </div>

            <textarea required minLength={10} rows={3} placeholder="Description" value={productModal.data.description} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, description: e.target.value } })} className="input-organic resize-none" />

            <div className="flex flex-wrap items-center gap-3">
              <input placeholder="Image URL" value={productModal.data.imageUrl} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, imageUrl: e.target.value } })} className="input-organic flex-1" />
              <label className="btn-outline py-2.5 cursor-pointer text-xs">
                <Upload className="h-4 w-4" /> Upload Image
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
              </label>
            </div>

            <div className="flex flex-wrap gap-5 text-xs font-semibold text-forest">
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={productModal.data.isBestseller} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, isBestseller: e.target.checked } })} className="accent-forest" /> Bestseller</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={productModal.data.isFeatured} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, isFeatured: e.target.checked } })} className="accent-forest" /> Featured</label>
              <label className="inline-flex items-center gap-2"><input type="checkbox" checked={productModal.data.isActive} onChange={(e) => setProductModal({ ...productModal, data: { ...productModal.data, isActive: e.target.checked } })} className="accent-forest" /> Visible in Shop</label>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-forest/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-earth">Size / Price Variants</span>
                <button
                  type="button"
                  onClick={() =>
                    setProductModal({
                      ...productModal,
                      data: {
                        ...productModal.data,
                        variants: [...productModal.data.variants, { label: '', sku: '', price: 0, compareAtPrice: null, stockQty: 20, isDefault: false }],
                      },
                    })
                  }
                  className="text-xs font-bold text-forest hover:underline"
                >
                  + Add Size
                </button>
              </div>
              {productModal.data.variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input required placeholder="Size" value={v.label} onChange={(e) => { const vs = [...productModal.data.variants]; vs[idx] = { ...v, label: e.target.value }; setProductModal({ ...productModal, data: { ...productModal.data, variants: vs } }); }} className="input-organic col-span-3 py-2 text-xs" />
                  <input required placeholder="SKU" value={v.sku} onChange={(e) => { const vs = [...productModal.data.variants]; vs[idx] = { ...v, sku: e.target.value }; setProductModal({ ...productModal, data: { ...productModal.data, variants: vs } }); }} className="input-organic col-span-3 py-2 text-xs" />
                  <input required type="number" min="0" placeholder="Price" value={v.price} onChange={(e) => { const vs = [...productModal.data.variants]; vs[idx] = { ...v, price: e.target.value }; setProductModal({ ...productModal, data: { ...productModal.data, variants: vs } }); }} className="input-organic col-span-3 py-2 text-xs" />
                  <input required type="number" min="0" placeholder="Qty" value={v.stockQty} onChange={(e) => { const vs = [...productModal.data.variants]; vs[idx] = { ...v, stockQty: e.target.value }; setProductModal({ ...productModal, data: { ...productModal.data, variants: vs } }); }} className="input-organic col-span-2 py-2 text-xs" />
                  {productModal.data.variants.length > 1 && (
                    <button type="button" onClick={() => { const vs = productModal.data.variants.filter((_, i) => i !== idx); setProductModal({ ...productModal, data: { ...productModal.data, variants: vs } }); }} className="col-span-1 text-rose-700 flex justify-center">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <button type="button" onClick={() => setProductModal(null)} className="btn-outline">Cancel</button>
              <button type="submit" disabled={savingProduct} className="btn-primary">{savingProduct ? 'Saving...' : 'Save Product'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

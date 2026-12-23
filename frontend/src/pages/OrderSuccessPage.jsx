import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { formatDate, formatINR, PAYMENT_METHOD_LABELS } from '../lib/format';

export function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) {
    return (
      <div className="pt-36 pb-24 px-6 max-w-lg mx-auto text-center">
        <div className="rounded-[2.5rem] bg-white/85 border border-forest/10 p-10 shadow-card">
          <CheckCircle2 className="h-14 w-14 text-emerald-700 mx-auto mb-4" />
          <h1 className="font-display text-3xl text-forest mb-2">Order Received!</h1>
          <p className="text-sm text-charcoal-muted mb-6">Check your account page to view your order history and tracking details.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/account" className="btn-primary">My Orders</Link>
            <Link to="/shop" className="btn-outline">Keep Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 px-5 sm:px-8 max-w-3xl mx-auto">
      <div className="rounded-[3rem] bg-white/90 border border-forest/10 p-7 sm:p-12 shadow-soft text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-5">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-earth mb-2">Fresh Batch Reserved</p>
        <h1 className="font-display text-4xl sm:text-5xl text-forest mb-3">Thank you for your order!</h1>
        <p className="text-sm sm:text-base text-charcoal-soft mb-8">
          Order <strong className="text-forest">{order.orderNumber}</strong> placed on {formatDate(order.createdAt)}. We’re packing your bottles fresh in honeycomb kraft sleeves.
        </p>

        <div className="text-left rounded-3xl bg-ivory-soft border border-forest/10 p-6 mb-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-earth">
            <Package className="h-4 w-4" /> Items Ordered
          </div>
          <div className="divide-y divide-forest/10">
            {order.items?.map((item) => (
              <div key={item.id} className="flex justify-between py-2.5 text-sm">
                <div>
                  <span className="font-semibold text-forest">{item.productName}</span>
                  <span className="text-charcoal-muted"> ({item.variantLabel}) × {item.quantity}</span>
                </div>
                <span className="font-bold text-forest">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-forest/10 space-y-1.5 text-sm">
            <div className="flex justify-between text-charcoal-soft">
              <span>Payment Method</span>
              <span className="font-medium text-forest">{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({order.couponCode})</span>
                <span>−{formatINR(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-charcoal-soft">
              <span>Shipping</span>
              <span className="font-medium text-forest">{order.shippingFee === 0 ? 'Free' : formatINR(order.shippingFee)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-forest pt-2">
              <span>Total Amount</span>
              <span>{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/account" className="btn-primary">
            View My Orders
            <ArrowRight className="h-4 w-4 text-butter" />
          </Link>
          <Link to="/shop" className="btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}

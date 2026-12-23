export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;

export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function discountPercent(price, compareAt) {
  if (!compareAt || Number(compareAt) <= Number(price)) return 0;
  return Math.round(((Number(compareAt) - Number(price)) / Number(compareAt)) * 100);
}

export const ORDER_STATUS_STYLES = {
  pending: 'bg-butter/25 text-earth-dark border-butter/50',
  confirmed: 'bg-forest/10 text-forest border-forest/20',
  processing: 'bg-sky-100 text-sky-800 border-sky-200',
  shipped: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const PAYMENT_METHOD_LABELS = {
  cod: 'Cash on Delivery',
  upi: 'UPI Transfer',
  card_demo: 'Card (Demo Checkout)',
};

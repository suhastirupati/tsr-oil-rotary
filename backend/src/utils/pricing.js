export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 79;
export const GST_RATE = 0.05; // 5% GST on edible oils & traditional food products (prices tax-inclusive display, broken out cleanly)

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function evaluateCoupon(coupon, subtotal) {
  if (!coupon || !coupon.is_active) {
    return { valid: false, reason: 'Coupon code is not active.' };
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, reason: 'This coupon has expired.' };
  }
  if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
    return { valid: false, reason: 'This coupon has reached its usage limit.' };
  }
  const minOrder = Number(coupon.min_order_amount || 0);
  if (subtotal < minOrder) {
    return { valid: false, reason: `Minimum order of ₹${minOrder.toFixed(0)} required for this coupon.` };
  }

  let discount = 0;
  if (coupon.discount_type === 'percent') {
    discount = subtotal * (Number(coupon.discount_value) / 100);
    if (coupon.max_discount_amount !== null) {
      discount = Math.min(discount, Number(coupon.max_discount_amount));
    }
  } else {
    discount = Number(coupon.discount_value);
  }
  discount = round2(Math.min(discount, subtotal));

  return {
    valid: true,
    discount,
    code: coupon.code,
    description: coupon.description,
    discountType: coupon.discount_type,
    discountValue: Number(coupon.discount_value),
    maxDiscountAmount: coupon.max_discount_amount !== null ? Number(coupon.max_discount_amount) : null,
  };
}

export function calculateOrderTotals(items, coupon = null) {
  const subtotal = round2(
    items.reduce((sum, item) => sum + Number(item.unit_price) * Number(item.quantity), 0)
  );

  let discountAmount = 0;
  let couponResult = null;
  if (coupon) {
    couponResult = evaluateCoupon(coupon, subtotal);
    if (couponResult.valid) {
      discountAmount = couponResult.discount;
    }
  }

  const discountedSubtotal = round2(Math.max(0, subtotal - discountAmount));
  const shippingFee = discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  // GST calculated transparently on discounted subtotal
  const taxAmount = round2(discountedSubtotal - discountedSubtotal / (1 + GST_RATE));
  const totalAmount = round2(discountedSubtotal + shippingFee);

  return {
    subtotal,
    discountAmount,
    shippingFee,
    taxAmount,
    totalAmount,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    remainingForFreeShipping: round2(Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal)),
    couponResult,
  };
}

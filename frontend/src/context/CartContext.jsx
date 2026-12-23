import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../lib/format';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GUEST_CART_KEY = 'tsr_guest_cart_v1';
const CartContext = createContext(null);

function readGuestCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const prevAuth = useRef(false);

  const loadServerCart = useCallback(async () => {
    setSyncing(true);
    try {
      const guest = readGuestCart();
      if (guest.length > 0) {
        const { data } = await api.post('/cart/sync', {
          items: guest.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        });
        writeGuestCart([]);
        setItems(data.items || []);
      } else {
        const { data } = await api.get('/cart');
        setItems(data.items || []);
      }
    } catch {
      // Fallback safely if network hiccups
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated) {
      loadServerCart();
    } else if (prevAuth.current) {
      setItems([]);
      setCoupon(null);
    } else {
      setItems(readGuestCart());
    }
    prevAuth.current = isAuthenticated;
  }, [isAuthenticated, authLoading, loadServerCart]);

  const addItem = useCallback(
    async (product, variant, quantity = 1, { openDrawer = true } = {}) => {
      if (!product || !variant) return;
      if (variant.stockQty < 1) {
        toast.error('This size is currently out of stock.');
        return;
      }

      if (isAuthenticated) {
        try {
          const { data } = await api.post('/cart/items', {
            productId: product.id,
            variantId: variant.id,
            quantity,
          });
          setItems(data.items || []);
          toast.success(`Added ${product.name} (${variant.label}) to bag`);
          if (openDrawer) setIsOpen(true);
        } catch (err) {
          toast.error(err.message);
        }
        return;
      }

      setItems((prev) => {
        const idx = prev.findIndex((i) => i.variantId === variant.id);
        let next;
        if (idx >= 0) {
          const nextQty = Math.min(variant.stockQty, 50, prev[idx].quantity + quantity);
          next = prev.map((it, i) =>
            i === idx ? { ...it, quantity: nextQty, lineTotal: Number((it.unitPrice * nextQty).toFixed(2)) } : it
          );
        } else {
          const qty = Math.min(variant.stockQty, quantity);
          next = [
            ...prev,
            {
              id: `guest-${variant.id}`,
              productId: product.id,
              variantId: variant.id,
              productName: product.name,
              slug: product.slug,
              imageUrl: product.imageUrl,
              variantLabel: variant.label,
              sku: variant.sku,
              unitPrice: Number(variant.price),
              compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : null,
              stockQty: variant.stockQty,
              quantity: qty,
              lineTotal: Number((Number(variant.price) * qty).toFixed(2)),
            },
          ];
        }
        writeGuestCart(next);
        return next;
      });
      toast.success(`Added ${product.name} (${variant.label}) to bag`);
      if (openDrawer) setIsOpen(true);
    },
    [isAuthenticated, toast]
  );

  const updateQuantity = useCallback(
    async (item, quantity) => {
      if (quantity < 1) return removeItem(item);
      if (isAuthenticated) {
        try {
          const { data } = await api.patch(`/cart/items/${item.id}`, { quantity });
          setItems(data.items || []);
        } catch (err) {
          toast.error(err.message);
        }
        return;
      }
      setItems((prev) => {
        const next = prev.map((it) => {
          if (it.variantId !== item.variantId) return it;
          const clamped = Math.min(it.stockQty || 50, Math.max(1, quantity));
          return { ...it, quantity: clamped, lineTotal: Number((it.unitPrice * clamped).toFixed(2)) };
        });
        writeGuestCart(next);
        return next;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isAuthenticated, toast]
  );

  const removeItem = useCallback(
    async (item) => {
      if (isAuthenticated) {
        try {
          const { data } = await api.delete(`/cart/items/${item.id}`);
          setItems(data.items || []);
        } catch (err) {
          toast.error(err.message);
        }
        return;
      }
      setItems((prev) => {
        const next = prev.filter((it) => it.variantId !== item.variantId);
        writeGuestCart(next);
        return next;
      });
    },
    [isAuthenticated, toast]
  );

  const clearCart = useCallback(async () => {
    setItems([]);
    setCoupon(null);
    writeGuestCart([]);
    if (isAuthenticated) {
      try {
        await api.delete('/cart');
      } catch {
        // Server already clears cart on order creation
      }
    }
  }, [isAuthenticated]);

  const subtotal = useMemo(
    () => Number(items.reduce((sum, i) => sum + Number(i.unitPrice) * Number(i.quantity), 0).toFixed(2)),
    [items]
  );

  const applyCoupon = useCallback(
    async (code) => {
      const { data } = await api.post('/coupons/validate', { code, subtotal });
      setCoupon(data.coupon);
      toast.success(`Coupon ${data.coupon.code} applied!`);
      return data.coupon;
    },
    [subtotal, toast]
  );

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    if (coupon.discountType === 'percent') {
      let disc = (subtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscountAmount) disc = Math.min(disc, Number(coupon.maxDiscountAmount));
      return Math.min(subtotal, Number(disc.toFixed(2)));
    }
    return Math.min(subtotal, Number(coupon.discountValue));
  }, [coupon, subtotal]);

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee = discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = Number((discountedSubtotal + shippingFee).toFixed(2));
  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        discountAmount,
        shippingFee,
        totalAmount,
        remainingForFreeShipping,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        coupon,
        setCoupon,
        applyCoupon,
        removeCoupon: () => setCoupon(null),
        isOpen,
        setIsOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        syncing,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

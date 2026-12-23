import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GUEST_WISH_KEY = 'tsr_guest_wishlist_v1';
const WishlistContext = createContext(null);

function readGuestIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_WISH_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const [productIds, setProductIds] = useState([]);
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setProductIds(readGuestIds());
      setItems([]);
      return;
    }
    (async () => {
      try {
        const guestIds = readGuestIds();
        if (guestIds.length > 0) {
          const { data } = await api.post('/wishlist/sync', { productIds: guestIds });
          localStorage.setItem(GUEST_WISH_KEY, '[]');
          setProductIds(data.productIds || []);
          setItems(data.items || []);
        } else {
          const { data } = await api.get('/wishlist');
          setProductIds(data.productIds || []);
          setItems(data.items || []);
        }
      } catch {
        // Ignore silent sync error
      }
    })();
  }, [isAuthenticated, authLoading]);

  const toggle = useCallback(
    async (productId, productName) => {
      if (isAuthenticated) {
        try {
          const { data } = await api.post('/wishlist/toggle', { productId });
          setProductIds(data.productIds || []);
          setItems(data.items || []);
          toast.info(data.saved ? `Saved ${productName || 'item'} to wishlist` : `Removed from wishlist`);
        } catch (err) {
          toast.error(err.message);
        }
        return;
      }
      setProductIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        localStorage.setItem(GUEST_WISH_KEY, JSON.stringify(next));
        toast.info(exists ? 'Removed from wishlist' : `Saved ${productName || 'item'} to wishlist`);
        return next;
      });
    },
    [isAuthenticated, toast]
  );

  const isSaved = useCallback((productId) => productIds.includes(productId), [productIds]);

  return (
    <WishlistContext.Provider value={{ productIds, items, count: productIds.length, isSaved, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { fetchServerCart, saveServerCart } from '../services/cartService';
import { KEYS, readJson, removeKey, writeJson } from '../services/storage';

const CartContext = createContext(null);
const MAX_QTY = 99;

// Adds the lines of `extra` to `base`, keeping the largest quantity for each product (like the website).
const mergeLines = (base, extra) => {
  const map = new Map(base.map((l) => [l.id, { ...l }]));
  for (const l of extra) {
    const have = map.get(l.id);
    if (have) have.quantity = Math.min(MAX_QTY, Math.max(have.quantity, l.quantity));
    else map.set(l.id, { ...l });
  }
  return [...map.values()];
};

/**
 * Guests: the cart lives on the phone (AsyncStorage).
 * Logged-in customers: the cart is saved on the account (PUT /api/cart), so it follows them to any device.
 * When a guest logs in, their cart is merged into the account cart.
 */
export function CartProvider({ children }) {
  const { user, status: authStatus } = useAuth();
  const userId = user?.id ?? null;
  const [items, setItems] = useState([]);
  const [syncedFor, setSyncedFor] = useState(undefined); // which account the items belong to
  const [syncError, setSyncError] = useState('');
  const saveTimer = useRef(null);

  // Load the right cart whenever the account changes.
  useEffect(() => {
    if (authStatus !== 'ready') return undefined;
    let cancelled = false;
    (async () => {
      if (userId) {
        try {
          const server = await fetchServerCart();
          const guestLines = await readJson(KEYS.guestCart, []);
          const merged = mergeLines(server, guestLines);
          await removeKey(KEYS.guestCart);
          if (cancelled) return;
          setItems(merged);
          setSyncError('');
          setSyncedFor(userId);
        } catch (err) {
          if (cancelled) return;
          // Do not save anything until the account cart has been read, so it is never overwritten.
          setItems([]);
          setSyncError(`Could not load your saved cart: ${err.message}`);
          setSyncedFor(undefined);
        }
      } else {
        const saved = await readJson(KEYS.guestCart, []);
        if (cancelled) return;
        setItems(saved);
        setSyncError('');
        setSyncedFor(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, authStatus]);

  // Save every change (debounced for accounts).
  useEffect(() => {
    if (syncedFor !== userId) return undefined;
    if (userId) {
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        saveServerCart(items).catch((err) => console.warn('Could not save your cart:', err.message));
      }, 500);
      return () => clearTimeout(saveTimer.current);
    }
    writeJson(KEYS.guestCart, items);
    return undefined;
  }, [items, syncedFor, userId]);

  const addToCart = useCallback((product, quantity = 1) => {
    setItems((prev) => {
      const found = prev.find((l) => l.id === product.id);
      if (found) {
        return prev.map((l) => (l.id === product.id ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          quantity: Math.min(MAX_QTY, quantity),
        },
      ];
    });
  }, []);

  // quantity below 1 removes the line (same as the website's "decrease" on 1)
  const setQuantity = useCallback((id, quantity) => {
    setItems((prev) =>
      quantity < 1
        ? prev.filter((l) => l.id !== id)
        : prev.map((l) => (l.id === id ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l))
    );
  }, []);

  const removeFromCart = useCallback((id) => setItems((prev) => prev.filter((l) => l.id !== id)), []);
  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, l) => n + l.quantity, 0),
      subtotal: items.reduce((n, l) => n + l.price * l.quantity, 0),
      syncError,
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
    }),
    [items, syncError, addToCart, setQuantity, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}

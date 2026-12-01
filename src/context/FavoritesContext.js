import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { fetchServerFavorites, saveServerFavorites } from '../services/favoritesService';
import { KEYS, readJson, removeKey, writeJson } from '../services/storage';

const FavoritesContext = createContext(null);

// Same logic as the cart: guests keep favourites on the phone, customers keep them on their account.
export function FavoritesProvider({ children }) {
  const { user, status: authStatus } = useAuth();
  const userId = user?.id ?? null;
  const [ids, setIds] = useState([]);
  const [syncedFor, setSyncedFor] = useState(undefined);

  useEffect(() => {
    if (authStatus !== 'ready') return undefined;
    let cancelled = false;
    (async () => {
      if (userId) {
        try {
          const server = await fetchServerFavorites();
          const local = await readJson(KEYS.guestFavorites, []);
          const merged = [...new Set([...server, ...local])];
          await removeKey(KEYS.guestFavorites);
          if (cancelled) return;
          setIds(merged);
          setSyncedFor(userId);
        } catch {
          if (cancelled) return;
          setIds([]);
          setSyncedFor(undefined);
        }
      } else {
        const saved = await readJson(KEYS.guestFavorites, []);
        if (cancelled) return;
        setIds(saved);
        setSyncedFor(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, authStatus]);

  useEffect(() => {
    if (syncedFor !== userId) return undefined;
    if (userId) {
      const timer = setTimeout(() => {
        saveServerFavorites(ids).catch((err) => console.warn('Could not save favourites:', err.message));
      }, 500);
      return () => clearTimeout(timer);
    }
    writeJson(KEYS.guestFavorites, ids);
    return undefined;
  }, [ids, syncedFor, userId]);

  const toggleFavorite = useCallback(
    (id) => setIds((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id])),
    []
  );

  const value = useMemo(
    () => ({ favoriteIds: ids, isFavorite: (id) => ids.includes(id), toggleFavorite }),
    [ids, toggleFavorite]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>');
  return ctx;
}

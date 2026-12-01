import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from '../services/productService';

// The product list from GET /api/products, shared by the shop, favourites and owner screens.
const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setError('');
    try {
      setProducts(await fetchProducts());
      setStatus('ready');
      return true;
    } catch (err) {
      setError(err.message);
      setStatus('error');
      return false;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      products,
      status,
      error,
      refresh,
      getProduct: (id) => products.find((p) => p.id === id) ?? null,
    }),
    [products, status, error, refresh]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside <CatalogProvider>');
  return ctx;
}

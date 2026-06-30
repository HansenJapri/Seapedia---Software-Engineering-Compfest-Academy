import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

/**
 * Status keranjang ringan untuk badge navbar & sinkronisasi lintas halaman.
 * Hanya aktif saat PERAN AKTIF = Pembeli (keranjang adalah fitur pembeli).
 */
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { activeRole, isAuthenticated } = useAuth();
  const isBuyer = isAuthenticated && activeRole === 'Pembeli';

  const [cart, setCart] = useState(null);
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!isBuyer) {
      setCart(null);
      setCount(0);
      return;
    }
    try {
      const res = await api.get('/buyer/cart');
      setCart(res.data);
      setCount(res.data.itemCount || 0);
    } catch {
      setCart(null);
      setCount(0);
    }
  }, [isBuyer]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ cart, count, isBuyer, refresh }), [cart, count, isBuyer, refresh]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart harus dipakai di dalam <CartProvider>.');
  return ctx;
}

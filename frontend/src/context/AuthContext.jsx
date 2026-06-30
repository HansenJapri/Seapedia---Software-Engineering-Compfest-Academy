import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

/**
 * Sumber kebenaran sesi di frontend.
 *
 * Catatan arsitektur: peran aktif TIDAK pernah diputuskan di klien — ia hidup di sesi
 * server. Context ini hanya mencerminkan apa yang dilaporkan backend (`/auth/me`,
 * `/auth/login`, dst.) dan menyediakan aksi yang memanggil endpoint resmi.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [activeRole, setActiveRole] = useState(null);
  const [needsRoleSelection, setNeedsRoleSelection] = useState(false);
  const [loading, setLoading] = useState(true); // true selama pengecekan sesi awal

  const applyAuthData = useCallback((data) => {
    setUser(data?.user ?? null);
    setActiveRole(data?.activeRole ?? null);
    setNeedsRoleSelection(Boolean(data?.needsRoleSelection));
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    setActiveRole(null);
    setNeedsRoleSelection(false);
  }, []);

  /** Sinkronkan status sesi dari server (dipanggil saat mount & setelah perubahan). */
  const refresh = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      applyAuthData(res.data);
    } catch {
      clearAuth(); // 401 = belum login; itu kondisi normal untuk tamu
    } finally {
      setLoading(false);
    }
  }, [applyAuthData, clearAuth]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(
    async (username, password) => {
      const res = await api.post('/auth/login', { username, password });
      applyAuthData(res.data);
      return res.data;
    },
    [applyAuthData],
  );

  const register = useCallback(
    async (payload) => {
      const res = await api.post('/auth/register', payload);
      applyAuthData(res.data); // registrasi sukses sekaligus membuat sesi login
      return res.data;
    },
    [applyAuthData],
  );

  const selectRole = useCallback(async (role) => {
    const res = await api.post('/auth/select-role', { role });
    setActiveRole(res.data.activeRole);
    setNeedsRoleSelection(false);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const value = useMemo(
    () => ({
      user,
      activeRole,
      needsRoleSelection,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: Boolean(user?.isAdmin),
      ownedRoles: user?.roles ?? [],
      login,
      register,
      selectRole,
      logout,
      refresh,
    }),
    [user, activeRole, needsRoleSelection, loading, login, register, selectRole, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>.');
  return ctx;
}

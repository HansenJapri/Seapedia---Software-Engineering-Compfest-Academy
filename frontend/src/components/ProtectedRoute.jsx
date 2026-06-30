import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from './ui/Spinner.jsx';

/**
 * Penjaga rute privat berbasis PERAN AKTIF (bukan daftar peran).
 *
 * Aturan:
 *  - Belum login            -> arahkan ke /masuk (simpan lokasi asal).
 *  - Perlu pilih peran       -> arahkan ke /dashboard (modal wajib akan muncul di sana).
 *  - `admin` & bukan admin   -> tolak (arahkan ke /dashboard dengan flag ditolak).
 *  - `allow` & peran aktif ≠ -> tolak (arahkan ke /dashboard dengan flag ditolak).
 *
 * Catatan: ini hanya UX. Penegakan sebenarnya ada di backend (peran aktif di sesi server).
 */
export default function ProtectedRoute({ children, allow, admin = false }) {
  const { isAuthenticated, isAdmin, activeRole, needsRoleSelection, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner fullPage label="Memeriksa sesi…" />;

  if (!isAuthenticated) {
    return <Navigate to="/masuk" replace state={{ from: location }} />;
  }

  if (needsRoleSelection) {
    return <Navigate to="/dashboard" replace />;
  }

  if (admin && !isAdmin) {
    return <Navigate to="/dashboard" replace state={{ denied: 'admin' }} />;
  }

  if (allow && activeRole !== allow) {
    return <Navigate to="/dashboard" replace state={{ denied: allow }} />;
  }

  return children;
}

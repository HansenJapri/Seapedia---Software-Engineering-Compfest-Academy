import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_META } from '../lib/roles.js';
import Modal from './ui/Modal.jsx';
import Button from './ui/Button.jsx';
import Alert from './ui/Alert.jsx';
import { Store, Cart, Truck, Check } from './ui/Icons.jsx';

const ICONS = { Pembeli: Cart, Penjual: Store, Pengemudi: Truck };

/**
 * Modal WAJIB pemilihan peran aktif. Muncul global setelah login bila pengguna
 * memiliki >1 peran non-admin dan belum memilih (`needsRoleSelection`).
 * Tidak bisa ditutup tanpa memilih peran (atau keluar).
 */
export default function RoleSelectionModal() {
  const { isAuthenticated, needsRoleSelection, ownedRoles, selectRole, logout } = useAuth();
  const [submitting, setSubmitting] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const open = isAuthenticated && needsRoleSelection;
  if (!open) return null;

  async function choose(role) {
    setError('');
    setSubmitting(role);
    try {
      await selectRole(role);
      navigate(ROLE_META[role]?.path || '/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal menetapkan peran aktif.');
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <Modal
      open
      dismissable={false}
      title="Pilih peran aktif"
      description="Akun Anda memiliki beberapa peran. Pilih kapasitas yang ingin Anda pakai untuk sesi ini — otorisasi mengikuti peran aktif."
      className="max-w-lg"
    >
      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}
      <div className="space-y-3">
        {ownedRoles.map((role) => {
          const Icon = ICONS[role] || Cart;
          return (
            <button
              key={role}
              type="button"
              disabled={submitting !== null}
              onClick={() => choose(role)}
              className="group flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-brand-400 hover:bg-brand-50 disabled:opacity-60"
            >
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                <Icon className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900">{role}</span>
                <span className="block text-sm text-slate-500">{ROLE_META[role]?.tagline}</span>
              </span>
              <span className="text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">
                {submitting === role ? '…' : <Check className="h-5 w-5" />}
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-400">Peran aktif bisa diganti kapan saja dari menu profil.</p>
        <Button variant="ghost" size="sm" onClick={logout} disabled={submitting !== null}>
          Keluar
        </Button>
      </div>
    </Modal>
  );
}

import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_META } from '../lib/roles.js';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import { Store, Cart, Truck, Shield } from '../components/ui/Icons.jsx';
import { formatRupiah } from '../lib/format.js';

const ROLE_ICON = { Pembeli: Cart, Penjual: Store, Pengemudi: Truck, Admin: Shield };

export default function DashboardHome() {
  const { activeRole, isAdmin, needsRoleSelection } = useAuth();
  const location = useLocation();
  const denied = location.state?.denied;

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/users/dashboard-summary')
      .then((res) => active && setSummary(res.data))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage label="Memuat dashboard…" />;
  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Alert tone="error">{error}</Alert>
      </div>
    );
  }

  const currentRole = isAdmin ? 'Admin' : activeRole;
  const fin = summary?.financialSummary || {};

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Halo, {summary?.user?.fullName?.split(' ')[0] || summary?.user?.username} 👋
          </h1>
          <p className="mt-1 text-slate-500">Ringkasan akun & pintu masuk dashboard peka peran.</p>
        </div>
        {currentRole ? (
          <Badge tone={ROLE_META[currentRole]?.tone || 'brand'} className="text-sm">
            Peran aktif: {currentRole}
          </Badge>
        ) : (
          <Badge tone="amber" className="text-sm">
            Belum memilih peran aktif
          </Badge>
        )}
      </div>

      {denied && (
        <Alert tone="warning" className="mt-5">
          Akses ditolak. Dashboard yang Anda tuju memerlukan peran aktif{' '}
          <strong>{denied === 'admin' ? 'Admin' : denied}</strong>. Ganti peran aktif dari menu
          profil bila Anda memilikinya.
        </Alert>
      )}

      {needsRoleSelection && (
        <Alert tone="info" className="mt-5">
          Akun Anda memiliki beberapa peran. Pilih peran aktif terlebih dahulu untuk membuka
          dashboard.
        </Alert>
      )}

      {/* Peran yang dimiliki */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Peran yang dimiliki</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {isAdmin && <Badge tone="rose">Admin</Badge>}
          {(summary?.ownedRoles || []).map((r) => (
            <Badge key={r} tone={ROLE_META[r]?.tone || 'slate'}>
              {r}
              {r === activeRole && <span className="ml-1 text-[10px]">• aktif</span>}
            </Badge>
          ))}
          {!isAdmin && (summary?.ownedRoles || []).length === 0 && (
            <span className="text-sm text-slate-400">Tidak ada peran non-admin.</span>
          )}
        </div>
      </section>

      {/* Ringkasan finansial (placeholder L1) */}
      <section className="mt-8">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Ringkasan finansial
          </h2>
          <Badge tone="slate">placeholder</Badge>
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <FinancialCard label="Saldo dompet" value={fin.walletBalance} icon={Cart} note="Pembeli — aktif di Level 3" />
          <FinancialCard label="Pendapatan penjual" value={fin.sellerEarnings} icon={Store} note="Penjual — aktif di Level 4" />
          <FinancialCard label="Penghasilan pengemudi" value={fin.driverEarnings} icon={Truck} note="Pengemudi — aktif di Level 5" />
        </div>
        {fin.note && <p className="mt-2 text-xs text-slate-400">{fin.note}</p>}
      </section>

      {/* Pintu masuk dashboard */}
      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Dashboard Anda</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {(summary?.availableDashboards || []).map((d) => {
            const Icon = ROLE_ICON[d.role] || Cart;
            const isCurrent = d.role === currentRole;
            return (
              <Link key={d.role} to={d.path}>
                <Card hover className="flex items-center gap-4 p-5">
                  <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-slate-900">Dashboard {d.role}</p>
                      {isCurrent && <Badge tone="green">aktif</Badge>}
                    </div>
                    <p className="truncate text-sm text-slate-500">{ROLE_META[d.role]?.tagline}</p>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function FinancialCard({ label, value, icon: Icon, note }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{label}</span>
        <Icon className="h-5 w-5 text-slate-300" />
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-900">{formatRupiah(value ?? 0)}</p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </Card>
  );
}

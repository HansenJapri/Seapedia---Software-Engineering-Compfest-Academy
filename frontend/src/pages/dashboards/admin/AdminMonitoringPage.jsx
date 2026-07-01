import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api.js';
import Card from '../../../components/ui/Card.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Button from '../../../components/ui/Button.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import OrderStatusBadge from '../../../components/orders/OrderStatusBadge.jsx';
import { formatRupiah, formatDateTime } from '../../../lib/format.js';

export default function AdminMonitoringPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/admin/monitoring');
      setData(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function sim(path) {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const res = await api.post(`/admin/simulate/${path}`);
      setNotice(res.message);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner fullPage label="Memuat pemantauan…" />;

  const c = data.counts;
  const countCards = [
    { label: 'Pengguna', value: c.users },
    { label: 'Toko', value: c.stores },
    { label: 'Produk', value: c.products },
    { label: 'Pesanan', value: c.orders },
    { label: 'Voucher', value: c.vouchers },
    { label: 'Promo', value: c.promos },
    { label: 'Pengiriman aktif', value: c.activeDeliveries },
    { label: 'Pesanan terlambat', value: c.lateOrders, danger: c.lateOrders > 0 },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <Link to="/dashboard/admin" className="hover:text-brand-600">Admin</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Pemantauan</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Pemantauan pasar</h1>

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}
      {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}

      {/* Counts */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {countCards.map((k) => (
          <Card key={k.label} className="p-5">
            <p className="text-sm text-slate-500">{k.label}</p>
            <p className={'mt-1 text-3xl font-extrabold ' + (k.danger ? 'text-rose-600' : 'text-slate-900')}>
              {k.value}
            </p>
          </Card>
        ))}
      </div>

      {/* Simulasi waktu */}
      <Card className="mt-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Simulasi waktu & refund otomatis</h2>
            <p className="text-sm text-slate-500">
              Waktu virtual: <strong>+{data.sim.offsetDays} hari</strong> ({formatDateTime(data.sim.virtualNow)}) · SLA:{' '}
              {Object.entries(data.sim.slaDays).map(([k, v]) => `${k} ${v}h`).join(' · ')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => sim('advance-day')} loading={busy} disabled={busy}>
              Maju 1 hari
            </Button>
            <Button size="sm" variant="outline" onClick={() => sim('run-overdue')} disabled={busy}>
              Proses terlambat
            </Button>
            <Button size="sm" variant="ghost" onClick={() => sim('reset')} disabled={busy}>
              Reset
            </Button>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Memajukan waktu melewati SLA akan otomatis mengembalikan dana pesanan terlambat ke dompet
          pembeli (status → Dikembalikan, stok dipulihkan).
        </p>
      </Card>

      {/* Pesanan terlambat */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">Pesanan terlambat ({data.lateOrders.length})</h2>
        {data.lateOrders.length === 0 ? (
          <Card className="mt-3 p-6 text-center text-sm text-slate-500">
            Tidak ada pesanan yang melewati SLA saat ini.
          </Card>
        ) : (
          <div className="mt-3 grid gap-3">
            {data.lateOrders.map((o) => (
              <Card key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-rose-200 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">Pesanan #{o.id}</span>
                    <OrderStatusBadge status={o.status} />
                    <Badge tone="rose">{o.shippingMethod}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {o.buyer?.fullName} · {o.store?.name} · {formatDateTime(o.createdAt)}
                  </p>
                </div>
                <span className="font-bold text-slate-800">{formatRupiah(o.total)}</span>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Status pesanan + toko */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-900">Pesanan per status</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {Object.entries(data.ordersByStatus).map(([status, n]) => (
              <li key={status} className="flex items-center justify-between">
                <OrderStatusBadge status={status} />
                <span className="font-semibold text-slate-800">{n}</span>
              </li>
            ))}
            {Object.keys(data.ordersByStatus).length === 0 && (
              <li className="text-slate-400">Belum ada pesanan.</li>
            )}
          </ul>
        </Card>
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-900">Toko</h2>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {data.stores.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2">
                <span className="text-slate-800">{s.name} <span className="text-xs text-slate-400">@{s.owner}</span></span>
                <span className="text-slate-500">{s.productCount} produk</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

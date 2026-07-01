import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import OrderStatusBadge from '../../components/orders/OrderStatusBadge.jsx';
import { Truck } from '../../components/ui/Icons.jsx';
import { formatRupiah } from '../../lib/format.js';

export default function DriverDashboard() {
  const [report, setReport] = useState(null);
  const [active, setActive] = useState([]);
  const [available, setAvailable] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/driver/report'), api.get('/driver/active'), api.get('/driver/jobs')])
      .then(([r, a, j]) => {
        setReport(r.data);
        setActive(a.data);
        setAvailable(j.data.length);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage label="Memuat dashboard…" />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="mb-5 text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Pengemudi</span>
      </nav>

      <div className="flex items-start gap-4">
        <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-brand-600 text-white">
          <Truck className="h-7 w-7" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dashboard Pengemudi</h1>
            <Badge tone="amber">peran aktif: Pengemudi</Badge>
          </div>
          <p className="mt-1.5 text-slate-500">Ambil pekerjaan pengiriman dan kumpulkan penghasilan.</p>
        </div>
      </div>

      {/* Statistik */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card className="bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white">
          <p className="text-sm text-brand-100">Total penghasilan</p>
          <p className="mt-1 text-3xl font-extrabold">{formatRupiah(report?.totalEarning ?? 0)}</p>
          <p className="mt-1 text-xs text-brand-100">{report?.completed ?? 0} pengiriman selesai · 80% ongkir</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-slate-500">Pekerjaan aktif</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{report?.active ?? 0}</p>
          <p className="mt-1 text-xs text-slate-400">sedang dikirim</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-slate-500">Tersedia</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{available}</p>
          <Link to="/dashboard/pengemudi/cari" className="mt-1 inline-block text-xs font-semibold text-brand-700 hover:underline">
            Cari pekerjaan →
          </Link>
        </Card>
      </div>

      <div className="mt-4 flex gap-3">
        <Button to="/dashboard/pengemudi/cari">Cari pekerjaan</Button>
        <Button to="/dashboard/pengemudi/riwayat" variant="outline">Riwayat</Button>
      </div>

      {/* Pekerjaan aktif */}
      <section className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">Pekerjaan aktif</h2>
        {active.length === 0 ? (
          <Card className="mt-4 p-8 text-center text-sm text-slate-500">
            Tidak ada pekerjaan aktif.{' '}
            <Link to="/dashboard/pengemudi/cari" className="font-semibold text-brand-700 hover:underline">
              Ambil satu
            </Link>
            .
          </Card>
        ) : (
          <div className="mt-4 grid gap-4">
            {active.map((o) => (
              <Card key={o.id} hover className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">Pesanan #{o.id}</span>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <span className="text-sm font-bold text-emerald-600">+{formatRupiah(o.estimatedEarning)}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{o.store?.name} → {o.shippingAddress}</p>
                <Link to={`/dashboard/pengemudi/pekerjaan/${o.id}`} className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
                  Buka & selesaikan →
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

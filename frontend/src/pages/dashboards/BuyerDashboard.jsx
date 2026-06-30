import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import OrderCard from '../../components/orders/OrderCard.jsx';
import { Cart, Box, Store } from '../../components/ui/Icons.jsx';
import { formatRupiah } from '../../lib/format.js';

const LINKS = [
  { to: '/dashboard/pembeli/dompet', title: 'Dompet', desc: 'Saldo, top-up, & riwayat transaksi', icon: Cart },
  { to: '/dashboard/pembeli/alamat', title: 'Alamat', desc: 'Kelola alamat pengiriman', icon: Store },
  { to: '/keranjang', title: 'Keranjang', desc: 'Lanjutkan belanja Anda', icon: Cart },
  { to: '/dashboard/pembeli/pesanan', title: 'Pesanan', desc: 'Riwayat & status pesanan', icon: Box },
];

export default function BuyerDashboard() {
  const [wallet, setWallet] = useState(null);
  const [orders, setOrders] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/buyer/wallet'), api.get('/buyer/orders'), api.get('/buyer/report')])
      .then(([w, o, r]) => {
        setWallet(w.data);
        setOrders(o.data);
        setReport(r.data);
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
        <span className="text-slate-700">Pembeli</span>
      </nav>

      <div className="flex items-start gap-4">
        <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-brand-600 text-white">
          <Cart className="h-7 w-7" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dashboard Pembeli</h1>
            <Badge tone="brand">peran aktif: Pembeli</Badge>
          </div>
          <p className="mt-1.5 text-slate-500">Dompet, alamat, keranjang, dan pesanan Anda.</p>
        </div>
      </div>

      {/* Saldo + laporan pengeluaran */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white">
          <div>
            <p className="text-sm text-brand-100">Saldo dompet</p>
            <p className="mt-1 text-3xl font-extrabold">{formatRupiah(wallet?.balance ?? 0)}</p>
          </div>
          <Button to="/dashboard/pembeli/dompet" variant="secondary">
            Top-up
          </Button>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-slate-500">Total pengeluaran</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{formatRupiah(report?.totalSpent ?? 0)}</p>
          <p className="mt-1 text-xs text-slate-400">
            {report?.orderCount ?? 0} pesanan · hemat {formatRupiah(report?.totalDiscount ?? 0)} dari diskon
          </p>
        </Card>
      </div>

      {/* Pintasan */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LINKS.map(({ to, title, desc, icon: Icon }) => (
          <Link key={to} to={to}>
            <Card hover className="h-full p-5">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 font-semibold text-slate-900">{title}</p>
              <p className="text-sm text-slate-500">{desc}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Pesanan terbaru */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Pesanan terbaru</h2>
          {orders.length > 0 && (
            <Link to="/dashboard/pembeli/pesanan" className="text-sm text-brand-700 hover:underline">
              Lihat semua
            </Link>
          )}
        </div>
        {orders.length === 0 ? (
          <Card className="mt-4 p-8 text-center text-sm text-slate-500">
            Belum ada pesanan.{' '}
            <Link to="/produk" className="font-semibold text-brand-700 hover:underline">
              Mulai belanja
            </Link>
            .
          </Card>
        ) : (
          <div className="mt-4 grid gap-4">
            {orders.slice(0, 3).map((o) => (
              <OrderCard key={o.id} order={o} to={`/dashboard/pembeli/pesanan/${o.id}`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api.js';
import Card from '../../../components/ui/Card.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import { formatRupiah } from '../../../lib/format.js';

export default function DriverHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/driver/history')
      .then((res) => setHistory(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage label="Memuat riwayat…" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <Link to="/dashboard/pengemudi" className="hover:text-brand-600">Pengemudi</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Riwayat</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Riwayat pengiriman</h1>

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      {history.length === 0 ? (
        <Card className="mt-6 p-8 text-center text-sm text-slate-500">Belum ada pengiriman selesai.</Card>
      ) : (
        <div className="mt-6 grid gap-4">
          {history.map((o) => (
            <Card key={o.id} className="p-5">
              <div className="flex items-center justify-between">
                <Link to={`/dashboard/pengemudi/pekerjaan/${o.id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                  Pesanan #{o.id}
                </Link>
                <span className="font-bold text-emerald-600">+{formatRupiah(o.driverEarning)}</span>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {o.store?.name} → {o.shippingAddress}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

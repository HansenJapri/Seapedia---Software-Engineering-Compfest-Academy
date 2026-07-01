import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api.js';
import Card from '../../../components/ui/Card.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Button from '../../../components/ui/Button.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import { Truck, Store } from '../../../components/ui/Icons.jsx';
import { formatRupiah } from '../../../lib/format.js';

export default function DriverJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/driver/jobs')
      .then((res) => setJobs(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage label="Mencari pekerjaan…" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <Link to="/dashboard/pengemudi" className="hover:text-brand-600">Pengemudi</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Cari pekerjaan</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Pekerjaan tersedia</h1>
      <p className="mt-1 text-sm text-slate-500">
        Hanya pesanan berstatus <strong>Menunggu Pengirim</strong> yang ditampilkan.
      </p>

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      {jobs.length === 0 ? (
        <Card className="mt-6 p-8 text-center text-sm text-slate-500">
          Belum ada pekerjaan tersedia saat ini.
        </Card>
      ) : (
        <div className="mt-6 grid gap-4">
          {jobs.map((j) => (
            <Card key={j.id} hover className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">Pesanan #{j.id}</span>
                  <Badge tone="brand">{j.shippingMethod}</Badge>
                </div>
                <span className="text-sm font-bold text-emerald-600">+{formatRupiah(j.estimatedEarning)}</span>
              </div>
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                <p className="flex items-center gap-1.5">
                  <Store className="h-4 w-4 text-brand-500" /> Ambil: <span className="font-medium text-slate-800">{j.store?.name}</span>
                </p>
                <p className="flex items-start gap-1.5">
                  <Truck className="h-4 w-4 flex-none text-brand-500" /> Antar: <span className="font-medium text-slate-800">{j.shippingAddress}</span>
                </p>
              </div>
              <div className="mt-4">
                <Button to={`/dashboard/pengemudi/pekerjaan/${j.id}`} size="sm">
                  Lihat & ambil
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

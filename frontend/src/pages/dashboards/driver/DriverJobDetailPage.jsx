import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../../../lib/api.js';
import Button from '../../../components/ui/Button.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import OrderDetailView from '../../../components/orders/OrderDetailView.jsx';

export default function DriverJobDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/driver/jobs/${id}`);
      setOrder(res.data);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) setNotFound(true);
      else setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(path, okSetsBusy = true) {
    if (okSetsBusy) setBusy(true);
    setError('');
    try {
      const res = await api.post(`/driver/jobs/${id}/${path}`);
      setOrder(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner fullPage label="Memuat pekerjaan…" />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Pekerjaan tidak tersedia</h1>
        <p className="mt-2 text-slate-500">Mungkin sudah diambil pengemudi lain.</p>
        <Button to="/dashboard/pengemudi/cari" className="mt-6">Cari pekerjaan lain</Button>
      </div>
    );
  }

  const canTake = order?.status === 'Menunggu Pengirim';
  const canComplete = order?.status === 'Sedang Dikirim';

  const actionSlot = (
    <div className="flex flex-wrap items-center gap-3">
      {canTake && (
        <Button onClick={() => act('take')} loading={busy} disabled={busy}>
          Ambil pekerjaan → Sedang Dikirim
        </Button>
      )}
      {canComplete && (
        <Button onClick={() => act('complete')} loading={busy} disabled={busy}>
          Konfirmasi selesai → Pesanan Selesai
        </Button>
      )}
      {!canTake && !canComplete && (
        <span className="text-sm text-slate-500">
          Status: <strong>{order?.status}</strong>.
        </span>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="mb-4 text-sm text-slate-500">
        <Link to="/dashboard/pengemudi/cari" className="hover:text-brand-600">Cari pekerjaan</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">#{id}</span>
      </nav>

      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {order && <OrderDetailView order={order} perspective="driver" actionSlot={actionSlot} />}
    </div>
  );
}

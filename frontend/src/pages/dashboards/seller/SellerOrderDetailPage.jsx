import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../../../lib/api.js';
import Button from '../../../components/ui/Button.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import OrderDetailView from '../../../components/orders/OrderDetailView.jsx';

export default function SellerOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [processing, setProcessing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/seller/orders/${id}`);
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

  async function processOrder() {
    setProcessing(true);
    setError('');
    try {
      const res = await api.post(`/seller/orders/${id}/process`);
      setOrder(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessing(false);
    }
  }

  if (loading) return <Spinner fullPage label="Memuat pesanan…" />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Pesanan tidak ditemukan</h1>
        <Button to="/dashboard/penjual/pesanan" className="mt-6">
          Kembali ke pesanan masuk
        </Button>
      </div>
    );
  }

  const canProcess = order?.status === 'Sedang Dikemas';

  const actionSlot = (
    <div className="flex flex-wrap items-center gap-3">
      {canProcess ? (
        <>
          <Button onClick={processOrder} loading={processing} disabled={processing}>
            Proses pesanan → Menunggu Pengirim
          </Button>
          <span className="text-xs text-slate-500">
            Setelah diproses, pesanan tersedia untuk pengemudi (Level 5).
          </span>
        </>
      ) : (
        <span className="text-sm text-slate-500">
          Status saat ini: <strong>{order?.status}</strong>. Tidak ada aksi pemrosesan.
        </span>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="mb-4 text-sm text-slate-500">
        <Link to="/dashboard/penjual/pesanan" className="hover:text-brand-600">Pesanan masuk</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">#{id}</span>
      </nav>

      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {order && <OrderDetailView order={order} perspective="seller" actionSlot={actionSlot} />}
    </div>
  );
}

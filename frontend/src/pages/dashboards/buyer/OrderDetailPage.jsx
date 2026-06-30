import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../../../lib/api.js';
import Button from '../../../components/ui/Button.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import OrderDetailView from '../../../components/orders/OrderDetailView.jsx';

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/buyer/orders/${id}`)
      .then((res) => active && setOrder(res.data))
      .catch((e) => {
        if (!active) return;
        if (e instanceof ApiError && e.status === 404) setNotFound(true);
        else setError(e.message);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Spinner fullPage label="Memuat pesanan…" />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Pesanan tidak ditemukan</h1>
        <Button to="/dashboard/pembeli/pesanan" className="mt-6">
          Kembali ke pesanan
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="mb-4 text-sm text-slate-500">
        <Link to="/dashboard/pembeli/pesanan" className="hover:text-brand-600">Pesanan</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">#{id}</span>
      </nav>

      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {order && <OrderDetailView order={order} perspective="buyer" />}
    </div>
  );
}

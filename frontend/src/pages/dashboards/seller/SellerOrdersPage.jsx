import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api.js';
import Card from '../../../components/ui/Card.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import OrderCard from '../../../components/orders/OrderCard.jsx';

export default function SellerOrdersPage() {
  const [data, setData] = useState({ store: null, orders: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/seller/orders')
      .then((res) => setData(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage label="Memuat pesanan masuk…" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <Link to="/dashboard/penjual" className="hover:text-brand-600">Penjual</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Pesanan masuk</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Pesanan masuk</h1>
      {data.store && <p className="mt-1 text-slate-500">Toko: {data.store.name}</p>}

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      {data.orders.length === 0 ? (
        <Card className="mt-6 p-8 text-center text-sm text-slate-500">
          Belum ada pesanan masuk.
        </Card>
      ) : (
        <div className="mt-6 grid gap-4">
          {data.orders.map((o) => (
            <OrderCard key={o.id} order={o} to={`/dashboard/penjual/pesanan/${o.id}`} showBuyer />
          ))}
        </div>
      )}
    </div>
  );
}

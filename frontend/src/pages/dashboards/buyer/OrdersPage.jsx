import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api.js';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import OrderCard from '../../../components/orders/OrderCard.jsx';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/buyer/orders')
      .then((res) => setOrders(res.data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullPage label="Memuat pesanan…" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <Link to="/dashboard/pembeli" className="hover:text-brand-600">Pembeli</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Pesanan</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Pesanan saya</h1>

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      {orders.length === 0 ? (
        <Card className="mt-6 p-8 text-center text-sm text-slate-500">
          Belum ada pesanan.{' '}
          <Link to="/produk" className="font-semibold text-brand-700 hover:underline">
            Mulai belanja
          </Link>
          .
        </Card>
      ) : (
        <div className="mt-6 grid gap-4">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} to={`/dashboard/pembeli/pesanan/${o.id}`} />
          ))}
        </div>
      )}
    </div>
  );
}

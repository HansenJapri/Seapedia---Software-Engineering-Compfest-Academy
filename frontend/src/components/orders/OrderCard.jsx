import { Link } from 'react-router-dom';
import Card from '../ui/Card.jsx';
import OrderStatusBadge from './OrderStatusBadge.jsx';
import { formatRupiah, formatDateTime } from '../../lib/format.js';

/** Kartu ringkas pesanan untuk daftar. `to` = tautan ke halaman detail. */
export default function OrderCard({ order, to, showBuyer = false }) {
  const firstItem = order.items?.[0];
  const moreCount = (order.items?.length || 0) - 1;

  return (
    <Card hover className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900">Pesanan #{order.id}</span>
          <OrderStatusBadge status={order.status} />
        </div>
        <span className="text-xs text-slate-400">{formatDateTime(order.createdAt)}</span>
      </div>

      <div className="mt-3 text-sm text-slate-600">
        {showBuyer && order.buyer && (
          <p className="text-slate-500">
            Pembeli: <span className="font-medium text-slate-700">{order.buyer.fullName}</span>
          </p>
        )}
        {order.store && !showBuyer && (
          <p className="text-slate-500">
            Toko: <span className="font-medium text-slate-700">{order.store.name}</span>
          </p>
        )}
        <p className="mt-1">
          {firstItem?.productName}
          {moreCount > 0 && <span className="text-slate-400"> +{moreCount} produk lainnya</span>}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm text-slate-500">
          {order.itemCount} item · {order.shippingMethod}
        </span>
        <span className="font-bold text-brand-700">{formatRupiah(order.total)}</span>
      </div>

      {to && (
        <Link to={to} className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
          Lihat detail →
        </Link>
      )}
    </Card>
  );
}

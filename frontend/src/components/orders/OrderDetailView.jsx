import Card from '../ui/Card.jsx';
import OrderStatusBadge from './OrderStatusBadge.jsx';
import OrderTimeline from './OrderTimeline.jsx';
import CostBreakdown from './CostBreakdown.jsx';
import { formatRupiah, formatDateTime } from '../../lib/format.js';

/**
 * Tampilan detail pesanan yang dipakai bersama oleh Pembeli & Penjual.
 * `perspective='buyer'` menampilkan toko; `'seller'` menampilkan pembeli.
 */
export default function OrderDetailView({ order, perspective = 'buyer', actionSlot }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-6">
        {/* Header */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">Pesanan #{order.id}</h2>
              <OrderStatusBadge status={order.status} />
            </div>
            <span className="text-xs text-slate-400">{formatDateTime(order.createdAt)}</span>
          </div>
          <div className="mt-3 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
            {perspective !== 'seller' && order.store && (
              <p>Toko{perspective === 'driver' ? ' (ambil dari)' : ''}: <span className="font-medium text-slate-800">{order.store.name}</span></p>
            )}
            {perspective !== 'buyer' && order.buyer && (
              <p>Pembeli{perspective === 'driver' ? ' (antar ke)' : ''}: <span className="font-medium text-slate-800">{order.buyer.fullName}</span></p>
            )}
            <p>Pengiriman: <span className="font-medium text-slate-800">{order.shippingMethod}</span></p>
            {order.driver && perspective !== 'driver' && (
              <p>Pengirim: <span className="font-medium text-slate-800">{order.driver.fullName}</span></p>
            )}
            {perspective === 'driver' && (
              <p>
                Penghasilan: <span className="font-medium text-emerald-600">
                  {formatRupiah(order.status === 'Pesanan Selesai' ? order.driverEarning : order.estimatedEarning)}
                </span>
                {order.status !== 'Pesanan Selesai' && <span className="text-xs text-slate-400"> (estimasi)</span>}
              </p>
            )}
          </div>
          {actionSlot && <div className="mt-4 border-t border-slate-100 pt-4">{actionSlot}</div>}
        </Card>

        {/* Item */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-900">Produk</h3>
          <ul className="mt-3 divide-y divide-slate-100">
            {order.items.map((it, idx) => (
              <li key={idx} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">{it.productName}</p>
                  <p className="text-xs text-slate-500">
                    {formatRupiah(it.price)} × {it.quantity}
                  </p>
                </div>
                <span className="font-semibold text-slate-800">{formatRupiah(it.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <CostBreakdown
              subtotal={order.subtotal}
              discount={order.discount}
              shippingCost={order.shippingCost}
              tax={order.tax}
              total={order.total}
              shippingMethod={order.shippingMethod}
            />
            {order.discountInfo && (
              <p className="mt-2 text-xs text-emerald-600">Diskon: {order.discountInfo}</p>
            )}
          </div>
        </Card>

        {/* Alamat */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-900">Alamat pengiriman</h3>
          <p className="mt-2 text-sm font-medium text-slate-800">
            {order.recipientName} · {order.phone}
          </p>
          <p className="text-sm text-slate-600">{order.shippingAddress}</p>
        </Card>
      </div>

      {/* Timeline */}
      <div>
        <Card className="p-5">
          <h3 className="mb-4 text-sm font-semibold text-slate-900">Status pesanan</h3>
          <OrderTimeline statusHistory={order.statusHistory} currentStatus={order.status} />
        </Card>
      </div>
    </div>
  );
}

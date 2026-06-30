import { formatRupiah } from '../../lib/format.js';

/**
 * Rincian biaya pesanan: subtotal, diskon, ongkir, PPN 12%, total.
 *
 * Posisi diskon vs PPN (konsisten & terdokumentasi): diskon dikurangkan dari subtotal
 * LEBIH DULU, lalu PPN 12% dihitung dari subtotal setelah diskon. `appliedDiscounts`
 * (opsional) merinci kode yang dipakai.
 */
export default function CostBreakdown({
  subtotal,
  discount = 0,
  shippingCost,
  tax,
  total,
  shippingMethod,
  appliedDiscounts = [],
}) {
  return (
    <dl className="space-y-2 text-sm">
      <Row label="Subtotal produk" value={subtotal} />
      {discount > 0 && (
        <div className="flex items-center justify-between text-emerald-600">
          <dt>
            Diskon
            {appliedDiscounts.length > 0 && (
              <span className="ml-1 text-xs text-emerald-500">
                ({appliedDiscounts.map((a) => a.code).join(', ')})
              </span>
            )}
          </dt>
          <dd className="font-medium">−{formatRupiah(discount)}</dd>
        </div>
      )}
      <Row label={`Ongkos kirim${shippingMethod ? ` (${shippingMethod})` : ''}`} value={shippingCost} />
      <Row label="PPN 12%" value={tax} />
      <div className="my-2 border-t border-slate-200" />
      <div className="flex items-center justify-between">
        <dt className="font-semibold text-slate-900">Total</dt>
        <dd className="text-lg font-bold text-brand-700">{formatRupiah(total)}</dd>
      </div>
    </dl>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{formatRupiah(value)}</dd>
    </div>
  );
}

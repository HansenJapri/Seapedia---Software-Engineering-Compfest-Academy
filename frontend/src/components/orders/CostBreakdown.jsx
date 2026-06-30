import { formatRupiah } from '../../lib/format.js';

/**
 * Rincian biaya pesanan: subtotal, ongkir, PPN 12%, total.
 * (Diskon ditambahkan di Level 4 — posisinya relatif terhadap PPN didokumentasikan.)
 */
export default function CostBreakdown({ subtotal, shippingCost, tax, total, shippingMethod }) {
  return (
    <dl className="space-y-2 text-sm">
      <Row label="Subtotal produk" value={subtotal} />
      <Row
        label={`Ongkos kirim${shippingMethod ? ` (${shippingMethod})` : ''}`}
        value={shippingCost}
      />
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

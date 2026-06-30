/**
 * Konstanta domain pesanan (Level 3+). Terpusat agar konsisten lintas modul & level.
 *
 * STATUS PESANAN BAKU — JANGAN diubah/diterjemahkan (sesuai spesifikasi SEAPEDIA):
 *   Sedang Dikemas -> Menunggu Pengirim -> Sedang Dikirim -> Pesanan Selesai / Dikembalikan
 */
const ORDER_STATUS = {
  PACKING: 'Sedang Dikemas',
  WAITING_COURIER: 'Menunggu Pengirim',
  SHIPPING: 'Sedang Dikirim',
  DONE: 'Pesanan Selesai',
  RETURNED: 'Dikembalikan',
};

// Urutan kanonik status (untuk timeline & validasi transisi di level berikutnya).
const ORDER_STATUS_FLOW = [
  ORDER_STATUS.PACKING,
  ORDER_STATUS.WAITING_COURIER,
  ORDER_STATUS.SHIPPING,
  ORDER_STATUS.DONE,
];

/**
 * Metode pengiriman + biaya (Rupiah integer, flat & terdokumentasi).
 * SLA per metode (untuk refund otomatis) ditetapkan di Level 6.
 */
const SHIPPING_METHODS = {
  Instan: { code: 'Instan', label: 'Instan', cost: 20000, etaText: 'Tiba dalam hitungan jam' },
  'Hari Berikutnya': { code: 'Hari Berikutnya', label: 'Hari Berikutnya', cost: 12000, etaText: 'Tiba keesokan hari' },
  Reguler: { code: 'Reguler', label: 'Reguler', cost: 8000, etaText: '2–4 hari kerja' },
};

const SHIPPING_METHOD_CODES = Object.keys(SHIPPING_METHODS);

/** PPN dikunci 12%. */
const TAX_RATE = 0.12;

/**
 * Perhitungan biaya pesanan (Level 3).
 * Keputusan terdokumentasi: PPN 12% dihitung dari SUBTOTAL barang (belum termasuk ongkir).
 * Total = subtotal + ongkir + PPN. Posisi diskon vs PPN diperkenalkan di Level 4.
 */
function computeOrderTotals(subtotal, shippingCost) {
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shippingCost + tax;
  return { subtotal, shippingCost, tax, total };
}

module.exports = {
  ORDER_STATUS,
  ORDER_STATUS_FLOW,
  SHIPPING_METHODS,
  SHIPPING_METHOD_CODES,
  TAX_RATE,
  computeOrderTotals,
};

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
 * Penghasilan pengemudi (Level 5) — TERDOKUMENTASI:
 * pengemudi menerima 80% dari ongkos kirim pesanan yang berhasil diselesaikan;
 * sisanya (20%) dianggap bagian platform. Dihitung saat status "Pesanan Selesai".
 */
const DRIVER_EARNING_RATE = 0.8;
function computeDriverEarning(shippingCost) {
  return Math.round(shippingCost * DRIVER_EARNING_RATE);
}

/**
 * SLA pengiriman (Level 6) — batas waktu (dalam HARI sejak pesanan dibuat) per metode.
 * Dinyatakan dalam hari agar selaras dengan simulasi "maju hari". Terdokumentasi di README.
 */
const SLA_DAYS = { Instan: 1, 'Hari Berikutnya': 2, Reguler: 4 };
const DAY_MS = 24 * 60 * 60 * 1000;

/** Status pesanan yang MASIH berjalan (dibayar, belum selesai/dikembalikan) → layak refund bila terlambat. */
const REFUND_ELIGIBLE_STATUSES = [
  ORDER_STATUS.PACKING,
  ORDER_STATUS.WAITING_COURIER,
  ORDER_STATUS.SHIPPING,
];

/** Batas waktu (ms epoch) jatuh tempo sebuah pesanan berdasarkan metode kirimnya. */
function slaDeadlineMs(order) {
  const days = SLA_DAYS[order.shippingMethod] ?? 4;
  return new Date(order.createdAt).getTime() + days * DAY_MS;
}

/** Apakah pesanan terlambat pada waktu efektif tertentu (sudah lewat SLA & masih berjalan). */
function isOrderLate(order, effectiveNowMs) {
  if (!REFUND_ELIGIBLE_STATUSES.includes(order.status)) return false;
  return effectiveNowMs > slaDeadlineMs(order);
}

/**
 * Perhitungan biaya pesanan (Level 3 + diskon Level 4).
 *
 * POSISI DISKON vs PPN (terdokumentasi & konsisten):
 *   1) Diskon dikurangkan dari SUBTOTAL barang lebih dulu  -> taxableBase = subtotal - diskon
 *   2) PPN 12% dihitung dari taxableBase (subtotal setelah diskon, BELUM termasuk ongkir)
 *   3) total = taxableBase + ongkir + PPN
 * Diskon tidak boleh melebihi subtotal (taxableBase tidak pernah negatif).
 */
function computeOrderTotals(subtotal, shippingCost, discount = 0) {
  const safeDiscount = Math.max(0, Math.min(discount, subtotal));
  const taxableBase = subtotal - safeDiscount;
  const tax = Math.round(taxableBase * TAX_RATE);
  const total = taxableBase + shippingCost + tax;
  return { subtotal, discount: safeDiscount, taxableBase, shippingCost, tax, total };
}

module.exports = {
  ORDER_STATUS,
  ORDER_STATUS_FLOW,
  SHIPPING_METHODS,
  SHIPPING_METHOD_CODES,
  TAX_RATE,
  computeOrderTotals,
  DRIVER_EARNING_RATE,
  computeDriverEarning,
  SLA_DAYS,
  DAY_MS,
  REFUND_ELIGIBLE_STATUSES,
  slaDeadlineMs,
  isOrderLate,
};

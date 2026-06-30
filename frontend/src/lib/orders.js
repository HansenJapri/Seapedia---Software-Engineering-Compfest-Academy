/** Metadata status & alur pesanan (selaras dengan backend constants/orders.js). */

// Status BAKU — jangan diterjemahkan/diubah.
export const ORDER_FLOW = ['Sedang Dikemas', 'Menunggu Pengirim', 'Sedang Dikirim', 'Pesanan Selesai'];

export const ORDER_STATUS_META = {
  'Sedang Dikemas': { tone: 'amber', step: 1 },
  'Menunggu Pengirim': { tone: 'brand', step: 2 },
  'Sedang Dikirim': { tone: 'brand', step: 3 },
  'Pesanan Selesai': { tone: 'green', step: 4 },
  Dikembalikan: { tone: 'rose', step: 0 },
};

export function statusTone(status) {
  return ORDER_STATUS_META[status]?.tone || 'slate';
}

export const SHIPPING_LABELS = {
  Instan: 'Instan',
  'Hari Berikutnya': 'Hari Berikutnya',
  Reguler: 'Reguler',
};

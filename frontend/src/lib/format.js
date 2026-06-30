/** Utilitas format & sanitasi tampilan. Uang = INTEGER Rupiah (tanpa desimal). */

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/** Format angka Rupiah, mis. 159000 -> "Rp159.000". */
export function formatRupiah(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 'Rp0';
  return rupiahFormatter.format(n);
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** Format tanggal ISO -> "30 Juni 2026". */
export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return dateFormatter.format(d);
}

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** Format tanggal + waktu ISO -> "30 Jun 2026, 14.05". */
export function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return dateTimeFormatter.format(d);
}

/**
 * Membalik escaping HTML dasar yang dilakukan backend (utils/sanitize.js) pada
 * nama & komentar ulasan. Backend mengirim teks SUDAH ter-escape (mis. "&lt;b&gt;"),
 * sementara React sudah otomatis aman saat merender teks. Tanpa dekode ini, konten
 * akan ter-escape ganda dan tampil sebagai "&lt;b&gt;" alih-alih teks asli pengguna.
 *
 * Hasil dekode tetap dirender React sebagai TEKS (bukan HTML) sehingga skrip apa pun
 * tidak pernah dieksekusi — aman terhadap XSS, sekaligus tampil benar.
 */
export function decodeBasicEntities(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&amp;/g, '&'); // dekode '&' paling akhir
}

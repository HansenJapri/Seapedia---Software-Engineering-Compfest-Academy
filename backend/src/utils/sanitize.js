/**
 * Escaping HTML untuk konten yang dibuat pengguna (mis. komentar ulasan).
 * Tujuan: saat ditampilkan, karakter spesial menjadi entitas sehingga tidak dieksekusi
 * sebagai HTML/JS dan tidak merusak tata letak. Pencegahan XSS formal diperdalam di Level 7,
 * tetapi kita sudah menerapkan escaping sejak Level 1 (murah & aman).
 */
function escapeHtml(value) {
  if (value === null || value === undefined) return value;
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
}

module.exports = { escapeHtml };

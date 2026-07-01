/**
 * Header keamanan HTTP dasar (Level 7) — tanpa dependensi tambahan.
 *
 * - X-Content-Type-Options: nosniff  → cegah MIME sniffing.
 * - X-Frame-Options: DENY            → cegah clickjacking (situs tidak bisa di-iframe).
 * - Referrer-Policy: no-referrer     → jangan bocorkan URL sebagai referrer.
 * - X-XSS-Protection: 0              → matikan filter XSS lawas peramban (deprecated & bisa
 *                                      menimbulkan bug); pertahanan XSS via escaping/React + CSP klien.
 * - Permissions-Policy               → nonaktifkan API sensitif yang tidak dipakai.
 *
 * Catatan: Content-Security-Policy tidak dipasang di API ini agar Swagger UI (/api/docs) tetap
 * berjalan; CSP frontend ditangani di sisi klien (Vite) bila diperlukan.
 */
function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
}

module.exports = { securityHeaders };

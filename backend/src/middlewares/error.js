/**
 * Penanganan error & 404 terpusat. Semua respons error berbentuk seragam:
 *   { success: false, message, errors? }
 * dan tidak pernah membocorkan stack trace ke klien.
 */
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Rute tidak ditemukan: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Terjadi kesalahan pada server.';
  const payload = { success: false, message };

  if (err.details) payload.errors = err.details;

  // Pelanggaran unik Prisma (mis. username/email/nama toko sudah dipakai).
  if (err.code === 'P2002') {
    statusCode = 409;
    const field = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : err.meta?.target;
    payload.message = `Nilai sudah digunakan${field ? `: ${field}` : ''}.`;
  }

  if (statusCode >= 500) {
    // Log lengkap di server saja.
    console.error('[ERROR]', err);
    if (!env.isProduction) payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFoundHandler, errorHandler };

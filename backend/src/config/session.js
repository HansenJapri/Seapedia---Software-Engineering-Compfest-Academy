/**
 * Konfigurasi middleware sesi.
 *
 * Mengapa berbasis sesi (cookie httpOnly) dan bukan token di localStorage:
 *  - Cookie httpOnly tidak bisa dibaca JavaScript -> lebih tahan XSS.
 *  - "Peran aktif" tersimpan di sisi server (req.session.activeRole), sehingga
 *    otorisasi MENGIKUTI peran aktif dan tidak bisa dipalsukan dari frontend.
 *  - Logout = menghancurkan sesi server (memenuhi syarat Level 7).
 *
 * Penyimpanan sesi memakai Prisma (tabel `sessions`) agar sesi bertahan walau server restart
 * dan tetap satu database, tanpa modul native tambahan.
 */
const session = require('express-session');
const { PrismaSessionStore } = require('@quixo3/prisma-session-store');
const prisma = require('./prisma');
const env = require('./env');

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function buildSessionMiddleware() {
  return session({
    name: 'seapedia.sid',
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    rolling: true, // perpanjang masa aktif setiap request -> kedaluwarsa yang wajar
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000, // bersihkan sesi kedaluwarsa tiap 2 menit
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.isProduction, // true (HTTPS) di produksi, false saat dev localhost
      maxAge: SEVEN_DAYS_MS,
    },
  });
}

module.exports = buildSessionMiddleware;

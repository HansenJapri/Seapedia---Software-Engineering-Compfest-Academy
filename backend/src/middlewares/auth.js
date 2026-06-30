/**
 * Middleware otentikasi & otorisasi BERBASIS PERAN AKTIF.
 *
 * Aturan inti SEAPEDIA: otorisasi mengikuti PERAN AKTIF pada sesi, BUKAN sekadar
 * daftar peran yang dimiliki pengguna. Semua pengecekan ini terjadi di sisi server,
 * sehingga mengubah rute/anggapan di frontend tidak bisa menembus proteksi.
 */
const ApiError = require('../utils/ApiError');
const prisma = require('../config/prisma');

/** Memuat pengguna saat ini dari sesi dan menempelkannya ke req.currentUser. */
async function attachUser(req, res, next) {
  try {
    if (!req.session || !req.session.userId) {
      req.currentUser = null;
      return next();
    }
    const user = await prisma.user.findUnique({
      where: { id: req.session.userId },
      include: { roles: { include: { role: true } } },
    });
    if (!user) {
      // Sesi menunjuk pengguna yang sudah tidak ada -> bersihkan.
      req.session.destroy(() => {});
      req.currentUser = null;
      return next();
    }
    req.currentUser = user;
    req.ownedRoleNames = user.roles.map((ur) => ur.role.name);
    next();
  } catch (err) {
    next(err);
  }
}

/** Memastikan pengguna sudah login (sesi valid). */
function requireAuth(req, res, next) {
  if (!req.currentUser) return next(ApiError.unauthorized());
  next();
}

/** Memastikan pengguna adalah Admin (akun terpisah). */
function requireAdmin(req, res, next) {
  if (!req.currentUser) return next(ApiError.unauthorized());
  if (!req.currentUser.isAdmin) return next(ApiError.forbidden('Khusus Admin.'));
  next();
}

/**
 * Memastikan PERAN AKTIF sesi sama dengan peran yang dibutuhkan.
 * Contoh: requireActiveRole('Penjual') untuk aksi sisi Penjual.
 */
function requireActiveRole(requiredRole) {
  return (req, res, next) => {
    if (!req.currentUser) return next(ApiError.unauthorized());

    const activeRole = req.session.activeRole || null;
    if (!activeRole) {
      return next(ApiError.forbidden('Anda belum memilih peran aktif untuk sesi ini.'));
    }
    if (activeRole !== requiredRole) {
      return next(
        ApiError.forbidden(`Akses ditolak. Peran aktif Anda harus ${requiredRole}, saat ini ${activeRole}.`)
      );
    }
    // Pertahanan berlapis: peran aktif harus benar-benar dimiliki pengguna.
    if (!req.ownedRoleNames || !req.ownedRoleNames.includes(requiredRole)) {
      return next(ApiError.forbidden('Peran aktif tidak sesuai dengan peran yang Anda miliki.'));
    }
    next();
  };
}

module.exports = { attachUser, requireAuth, requireAdmin, requireActiveRole };

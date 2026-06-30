/**
 * Controller otentikasi. Tipis: memanggil service, mengatur sesi, membentuk respons.
 *
 * Manajemen PERAN AKTIF:
 *  - Admin       -> peran aktif otomatis 'Admin' (ditangani terpisah).
 *  - 1 peran     -> peran aktif otomatis dipilih.
 *  - >1 peran    -> peran aktif null; frontend wajib menampilkan modal pemilihan peran
 *                   sebelum mengakses dashboard (needsRoleSelection = true).
 */
const authService = require('./auth.service');
const ApiError = require('../../utils/ApiError');

function computeActiveRoleOnLogin(user) {
  if (user.isAdmin) return 'Admin';
  const roleNames = user.roles.map((ur) => ur.role.name);
  return roleNames.length === 1 ? roleNames[0] : null;
}

/** Regenerasi ID sesi (mitigasi session fixation) sebelum menandai sesi sebagai login. */
function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
}

async function register(req, res, next) {
  try {
    const user = await authService.registerUser(req.body);
    await regenerateSession(req);
    req.session.userId = user.id;
    req.session.activeRole = computeActiveRoleOnLogin(user);

    const pub = authService.toPublicUser(user);
    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil.',
      data: {
        user: pub,
        activeRole: req.session.activeRole,
        needsRoleSelection: !req.session.activeRole,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const user = await authService.authenticate(username, password);
    if (!user) throw ApiError.unauthorized('Username atau kata sandi salah.');

    await regenerateSession(req);
    req.session.userId = user.id;
    req.session.activeRole = computeActiveRoleOnLogin(user);

    const pub = authService.toPublicUser(user);
    res.json({
      success: true,
      message: 'Login berhasil.',
      data: {
        user: pub,
        activeRole: req.session.activeRole,
        needsRoleSelection: !req.session.activeRole,
      },
    });
  } catch (err) {
    next(err);
  }
}

function logout(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('seapedia.sid');
    res.json({ success: true, message: 'Logout berhasil.' });
  });
}

function me(req, res) {
  const user = req.currentUser;
  res.json({
    success: true,
    data: {
      user: authService.toPublicUser(user),
      activeRole: req.session.activeRole || null,
      needsRoleSelection: !req.session.activeRole && !user.isAdmin,
      // Titik masuk ringkasan finansial lintas-peran (placeholder Level 1).
      financialSummary: {
        walletBalance: 0,
        sellerEarnings: 0,
        driverEarnings: 0,
        note: 'Placeholder Level 1 — saldo & pendapatan nyata diperkenalkan di Level 3+.',
      },
    },
  });
}

async function selectRole(req, res, next) {
  try {
    const { role } = req.body;
    const user = req.currentUser;
    if (user.isAdmin) throw ApiError.badRequest('Akun Admin tidak memakai pemilihan peran non-admin.');

    const owned = user.roles.map((ur) => ur.role.name);
    if (!owned.includes(role)) throw ApiError.forbidden('Anda tidak memiliki peran tersebut.');

    req.session.activeRole = role;
    res.json({ success: true, message: `Peran aktif disetel ke ${role}.`, data: { activeRole: role } });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, me, selectRole };

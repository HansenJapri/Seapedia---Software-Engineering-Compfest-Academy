/**
 * Ringkasan dashboard yang PEKA PERAN: menampilkan peran yang dimiliki, peran aktif,
 * pintu masuk dashboard yang boleh diakses, dan ringkasan finansial.
 * Level 3: saldo dompet pembeli sudah nyata; pendapatan penjual/pengemudi placeholder (L4/L5).
 */
const prisma = require('../../config/prisma');

async function dashboardSummary(req, res, next) {
  try {
    const user = req.currentUser;
    const owned = user.roles.map((ur) => ur.role.name);

    const availableDashboards = [];
    if (user.isAdmin) availableDashboards.push({ role: 'Admin', path: '/dashboard/admin' });
    for (const role of ['Pembeli', 'Penjual', 'Pengemudi']) {
      if (owned.includes(role)) {
        availableDashboards.push({ role, path: `/dashboard/${role.toLowerCase()}` });
      }
    }

    // Saldo dompet nyata bila pengguna ber-peran Pembeli.
    let walletBalance = 0;
    if (owned.includes('Pembeli')) {
      const wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
      walletBalance = wallet?.balance ?? 0;
    }

    res.json({
      success: true,
      data: {
        user: { id: user.id, username: user.username, fullName: user.fullName },
        isAdmin: user.isAdmin,
        ownedRoles: owned,
        activeRole: req.session.activeRole || null,
        needsRoleSelection: !req.session.activeRole && !user.isAdmin,
        availableDashboards,
        financialSummary: {
          walletBalance,
          sellerEarnings: 0, // nyata di Level 4
          driverEarnings: 0, // nyata di Level 5
          currency: 'IDR',
          note: 'Saldo dompet Pembeli sudah nyata (Level 3). Pendapatan Penjual/Pengemudi menyusul di Level 4/5.',
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { dashboardSummary };

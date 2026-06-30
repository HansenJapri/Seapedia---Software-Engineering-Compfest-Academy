/**
 * Ringkasan dashboard yang PEKA PERAN: menampilkan peran yang dimiliki, peran aktif,
 * pintu masuk dashboard yang boleh diakses, dan placeholder ringkasan finansial.
 */
function dashboardSummary(req, res) {
  const user = req.currentUser;
  const owned = user.roles.map((ur) => ur.role.name);

  const availableDashboards = [];
  if (user.isAdmin) availableDashboards.push({ role: 'Admin', path: '/dashboard/admin' });
  for (const role of ['Pembeli', 'Penjual', 'Pengemudi']) {
    if (owned.includes(role)) {
      availableDashboards.push({ role, path: `/dashboard/${role.toLowerCase()}` });
    }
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
        walletBalance: 0,
        sellerEarnings: 0,
        driverEarnings: 0,
        currency: 'IDR',
        note: 'Placeholder Level 1 — nilai nyata diperkenalkan di Level 3+.',
      },
    },
  });
}

module.exports = { dashboardSummary };

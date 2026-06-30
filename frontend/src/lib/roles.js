/** Metadata peran (label, deskripsi singkat, path dashboard). Dipakai lintas UI. */
export const ROLE_META = {
  Pembeli: {
    path: '/dashboard/pembeli',
    tagline: 'Belanja, dompet, keranjang, dan pesanan.',
    tone: 'brand',
  },
  Penjual: {
    path: '/dashboard/penjual',
    tagline: 'Kelola toko, produk, dan pesanan masuk.',
    tone: 'green',
  },
  Pengemudi: {
    path: '/dashboard/pengemudi',
    tagline: 'Ambil pekerjaan pengiriman dan kelola penghasilan.',
    tone: 'amber',
  },
  Admin: {
    path: '/dashboard/admin',
    tagline: 'Pantau pasar, diskon, dan operasional.',
    tone: 'rose',
  },
};

export function dashboardPathForRole(role) {
  return ROLE_META[role]?.path || '/dashboard';
}

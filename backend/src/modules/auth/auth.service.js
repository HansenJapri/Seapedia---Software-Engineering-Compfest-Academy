/**
 * Lapisan SERVICE otentikasi — berisi logika bisnis murni (tanpa req/res).
 * Pemisahan ini menjaga controller tipis dan logika mudah diuji ulang (separation of concerns).
 */
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { hashPassword, verifyPassword } = require('../../utils/password');

/** Membuat pengguna baru beserta peran (dan dompet bila ber-peran Pembeli). */
async function registerUser({ username, email, fullName, password, roles }) {
  // Cek awal untuk pesan yang ramah; batasan UNIQUE di DB tetap menjadi penjaga terakhir.
  const existing = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
    select: { username: true, email: true },
  });
  if (existing) {
    if (existing.username === username) throw ApiError.conflict('Username sudah digunakan.');
    throw ApiError.conflict('Email sudah digunakan.');
  }

  const passwordHash = await hashPassword(password);

  return prisma.user.create({
    data: {
      username,
      email,
      fullName,
      passwordHash,
      roles: { create: roles.map((name) => ({ role: { connect: { name } } })) },
      ...(roles.includes('Pembeli') ? { wallet: { create: { balance: 0 } } } : {}),
    },
    include: { roles: { include: { role: true } } },
  });
}

/** Memverifikasi kredensial. Mengembalikan user (dengan peran) bila valid, atau null. */
async function authenticate(username, password) {
  const user = await prisma.user.findUnique({
    where: { username },
    include: { roles: { include: { role: true } } },
  });
  if (!user) return null;
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return null;
  return user;
}

/** Mengubah entitas User menjadi DTO publik yang aman (tanpa passwordHash). */
function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    isAdmin: user.isAdmin,
    roles: (user.roles || []).map((ur) => ur.role.name),
    createdAt: user.createdAt,
  };
}

module.exports = { registerUser, authenticate, toPublicUser };

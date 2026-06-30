/**
 * Seeder SEAPEDIA — Level 1.
 * Menyiapkan: peran non-admin, akun Admin, dan akun demo untuk tiap peran
 * (termasuk satu akun MULTI-peran untuk mendemonstrasikan pemilihan peran aktif),
 * plus beberapa ulasan aplikasi contoh.
 *
 * Jalankan: npm run seed   (atau otomatis lewat `prisma migrate reset`)
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const NON_ADMIN_ROLES = ['Pembeli', 'Penjual', 'Pengemudi'];

async function hash(plain) {
  return bcrypt.hash(plain, 10);
}

/**
 * Membuat (atau memastikan ada) seorang pengguna beserta peran & dompetnya.
 * Idempoten: aman dijalankan berulang kali.
 */
async function upsertUser({ username, email, fullName, password, isAdmin = false, roleNames = [] }) {
  const passwordHash = await hash(password);
  const user = await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username, email, fullName, passwordHash, isAdmin },
  });

  // Pasang peran non-admin (jika ada).
  for (const roleName of roleNames) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) continue;
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
  }

  // Pembeli mendapat dompet (placeholder Level 1).
  if (roleNames.includes('Pembeli')) {
    await prisma.wallet.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, balance: 0 },
    });
  }

  return user;
}

async function main() {
  console.log('🌱 Seeding SEAPEDIA (Level 1)...');

  // 1) Master peran non-admin.
  for (const name of NON_ADMIN_ROLES) {
    await prisma.role.upsert({ where: { name }, update: {}, create: { name } });
  }

  // 2) Akun Admin (terpisah dari multi-peran).
  await upsertUser({
    username: 'admin',
    email: 'admin@seapedia.test',
    fullName: 'Administrator SEAPEDIA',
    password: 'Admin123!',
    isAdmin: true,
    roleNames: [],
  });

  // 3) Akun demo satu-peran.
  await upsertUser({ username: 'pembeli', email: 'pembeli@seapedia.test', fullName: 'Budi Pembeli', password: 'Pembeli123!', roleNames: ['Pembeli'] });
  await upsertUser({ username: 'penjual', email: 'penjual@seapedia.test', fullName: 'Siti Penjual', password: 'Penjual123!', roleNames: ['Penjual'] });
  await upsertUser({ username: 'pengemudi', email: 'pengemudi@seapedia.test', fullName: 'Andi Pengemudi', password: 'Pengemudi123!', roleNames: ['Pengemudi'] });

  // 4) Akun MULTI-peran untuk mendemonstrasikan modal pemilihan peran aktif.
  await upsertUser({
    username: 'multirole',
    email: 'multirole@seapedia.test',
    fullName: 'Rina Serbabisa',
    password: 'Multirole123!',
    roleNames: ['Pembeli', 'Penjual', 'Pengemudi'],
  });

  // 5) Ulasan aplikasi contoh.
  const reviewCount = await prisma.appReview.count();
  if (reviewCount === 0) {
    await prisma.appReview.createMany({
      data: [
        { reviewerName: 'Dewi', rating: 5, comment: 'Antarmuka SEAPEDIA bersih dan mudah dipakai!' },
        { reviewerName: 'Joko', rating: 4, comment: 'Navigasinya jelas, fitur marketplace terasa lengkap.' },
        { reviewerName: 'Tamu', rating: 5, comment: 'Bisa kasih ulasan tanpa harus daftar, mantap.' },
      ],
    });
  }

  console.log('✅ Seed selesai.');
  console.log('   Akun demo (password):');
  console.log('   - admin / Admin123!            (Admin)');
  console.log('   - pembeli / Pembeli123!        (Pembeli)');
  console.log('   - penjual / Penjual123!        (Penjual)');
  console.log('   - pengemudi / Pengemudi123!    (Pengemudi)');
  console.log('   - multirole / Multirole123!    (Pembeli + Penjual + Pengemudi)');
}

main()
  .catch((e) => {
    console.error('❌ Seed gagal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

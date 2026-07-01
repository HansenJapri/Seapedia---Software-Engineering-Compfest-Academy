/**
 * Seeder SEAPEDIA — Level 1 + Level 2.
 * Menyiapkan: peran non-admin, akun Admin, akun demo tiap peran (termasuk multi-peran),
 * ulasan contoh, serta — untuk Level 2 — beberapa TOKO penjual beserta PRODUKnya
 * sehingga katalog publik berisi data nyata dari banyak penjual (multi-seller).
 *
 * Jalankan: npm run seed   (atau otomatis lewat `prisma migrate reset`)
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { SHIPPING_METHODS, ORDER_STATUS, computeOrderTotals } = require('../src/constants/orders');

const prisma = new PrismaClient();

const NON_ADMIN_ROLES = ['Pembeli', 'Penjual', 'Pengemudi'];

async function hash(plain) {
  return bcrypt.hash(plain, 10);
}

/** Membuat (atau memastikan ada) pengguna beserta peran & dompetnya. Idempoten. */
async function upsertUser({ username, email, fullName, password, isAdmin = false, roleNames = [] }) {
  const passwordHash = await hash(password);
  const user = await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username, email, fullName, passwordHash, isAdmin },
  });

  for (const roleName of roleNames) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) continue;
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
  }

  if (roleNames.includes('Pembeli')) {
    await prisma.wallet.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, balance: 0 },
    });
  }

  return user;
}

/** Membuat toko milik seorang penjual beserta produk awalnya. Idempoten. */
async function upsertStoreWithProducts({ ownerUsername, name, description, products }) {
  const owner = await prisma.user.findUnique({ where: { username: ownerUsername } });
  if (!owner) return;

  const store = await prisma.store.upsert({
    where: { name },
    update: {},
    create: { name, description, ownerId: owner.id },
  });

  // Tambah produk hanya bila toko masih kosong (hindari duplikasi saat re-seed).
  const existingCount = await prisma.product.count({ where: { storeId: store.id } });
  if (existingCount === 0 && products.length) {
    await prisma.product.createMany({
      data: products.map((p) => ({ ...p, storeId: store.id })),
    });
  }
}

/** Memberi saldo awal + satu alamat default untuk akun pembeli demo (Level 3). Idempoten. */
async function seedBuyerWalletAndAddress(username, topupAmount, address) {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return;

  const wallet = await prisma.wallet.upsert({
    where: { userId: user.id },
    update: {},
    create: { userId: user.id, balance: 0 },
  });
  const txCount = await prisma.walletTransaction.count({ where: { walletId: wallet.id } });
  if (txCount === 0 && topupAmount > 0) {
    const updated = await prisma.wallet.update({ where: { id: wallet.id }, data: { balance: topupAmount } });
    await prisma.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: 'TOPUP',
        amount: topupAmount,
        balanceAfter: updated.balance,
        description: 'Saldo awal demo (simulasi top-up)',
      },
    });
  }

  const addrCount = await prisma.address.count({ where: { userId: user.id } });
  if (addrCount === 0 && address) {
    await prisma.address.create({ data: { userId: user.id, ...address, isDefault: true } });
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Seed voucher & promo demo (Level 4). Idempoten via upsert berdasarkan kode. */
async function seedDiscounts() {
  const vouchers = [
    { code: 'HEMAT10', description: 'Diskon 10% (maks Rp50.000)', discountType: 'PERCENT', discountValue: 10, minSpend: 100000, maxDiscount: 50000, expiresAt: new Date(Date.now() + 30 * DAY_MS), maxUses: 100 },
    { code: 'POTONG25K', description: 'Potongan Rp25.000', discountType: 'FIXED', discountValue: 25000, minSpend: 150000, expiresAt: new Date(Date.now() + 30 * DAY_MS), maxUses: 50 },
  ];
  const promos = [
    { code: 'PROMO5', description: 'Promo spesial 5%', discountType: 'PERCENT', discountValue: 5, expiresAt: new Date(Date.now() + 60 * DAY_MS) },
    { code: 'NEWUSER20K', description: 'Potongan pengguna baru Rp20.000', discountType: 'FIXED', discountValue: 20000, minSpend: 100000, expiresAt: new Date(Date.now() + 60 * DAY_MS) },
  ];
  for (const v of vouchers) {
    await prisma.voucher.upsert({ where: { code: v.code }, update: {}, create: v });
  }
  for (const p of promos) {
    await prisma.promo.upsert({ where: { code: p.code }, update: {}, create: p });
  }
}

/**
 * Seed satu pesanan demo yang SUDAH diproses penjual (status "Menunggu Pengirim"),
 * agar dashboard Pengemudi langsung punya satu pekerjaan tersedia (Level 5). Idempoten:
 * hanya dibuat bila belum ada pesanan sama sekali.
 */
async function seedDemoOrder() {
  const count = await prisma.order.count();
  if (count > 0) return;

  const buyer = await prisma.user.findUnique({ where: { username: 'pembeli' } });
  const store = await prisma.store.findUnique({ where: { name: 'Distro Nusantara' }, include: { products: true } });
  const address = buyer && (await prisma.address.findFirst({ where: { userId: buyer.id } }));
  if (!buyer || !store || !address || store.products.length === 0) return;

  const product = store.products[0];
  const qty = 1;
  const subtotal = product.price * qty;
  const { tax, total, shippingCost } = computeOrderTotals(subtotal, SHIPPING_METHODS.Reguler.cost, 0);
  const wallet = await prisma.wallet.findUnique({ where: { userId: buyer.id } });
  if (!wallet || wallet.balance < total) return;

  await prisma.$transaction(async (tx) => {
    await tx.product.update({ where: { id: product.id }, data: { stock: { decrement: qty } } });
    const order = await tx.order.create({
      data: {
        buyerId: buyer.id,
        storeId: store.id,
        status: ORDER_STATUS.WAITING_COURIER, // sudah diproses penjual
        subtotal,
        discount: 0,
        shippingMethod: 'Reguler',
        shippingCost,
        tax,
        total,
        recipientName: address.recipientName,
        phone: address.phone,
        shippingAddress: `${address.fullAddress}, ${address.city}${address.postalCode ? ' ' + address.postalCode : ''}`,
        items: { create: [{ productId: product.id, productName: product.name, price: product.price, quantity: qty, subtotal }] },
        statusHistory: {
          create: [
            { status: ORDER_STATUS.PACKING, note: 'Pesanan dibuat (data demo).' },
            { status: ORDER_STATUS.WAITING_COURIER, note: 'Diproses penjual; menunggu pengirim (data demo).' },
          ],
        },
      },
    });
    await tx.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: total } } });
    await tx.walletTransaction.create({
      data: { walletId: wallet.id, type: 'PURCHASE', amount: -total, balanceAfter: wallet.balance - total, description: `Pembayaran pesanan #${order.id} (demo)`, orderId: order.id },
    });
  });
}

async function main() {
  console.log('🌱 Seeding SEAPEDIA (Level 1 + 2 + 3 + 4 + 5)...');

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

  // 4b) Penjual tambahan (Level 2) agar katalog terasa multi-penjual.
  await upsertUser({ username: 'dapur', email: 'dapur@seapedia.test', fullName: 'Dewi Dapur', password: 'Dapur123!', roleNames: ['Penjual'] });
  await upsertUser({ username: 'sport', email: 'sport@seapedia.test', fullName: 'Sapto Sport', password: 'Sport123!', roleNames: ['Penjual'] });

  // 5) Toko + produk (Level 2). Sumber katalog publik kini dari database.
  await upsertStoreWithProducts({
    ownerUsername: 'penjual',
    name: 'Distro Nusantara',
    description: 'Fashion kasual lokal: pakaian & sepatu untuk gaya harian.',
    products: [
      { name: 'Kemeja Flanel Lengan Panjang', description: 'Kemeja flanel bahan katun premium, nyaman dipakai harian.', price: 159000, stock: 42, imageColor: '#1f6feb' },
      { name: 'Sepatu Sneakers Putih', description: 'Sneakers kasual warna putih, cocok untuk berbagai gaya.', price: 349000, stock: 18, imageColor: '#0ea5a4' },
    ],
  });
  await upsertStoreWithProducts({
    ownerUsername: 'multirole',
    name: 'Gadget Corner',
    description: 'Aksesori & gawai pendukung aktivitas digital sehari-hari.',
    products: [
      { name: 'Tas Ransel Anti Air 25L', description: 'Ransel tahan air dengan kompartemen laptop 15 inci.', price: 275000, stock: 30, imageColor: '#8957e5' },
      { name: 'Earbuds Bluetooth TWS', description: 'Earbuds nirkabel dengan noise isolation dan case pengisi daya.', price: 199000, stock: 64, imageColor: '#e3b341' },
    ],
  });
  await upsertStoreWithProducts({
    ownerUsername: 'dapur',
    name: 'Dapur Rempah',
    description: 'Bahan dapur & minuman pilihan dari berbagai daerah Nusantara.',
    products: [
      { name: 'Kopi Arabika Gayo 250g', description: 'Biji kopi arabika single origin dari dataran tinggi Gayo.', price: 89000, stock: 120, imageColor: '#db6d28' },
      { name: 'Madu Hutan Murni 500ml', description: 'Madu hutan asli tanpa campuran, dipanen secara lestari.', price: 125000, stock: 75, imageColor: '#f0883e' },
    ],
  });
  await upsertStoreWithProducts({
    ownerUsername: 'sport',
    name: 'Sport Aktif',
    description: 'Perlengkapan olahraga & gaya hidup aktif.',
    products: [
      { name: 'Matras Yoga Anti Slip', description: 'Matras yoga tebal 6mm, permukaan anti selip.', price: 145000, stock: 25, imageColor: '#2da44e' },
      { name: 'Botol Minum Stainless 1L', description: 'Botol minum stainless steel menjaga suhu hingga 12 jam.', price: 99000, stock: 88, imageColor: '#bf3989' },
    ],
  });

  // 5b) Dompet & alamat awal pembeli (Level 3) — agar checkout bisa langsung didemokan.
  await seedBuyerWalletAndAddress('pembeli', 1_000_000, {
    label: 'Rumah',
    recipientName: 'Budi Pembeli',
    phone: '081234567890',
    fullAddress: 'Jl. Melati No. 10, RT 03/RW 05, Kel. Mawar, Kec. Kebon',
    city: 'Jakarta Selatan',
    postalCode: '12140',
  });
  await seedBuyerWalletAndAddress('multirole', 500_000, {
    label: 'Rumah',
    recipientName: 'Rina Serbabisa',
    phone: '081298765432',
    fullAddress: 'Jl. Anggrek No. 5, Kel. Sukajadi',
    city: 'Bandung',
    postalCode: '40115',
  });

  // 5c) Voucher & promo (Level 4).
  await seedDiscounts();

  // 5d) Pesanan demo siap diambil pengemudi (Level 5).
  await seedDemoOrder();

  // 6) Ulasan aplikasi contoh.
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
  console.log('   - penjual / Penjual123!        (Penjual — toko "Distro Nusantara")');
  console.log('   - pengemudi / Pengemudi123!    (Pengemudi)');
  console.log('   - multirole / Multirole123!    (Pembeli + Penjual + Pengemudi — toko "Gadget Corner")');
  console.log('   - dapur / Dapur123!            (Penjual — toko "Dapur Rempah")');
  console.log('   - sport / Sport123!            (Penjual — toko "Sport Aktif")');
  console.log('   Voucher: HEMAT10 (10%, min 100rb), POTONG25K (-25rb, min 150rb)');
  console.log('   Promo:   PROMO5 (5%), NEWUSER20K (-20rb, min 100rb)');
}

main()
  .catch((e) => {
    console.error('❌ Seed gagal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

/**
 * Service Admin (Level 6): pemantauan pasar, simulasi waktu, dan pengembalian otomatis
 * pesanan terlambat (SLA).
 *
 * SIMULASI WAKTU: offset "maju hari" disimpan di tabel `settings` (key `simOffsetDays`).
 * Waktu efektif = sekarang + offset hari. Admin dapat memajukan hari / menjalankan sweep manual.
 *
 * REFUND OTOMATIS (aman & idempoten):
 *  - Hanya pesanan yang MASIH berjalan (Sedang Dikemas/Menunggu Pengirim/Sedang Dikirim) — sudah
 *    dibayar, belum selesai/dikembalikan — dan sudah melewati SLA metode kirimnya.
 *  - Transisi ke "Dikembalikan" memakai updateMany berkondisi (status masih eligible) → bila count≠1
 *    berarti sudah ditangani → dilewati. Ini MENCEGAH refund ganda / pemulihan stok ganda.
 *  - Dana `total` dikembalikan ke dompet Pembeli + dicatat transaksi REFUND.
 *  - Stok dipulihkan sesuai kuantitas item. Riwayat status dicatat (jejak jelas).
 *  - Pendapatan Penjual otomatis tidak menghitung pesanan "Dikembalikan" (laporan memfilternya).
 */
const prisma = require('../../config/prisma');
const {
  ORDER_STATUS,
  REFUND_ELIGIBLE_STATUSES,
  DAY_MS,
  slaDeadlineMs,
  SLA_DAYS,
} = require('../../constants/orders');
const { toOrderDto } = require('../buyer/order.service');

const SIM_KEY = 'simOffsetDays';

const ADMIN_ORDER_INCLUDE = {
  store: { select: { id: true, name: true } },
  buyer: { select: { id: true, fullName: true, username: true } },
  driver: { select: { id: true, fullName: true, username: true } },
  items: true,
  statusHistory: { orderBy: { createdAt: 'asc' } },
};

/* --------------------------- Simulasi waktu --------------------------- */
async function getSimOffsetDays() {
  const row = await prisma.setting.findUnique({ where: { key: SIM_KEY } });
  return row ? parseInt(row.value, 10) || 0 : 0;
}
async function setSimOffsetDays(days) {
  const value = String(Math.max(0, days));
  await prisma.setting.upsert({ where: { key: SIM_KEY }, update: { value }, create: { key: SIM_KEY, value } });
  return Math.max(0, days);
}
async function effectiveNowMs() {
  const offset = await getSimOffsetDays();
  return Date.now() + offset * DAY_MS;
}

/* ----------------------- Refund otomatis terlambat ----------------------- */

/** Refund satu pesanan (dalam transaksi). Mengembalikan true bila benar-benar diproses. */
async function refundOrder(tx, order) {
  // Transisi AMAN & idempoten: hanya berhasil bila status masih eligible.
  const moved = await tx.order.updateMany({
    where: { id: order.id, status: { in: REFUND_ELIGIBLE_STATUSES } },
    data: { status: ORDER_STATUS.RETURNED },
  });
  if (moved.count !== 1) return false; // sudah ditangani proses lain

  // Kembalikan dana ke dompet pembeli + catat transaksi REFUND.
  const wallet = await tx.wallet.findUnique({ where: { userId: order.buyerId } });
  if (wallet) {
    const updated = await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: { increment: order.total } },
    });
    await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: 'REFUND',
        amount: order.total,
        balanceAfter: updated.balance,
        description: `Refund otomatis pesanan #${order.id} (melewati SLA)`,
        orderId: order.id,
      },
    });
  }

  // Pulihkan stok sesuai item (sekali, karena transisi hanya terjadi sekali).
  const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
  for (const it of items) {
    if (it.productId) {
      await tx.product.update({ where: { id: it.productId }, data: { stock: { increment: it.quantity } } });
    }
  }

  // Jejak status.
  await tx.orderStatusHistory.create({
    data: { orderId: order.id, status: ORDER_STATUS.RETURNED, note: 'Pengembalian otomatis: pesanan melewati SLA pengiriman.' },
  });
  return true;
}

/** Sweep: refund semua pesanan berjalan yang sudah melewati SLA pada waktu efektif. */
async function runOverdueSweep() {
  const nowMs = await effectiveNowMs();
  const candidates = await prisma.order.findMany({ where: { status: { in: REFUND_ELIGIBLE_STATUSES } } });
  const late = candidates.filter((o) => nowMs > slaDeadlineMs(o));

  const processed = [];
  for (const order of late) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await prisma.$transaction((tx) => refundOrder(tx, order));
    if (ok) processed.push({ id: order.id, total: order.total, shippingMethod: order.shippingMethod });
  }
  return { processedCount: processed.length, processed };
}

async function advanceDay() {
  const current = await getSimOffsetDays();
  const offsetDays = await setSimOffsetDays(current + 1);
  const sweep = await runOverdueSweep();
  return { offsetDays, virtualNow: new Date(Date.now() + offsetDays * DAY_MS), ...sweep };
}

async function resetSim() {
  await setSimOffsetDays(0);
  return { offsetDays: 0, virtualNow: new Date() };
}

async function getSimState() {
  const offsetDays = await getSimOffsetDays();
  return { offsetDays, virtualNow: new Date(Date.now() + offsetDays * DAY_MS), slaDays: SLA_DAYS };
}

/* ----------------------------- Pemantauan ----------------------------- */
async function getMonitoring() {
  const [userCount, storeCount, productCount, orderCount, voucherCount, promoCount] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.product.count(),
    prisma.order.count(),
    prisma.voucher.count(),
    prisma.promo.count(),
  ]);

  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, include: ADMIN_ORDER_INCLUDE });
  const ordersByStatus = {};
  for (const o of orders) ordersByStatus[o.status] = (ordersByStatus[o.status] || 0) + 1;

  const nowMs = await effectiveNowMs();
  const lateOrders = orders.filter((o) => REFUND_ELIGIBLE_STATUSES.includes(o.status) && nowMs > slaDeadlineMs(o));

  const activeDeliveries = orders.filter((o) => o.status === ORDER_STATUS.SHIPPING).length;
  const completedDeliveries = orders.filter((o) => o.status === ORDER_STATUS.DONE).length;

  const stores = await prisma.store.findMany({
    include: { owner: { select: { username: true } }, _count: { select: { products: true } } },
    orderBy: { name: 'asc' },
  });
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: { roles: { include: { role: true } } },
  });

  const offsetDays = await getSimOffsetDays();

  return {
    counts: {
      users: userCount,
      stores: storeCount,
      products: productCount,
      orders: orderCount,
      vouchers: voucherCount,
      promos: promoCount,
      activeDeliveries,
      completedDeliveries,
      lateOrders: lateOrders.length,
    },
    ordersByStatus,
    lateOrders: lateOrders.map((o) => toOrderDto(o, { includeBuyer: true, includeDriver: true })),
    recentOrders: orders.slice(0, 10).map((o) => toOrderDto(o, { includeBuyer: true, includeDriver: true })),
    stores: stores.map((s) => ({ id: s.id, name: s.name, owner: s.owner?.username, productCount: s._count.products })),
    users: users.map((u) => ({ id: u.id, username: u.username, isAdmin: u.isAdmin, roles: u.roles.map((ur) => ur.role.name) })),
    sim: { offsetDays, virtualNow: new Date(nowMs), slaDays: SLA_DAYS },
  };
}

module.exports = {
  getMonitoring,
  getSimState,
  advanceDay,
  runOverdueSweep,
  resetSim,
};

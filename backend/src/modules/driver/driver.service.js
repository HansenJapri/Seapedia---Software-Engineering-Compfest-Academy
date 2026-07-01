/**
 * Service Pengemudi (Level 5) — pekerjaan pengiriman.
 *
 * Aturan inti:
 *  - Pekerjaan tersedia HANYA pesanan berstatus "Menunggu Pengirim" yang belum diambil
 *    (driverId null). Pesanan "Sedang Dikemas" TIDAK terlihat oleh pengemudi.
 *  - AMBIL pekerjaan: atomik (updateMany berkondisi status + driverId null) → cegah double-take/race;
 *    satu pesanan hanya satu pengemudi aktif. Status menjadi "Sedang Dikirim".
 *  - SELESAIKAN: status menjadi "Pesanan Selesai", penghasilan pengemudi dihitung (80% ongkir).
 *  - Setiap perubahan dicatat di riwayat status (berstempel waktu) → Pembeli & Penjual dapat melacak.
 */
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { ORDER_STATUS, computeDriverEarning } = require('../../constants/orders');
const { toOrderDto } = require('../buyer/order.service');

const DRIVER_INCLUDE = {
  items: true,
  statusHistory: { orderBy: { createdAt: 'asc' } },
  buyer: { select: { id: true, fullName: true, username: true } },
  driver: { select: { id: true, fullName: true, username: true } },
  store: { select: { id: true, name: true } },
};

/** DTO pekerjaan: order + estimasi/realisasi penghasilan pengemudi. */
function toJobDto(order) {
  const dto = toOrderDto(order, { includeBuyer: true, includeDriver: true });
  dto.estimatedEarning = computeDriverEarning(order.shippingCost);
  return dto;
}

async function listAvailableJobs() {
  const orders = await prisma.order.findMany({
    where: { status: ORDER_STATUS.WAITING_COURIER, driverId: null },
    orderBy: { createdAt: 'asc' },
    include: DRIVER_INCLUDE,
  });
  return orders.map(toJobDto);
}

/** Detail pekerjaan: hanya bila tersedia (Menunggu Pengirim & belum diambil) ATAU milik pengemudi ini. */
async function getJobDetail(driverId, orderId) {
  const id = Number(orderId);
  if (!Number.isInteger(id)) throw ApiError.notFound('Pekerjaan tidak ditemukan.');
  const order = await prisma.order.findFirst({
    where: {
      id,
      OR: [{ status: ORDER_STATUS.WAITING_COURIER, driverId: null }, { driverId }],
    },
    include: DRIVER_INCLUDE,
  });
  if (!order) throw ApiError.notFound('Pekerjaan tidak ditemukan atau sudah diambil pengemudi lain.');
  return toJobDto(order);
}

async function takeJob(driverId, orderId) {
  const id = Number(orderId);
  if (!Number.isInteger(id)) throw ApiError.notFound('Pekerjaan tidak ditemukan.');

  const order = await prisma.$transaction(async (tx) => {
    // Klaim AMAN — hanya berhasil bila masih Menunggu Pengirim & belum ada pengemudi.
    const claim = await tx.order.updateMany({
      where: { id, status: ORDER_STATUS.WAITING_COURIER, driverId: null },
      data: { status: ORDER_STATUS.SHIPPING, driverId },
    });
    if (claim.count !== 1) {
      throw ApiError.conflict('Pekerjaan tidak tersedia atau sudah diambil pengemudi lain.');
    }
    await tx.orderStatusHistory.create({
      data: { orderId: id, status: ORDER_STATUS.SHIPPING, note: 'Pengemudi mengambil pesanan; sedang dikirim.' },
    });
    return id;
  });

  return getJobDetail(driverId, order);
}

async function completeJob(driverId, orderId) {
  const id = Number(orderId);
  if (!Number.isInteger(id)) throw ApiError.notFound('Pekerjaan tidak ditemukan.');

  const existing = await prisma.order.findFirst({ where: { id, driverId } });
  if (!existing) throw ApiError.notFound('Pekerjaan tidak ditemukan.');
  if (existing.status !== ORDER_STATUS.SHIPPING) {
    throw ApiError.badRequest(`Pesanan tidak dapat diselesaikan dari status "${existing.status}".`);
  }

  const earning = computeDriverEarning(existing.shippingCost);
  await prisma.$transaction(async (tx) => {
    const done = await tx.order.updateMany({
      where: { id, driverId, status: ORDER_STATUS.SHIPPING },
      data: { status: ORDER_STATUS.DONE, driverEarning: earning },
    });
    if (done.count !== 1) throw ApiError.badRequest('Status pesanan berubah. Silakan muat ulang.');
    await tx.orderStatusHistory.create({
      data: { orderId: id, status: ORDER_STATUS.DONE, note: 'Pengiriman selesai dikonfirmasi pengemudi.' },
    });
  });

  return getJobDetail(driverId, id);
}

async function listActive(driverId) {
  const orders = await prisma.order.findMany({
    where: { driverId, status: ORDER_STATUS.SHIPPING },
    orderBy: { updatedAt: 'desc' },
    include: DRIVER_INCLUDE,
  });
  return orders.map(toJobDto);
}

async function listHistory(driverId) {
  const orders = await prisma.order.findMany({
    where: { driverId, status: ORDER_STATUS.DONE },
    orderBy: { updatedAt: 'desc' },
    include: DRIVER_INCLUDE,
  });
  return orders.map(toJobDto);
}

/** Penghasilan pengemudi = Σ driverEarning pesanan selesai; plus jumlah aktif & selesai. */
async function getReport(driverId) {
  const deliveries = await prisma.order.findMany({ where: { driverId } });
  let totalEarning = 0;
  let completed = 0;
  let active = 0;
  for (const o of deliveries) {
    if (o.status === ORDER_STATUS.DONE) {
      totalEarning += o.driverEarning;
      completed += 1;
    } else if (o.status === ORDER_STATUS.SHIPPING) {
      active += 1;
    }
  }
  return { totalEarning, completed, active, totalJobs: deliveries.length };
}

module.exports = {
  listAvailableJobs,
  getJobDetail,
  takeJob,
  completeJob,
  listActive,
  listHistory,
  getReport,
};

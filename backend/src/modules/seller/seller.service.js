/**
 * Service Penjual (Level 2) — logika bisnis toko & produk milik penjual.
 *
 * Prinsip keamanan: SEMUA operasi di-scope ke pemilik (ownerId = userId sesi).
 * Penjual hanya bisa melihat/mengubah/menghapus toko & produk MILIKNYA. Resource
 * yang bukan miliknya diperlakukan sebagai 404 (mencegah kebocoran keberadaan / IDOR).
 */
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { toOrderDto } = require('../buyer/order.service');

// Pesanan masuk untuk penjual menyertakan info pembeli + riwayat status.
const SELLER_ORDER_INCLUDE = {
  items: true,
  statusHistory: { orderBy: { createdAt: 'asc' } },
  buyer: { select: { id: true, fullName: true, username: true } },
  store: { select: { id: true, name: true } },
};

function toStoreDto(store) {
  if (!store) return null;
  return {
    id: store.id,
    name: store.name,
    description: store.description,
    createdAt: store.createdAt,
    updatedAt: store.updatedAt,
  };
}

function toProductDto(p) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    stock: p.stock,
    imageColor: p.imageColor,
    storeId: p.storeId,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

/* ----------------------------- TOKO ----------------------------- */

async function getMyStore(userId) {
  const store = await prisma.store.findUnique({ where: { ownerId: userId } });
  return toStoreDto(store);
}

async function createStore(userId, { name, description }) {
  const existingOwn = await prisma.store.findUnique({ where: { ownerId: userId } });
  if (existingOwn) throw ApiError.badRequest('Anda sudah memiliki toko. Satu penjual satu toko.');

  const clash = await prisma.store.findUnique({ where: { name } });
  if (clash) throw ApiError.conflict('Nama toko sudah digunakan.');

  const store = await prisma.store.create({
    data: { name, description: description ?? null, ownerId: userId },
  });
  return toStoreDto(store);
}

async function updateStore(userId, { name, description }) {
  const store = await prisma.store.findUnique({ where: { ownerId: userId } });
  if (!store) throw ApiError.notFound('Anda belum memiliki toko.');

  if (name !== undefined && name !== store.name) {
    const clash = await prisma.store.findUnique({ where: { name } });
    if (clash) throw ApiError.conflict('Nama toko sudah digunakan.');
  }

  const updated = await prisma.store.update({
    where: { id: store.id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(description !== undefined ? { description } : {}),
    },
  });
  return toStoreDto(updated);
}

/* ---------------------------- PRODUK ---------------------------- */

async function requireMyStore(userId) {
  const store = await prisma.store.findUnique({ where: { ownerId: userId } });
  if (!store) throw ApiError.badRequest('Buat toko terlebih dahulu sebelum mengelola produk.');
  return store;
}

async function listMyProducts(userId) {
  const store = await prisma.store.findUnique({
    where: { ownerId: userId },
    include: { products: { orderBy: { createdAt: 'desc' } } },
  });
  if (!store) return { store: null, products: [] };
  return { store: toStoreDto(store), products: store.products.map(toProductDto) };
}

/** Ambil produk HANYA bila dimiliki user (lewat relasi store.ownerId). */
async function findOwnedProduct(userId, productId) {
  const id = Number(productId);
  if (!Number.isInteger(id)) return null;
  return prisma.product.findFirst({ where: { id, store: { ownerId: userId } } });
}

async function createProduct(userId, data) {
  const store = await requireMyStore(userId);
  const product = await prisma.product.create({
    data: {
      name: data.name,
      description: data.description ?? null,
      price: data.price,
      stock: data.stock,
      imageColor: data.imageColor ?? null,
      storeId: store.id,
    },
  });
  return toProductDto(product);
}

async function updateProduct(userId, productId, data) {
  const existing = await findOwnedProduct(userId, productId);
  if (!existing) throw ApiError.notFound('Produk tidak ditemukan.');

  const updated = await prisma.product.update({
    where: { id: existing.id },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.price !== undefined ? { price: data.price } : {}),
      ...(data.stock !== undefined ? { stock: data.stock } : {}),
      ...(data.imageColor !== undefined ? { imageColor: data.imageColor } : {}),
    },
  });
  return toProductDto(updated);
}

async function deleteProduct(userId, productId) {
  const existing = await findOwnedProduct(userId, productId);
  if (!existing) throw ApiError.notFound('Produk tidak ditemukan.');
  await prisma.product.delete({ where: { id: existing.id } });
  return { id: existing.id };
}

/* ------------------------ PESANAN MASUK (Level 3) ------------------------ */

async function getIncomingOrders(userId) {
  const store = await prisma.store.findUnique({ where: { ownerId: userId } });
  if (!store) return { store: null, orders: [] };
  const orders = await prisma.order.findMany({
    where: { storeId: store.id },
    orderBy: { createdAt: 'desc' },
    include: SELLER_ORDER_INCLUDE,
  });
  return {
    store: { id: store.id, name: store.name },
    orders: orders.map((o) => toOrderDto(o, { includeBuyer: true })),
  };
}

async function getIncomingOrderDetail(userId, orderId) {
  const id = Number(orderId);
  if (!Number.isInteger(id)) throw ApiError.notFound('Pesanan tidak ditemukan.');
  // Scope ke toko milik penjual (anti-IDOR).
  const order = await prisma.order.findFirst({
    where: { id, store: { ownerId: userId } },
    include: SELLER_ORDER_INCLUDE,
  });
  if (!order) throw ApiError.notFound('Pesanan tidak ditemukan.');
  return toOrderDto(order, { includeBuyer: true });
}

module.exports = {
  getMyStore,
  createStore,
  updateStore,
  listMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getIncomingOrders,
  getIncomingOrderDetail,
};

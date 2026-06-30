/**
 * Service toko PUBLIK (Level 2). Tamu boleh melihat ringkasan toko & produknya.
 */
const prisma = require('../../config/prisma');
const { toPublicProduct } = require('../products/product.service');

function toPublicStoreSummary(store) {
  return {
    id: store.id,
    name: store.name,
    description: store.description,
    productCount: store._count ? store._count.products : undefined,
    createdAt: store.createdAt,
  };
}

async function listStores() {
  const stores = await prisma.store.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } },
  });
  return stores.map(toPublicStoreSummary);
}

async function getStoreById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return null;
  const store = await prisma.store.findUnique({
    where: { id: numericId },
    include: {
      products: {
        orderBy: { createdAt: 'desc' },
        include: { store: { select: { id: true, name: true } } },
      },
    },
  });
  if (!store) return null;
  return {
    id: store.id,
    name: store.name,
    description: store.description,
    createdAt: store.createdAt,
    products: store.products.map(toPublicProduct),
  };
}

module.exports = { listStores, getStoreById };

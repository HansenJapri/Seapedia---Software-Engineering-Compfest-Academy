/**
 * Service katalog produk publik.
 * Level 2: sumber data berpindah dari dummy ke tabel `products` (Prisma) TANPA mengubah
 * kontrak endpoint publik (prinsip Open/Closed) — frontend katalog tidak perlu berubah.
 */
const prisma = require('../../config/prisma');

/** DTO publik produk: bentuk sama seperti Level 1 (id, name, price, stock, store, ...). */
function toPublicProduct(p) {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    stock: p.stock,
    description: p.description,
    imageColor: p.imageColor,
    store: p.store ? { id: p.store.id, name: p.store.name } : null,
  };
}

async function listProducts() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: { store: { select: { id: true, name: true } } },
  });
  return products.map(toPublicProduct);
}

async function getProductById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return null;
  const product = await prisma.product.findUnique({
    where: { id: numericId },
    include: { store: { select: { id: true, name: true } } },
  });
  return product ? toPublicProduct(product) : null;
}

module.exports = { listProducts, getProductById, toPublicProduct };

/**
 * Service katalog produk publik.
 * Level 1: bersumber dari data dummy. Level 2: ganti sumber ke tabel `products`
 * tanpa mengubah kontrak endpoint (Open/Closed). Sengaja async agar siap untuk DB.
 */
const { dummyProducts } = require('../../data/dummyProducts');

async function listProducts() {
  return dummyProducts;
}

async function getProductById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) return null;
  return dummyProducts.find((p) => p.id === numericId) || null;
}

module.exports = { listProducts, getProductById };

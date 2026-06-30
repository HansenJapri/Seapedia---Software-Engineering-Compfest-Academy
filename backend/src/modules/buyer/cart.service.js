/**
 * Service keranjang pembeli (Level 3) dengan aturan PEMBAYARAN SATU TOKO.
 *
 * Satu keranjang per pembeli. Keranjang menyimpan `storeId` toko aktif; menambah produk
 * dari toko berbeda DITOLAK (409) sampai keranjang dikosongkan. Aturan ini tampak di UI
 * dan didokumentasikan di README.
 */
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');

async function getOrCreateCart(userId) {
  let cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) cart = await prisma.cart.create({ data: { userId } });
  return cart;
}

function buildCartDto(cart) {
  const items = (cart.items || []).map((it) => {
    const price = it.product?.price ?? 0;
    return {
      productId: it.productId,
      name: it.product?.name ?? '(produk dihapus)',
      price,
      imageColor: it.product?.imageColor ?? null,
      stock: it.product?.stock ?? 0,
      quantity: it.quantity,
      lineTotal: price * it.quantity,
      exceedsStock: it.quantity > (it.product?.stock ?? 0),
    };
  });
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return {
    storeId: cart.storeId ?? null,
    store: cart.store ? { id: cart.store.id, name: cart.store.name } : null,
    items,
    subtotal,
    itemCount,
  };
}

async function getCart(userId) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      store: true,
      items: { include: { product: true }, orderBy: { createdAt: 'asc' } },
    },
  });
  if (!cart) return { storeId: null, store: null, items: [], subtotal: 0, itemCount: 0 };
  return buildCartDto(cart);
}

async function addItem(userId, productId, quantity) {
  const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
  if (!product) throw ApiError.notFound('Produk tidak ditemukan.');

  const cart = await prisma.cart.findUnique({ where: { userId }, include: { items: true } });
  const activeCart = cart || (await getOrCreateCart(userId));
  const currentItems = cart?.items || [];

  // PEMBAYARAN SATU TOKO.
  if (activeCart.storeId && activeCart.storeId !== product.storeId && currentItems.length > 0) {
    throw ApiError.conflict(
      'Keranjang hanya boleh berisi produk dari satu toko. Kosongkan keranjang untuk menambah produk dari toko lain.',
    );
  }

  const existing = currentItems.find((i) => i.productId === product.id);
  const newQty = (existing?.quantity || 0) + quantity;
  if (newQty > product.stock) {
    throw ApiError.badRequest(`Stok tidak mencukupi. Tersisa ${product.stock}.`);
  }

  if (existing) {
    await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: newQty } });
  } else {
    await prisma.cartItem.create({
      data: { cartId: activeCart.id, productId: product.id, quantity },
    });
  }
  // Tandai/segarkan toko aktif keranjang.
  await prisma.cart.update({ where: { id: activeCart.id }, data: { storeId: product.storeId } });

  return getCart(userId);
}

async function updateItem(userId, productId, quantity) {
  const cart = await prisma.cart.findUnique({ where: { userId }, include: { items: true } });
  if (!cart) throw ApiError.notFound('Keranjang kosong.');
  const item = cart.items.find((i) => i.productId === Number(productId));
  if (!item) throw ApiError.notFound('Item tidak ada di keranjang.');

  const product = await prisma.product.findUnique({ where: { id: item.productId } });
  if (!product) throw ApiError.notFound('Produk tidak ditemukan.');
  if (quantity > product.stock) throw ApiError.badRequest(`Stok tidak mencukupi. Tersisa ${product.stock}.`);

  await prisma.cartItem.update({ where: { id: item.id }, data: { quantity } });
  return getCart(userId);
}

async function removeItem(userId, productId) {
  const cart = await prisma.cart.findUnique({ where: { userId }, include: { items: true } });
  if (!cart) throw ApiError.notFound('Keranjang kosong.');
  const item = cart.items.find((i) => i.productId === Number(productId));
  if (!item) throw ApiError.notFound('Item tidak ada di keranjang.');

  await prisma.cartItem.delete({ where: { id: item.id } });
  // Bila keranjang jadi kosong, lepaskan toko aktif.
  const remaining = cart.items.length - 1;
  if (remaining <= 0) await prisma.cart.update({ where: { id: cart.id }, data: { storeId: null } });
  return getCart(userId);
}

async function clearCart(userId) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    await prisma.cart.update({ where: { id: cart.id }, data: { storeId: null } });
  }
  return getCart(userId);
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };

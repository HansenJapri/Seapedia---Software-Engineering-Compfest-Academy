/**
 * Service pesanan & checkout pembeli (Level 3).
 *
 * Checkout bersifat ATOMIK (prisma.$transaction):
 *  - Validasi keranjang (tidak kosong, satu toko) & stok.
 *  - Pengurangan stok AMAN (updateMany berbasis kondisi `stock >= qty` → tidak pernah negatif).
 *  - Pemotongan saldo AMAN (kondisi `balance >= total` → tolak bila tidak cukup).
 *  - Buat pesanan (status awal "Sedang Dikemas") + item snapshot + riwayat status.
 *  - Catat transaksi dompet (PURCHASE) & kosongkan keranjang.
 */
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const {
  ORDER_STATUS,
  SHIPPING_METHODS,
  computeOrderTotals,
} = require('../../constants/orders');
const { getOrCreateWallet } = require('./wallet.service');
const { evaluateDiscounts } = require('../discounts/discount.service');

function toOrderDto(order, { includeBuyer = false, includeDriver = false } = {}) {
  return {
    id: order.id,
    status: order.status,
    subtotal: order.subtotal,
    discount: order.discount,
    discountInfo: order.discountInfo,
    shippingMethod: order.shippingMethod,
    shippingCost: order.shippingCost,
    tax: order.tax,
    total: order.total,
    driverEarning: order.driverEarning,
    recipientName: order.recipientName,
    phone: order.phone,
    shippingAddress: order.shippingAddress,
    store: order.store ? { id: order.store.id, name: order.store.name } : undefined,
    buyer: includeBuyer && order.buyer ? { id: order.buyer.id, fullName: order.buyer.fullName, username: order.buyer.username } : undefined,
    driver: includeDriver && order.driver ? { id: order.driver.id, fullName: order.driver.fullName, username: order.driver.username } : undefined,
    items: (order.items || []).map((it) => ({
      productId: it.productId,
      productName: it.productName,
      price: it.price,
      quantity: it.quantity,
      subtotal: it.subtotal,
    })),
    itemCount: (order.items || []).reduce((s, it) => s + it.quantity, 0),
    statusHistory: (order.statusHistory || []).map((h) => ({
      status: h.status,
      note: h.note,
      createdAt: h.createdAt,
    })),
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

const ORDER_INCLUDE = {
  store: { select: { id: true, name: true } },
  driver: { select: { id: true, fullName: true, username: true } },
  items: true,
  statusHistory: { orderBy: { createdAt: 'asc' } },
};

/** Ringkasan biaya checkout TANPA membuat pesanan (untuk konfirmasi sebelum bayar). */
async function previewCheckout(userId, { shippingMethod, addressId, voucherCode, promoCode }) {
  const ship = SHIPPING_METHODS[shippingMethod];
  if (!ship) throw ApiError.badRequest('Metode pengiriman tidak valid.');

  const address = await prisma.address.findFirst({ where: { id: Number(addressId), userId } });
  if (!address) throw ApiError.notFound('Alamat pengiriman tidak ditemukan.');

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { store: true, items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) throw ApiError.badRequest('Keranjang kosong.');

  let subtotal = 0;
  for (const item of cart.items) {
    if (!item.product) throw ApiError.badRequest('Ada produk yang sudah tidak tersedia di keranjang.');
    subtotal += item.product.price * item.quantity;
  }

  // Diskon (Level 4) — divalidasi; bila kode tidak valid, error dilempar ke pemanggil.
  const { discount, applied } = await evaluateDiscounts({ voucherCode, promoCode }, subtotal);
  const totals = computeOrderTotals(subtotal, ship.cost, discount);
  const wallet = await getOrCreateWallet(userId);

  return {
    store: cart.store ? { id: cart.store.id, name: cart.store.name } : null,
    items: cart.items.map((it) => ({
      productId: it.productId,
      name: it.product.name,
      price: it.product.price,
      quantity: it.quantity,
      lineTotal: it.product.price * it.quantity,
    })),
    shippingMethod: ship.code,
    ...totals,
    appliedDiscounts: applied, // [{ kind, code, amount, label }]
    walletBalance: wallet.balance,
    sufficientBalance: wallet.balance >= totals.total,
    address: {
      id: address.id,
      recipientName: address.recipientName,
      phone: address.phone,
      fullAddress: address.fullAddress,
      city: address.city,
      postalCode: address.postalCode,
    },
  };
}

/** Checkout: membuat pesanan satu toko secara atomik (termasuk diskon Level 4). */
async function checkout(userId, { shippingMethod, addressId, voucherCode, promoCode }) {
  const ship = SHIPPING_METHODS[shippingMethod];
  if (!ship) throw ApiError.badRequest('Metode pengiriman tidak valid.');

  const address = await prisma.address.findFirst({ where: { id: Number(addressId), userId } });
  if (!address) throw ApiError.notFound('Alamat pengiriman tidak ditemukan.');

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) throw ApiError.badRequest('Keranjang kosong.');

  const storeId = cart.storeId ?? cart.items[0].product?.storeId;
  if (!storeId) throw ApiError.badRequest('Toko keranjang tidak valid.');

  // Hitung subtotal dari harga produk terkini + validasi stok awal (cek cepat).
  let subtotal = 0;
  for (const item of cart.items) {
    if (!item.product) throw ApiError.badRequest('Ada produk yang sudah tidak tersedia di keranjang.');
    if (item.product.stock < item.quantity) {
      throw ApiError.badRequest(`Stok "${item.product.name}" tidak mencukupi (tersisa ${item.product.stock}).`);
    }
    subtotal += item.product.price * item.quantity;
  }

  // Diskon (Level 4) — validasi voucher/promo terhadap subtotal.
  const { discount, applied, voucher } = await evaluateDiscounts({ voucherCode, promoCode }, subtotal);
  const discountInfo = applied.length
    ? applied.map((a) => `${a.label} (-Rp${a.amount})`).join(', ')
    : null;

  const totals = computeOrderTotals(subtotal, ship.cost, discount);
  const wallet = await getOrCreateWallet(userId);
  if (wallet.balance < totals.total) {
    throw ApiError.badRequest('Saldo dompet tidak cukup untuk menyelesaikan checkout.');
  }

  const shippingAddress = `${address.fullAddress}, ${address.city}${address.postalCode ? ' ' + address.postalCode : ''}`;

  const orderId = await prisma.$transaction(async (tx) => {
    // Pengurangan stok AMAN — kondisi stock>=qty mencegah stok negatif & menangani race.
    for (const item of cart.items) {
      const dec = await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
      if (dec.count !== 1) {
        throw ApiError.badRequest(`Stok "${item.product.name}" berubah saat checkout. Silakan ulangi.`);
      }
    }

    // Klaim kuota voucher AMAN — kondisi usedCount<maxUses (cegah pemakaian melebihi kuota / race).
    if (voucher) {
      const claim = await tx.voucher.updateMany({
        where: { id: voucher.id, usedCount: { lt: voucher.maxUses } },
        data: { usedCount: { increment: 1 } },
      });
      if (claim.count !== 1) throw ApiError.badRequest(`Kuota voucher "${voucher.code}" sudah habis.`);
    }

    // Pemotongan saldo AMAN — kondisi balance>=total.
    const pay = await tx.wallet.updateMany({
      where: { id: wallet.id, balance: { gte: totals.total } },
      data: { balance: { decrement: totals.total } },
    });
    if (pay.count !== 1) throw ApiError.badRequest('Saldo berubah saat checkout. Silakan ulangi.');
    const updatedWallet = await tx.wallet.findUnique({ where: { id: wallet.id } });

    const order = await tx.order.create({
      data: {
        buyerId: userId,
        storeId,
        status: ORDER_STATUS.PACKING,
        subtotal: totals.subtotal,
        discount: totals.discount,
        discountInfo,
        shippingMethod: ship.code,
        shippingCost: totals.shippingCost,
        tax: totals.tax,
        total: totals.total,
        recipientName: address.recipientName,
        phone: address.phone,
        shippingAddress,
        items: {
          create: cart.items.map((it) => ({
            productId: it.productId,
            productName: it.product.name,
            price: it.product.price,
            quantity: it.quantity,
            subtotal: it.product.price * it.quantity,
          })),
        },
        statusHistory: { create: { status: ORDER_STATUS.PACKING, note: 'Pesanan dibuat dan menunggu dikemas penjual.' } },
      },
    });

    await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: 'PURCHASE',
        amount: -totals.total,
        balanceAfter: updatedWallet.balance,
        description: `Pembayaran pesanan #${order.id}`,
        orderId: order.id,
      },
    });

    // Kosongkan keranjang.
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({ where: { id: cart.id }, data: { storeId: null } });

    return order.id;
  });

  return getOrderDetail(userId, orderId);
}

async function listOrders(userId) {
  const orders = await prisma.order.findMany({
    where: { buyerId: userId },
    orderBy: { createdAt: 'desc' },
    include: ORDER_INCLUDE,
  });
  return orders.map((o) => toOrderDto(o, { includeDriver: true }));
}

async function getOrderDetail(userId, orderId) {
  const id = Number(orderId);
  if (!Number.isInteger(id)) throw ApiError.notFound('Pesanan tidak ditemukan.');
  const order = await prisma.order.findFirst({
    where: { id, buyerId: userId }, // scope ke pembeli (anti-IDOR)
    include: ORDER_INCLUDE,
  });
  if (!order) throw ApiError.notFound('Pesanan tidak ditemukan.');
  return toOrderDto(order, { includeDriver: true });
}

/**
 * Laporan pengeluaran pembeli (Level 4).
 * Pengeluaran = jumlah `total` pesanan yang BUKAN "Dikembalikan" (yang benar-benar dibayar).
 */
async function getSpendingReport(userId) {
  const orders = await prisma.order.findMany({ where: { buyerId: userId } });
  const byStatus = {};
  let totalSpent = 0;
  let totalDiscount = 0;
  let countedOrders = 0;
  for (const o of orders) {
    byStatus[o.status] = (byStatus[o.status] || 0) + 1;
    if (o.status !== ORDER_STATUS.RETURNED) {
      totalSpent += o.total;
      totalDiscount += o.discount;
      countedOrders += 1;
    }
  }
  return { totalSpent, totalDiscount, orderCount: countedOrders, totalOrders: orders.length, byStatus };
}

module.exports = {
  previewCheckout,
  checkout,
  listOrders,
  getOrderDetail,
  getSpendingReport,
  toOrderDto,
  ORDER_INCLUDE,
};

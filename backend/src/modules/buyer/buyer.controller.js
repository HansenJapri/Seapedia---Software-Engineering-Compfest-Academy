/**
 * Controller pembeli (Level 3): dompet, alamat, keranjang, checkout, pesanan.
 * Tipis — userId selalu dari sesi (req.currentUser.id). Otorisasi peran aktif 'Pembeli'
 * ditegakkan di lapisan rute.
 */
const walletService = require('./wallet.service');
const addressService = require('./address.service');
const cartService = require('./cart.service');
const orderService = require('./order.service');

const uid = (req) => req.currentUser.id;

/* -------- Dompet -------- */
async function getWallet(req, res, next) {
  try {
    res.json({ success: true, data: await walletService.getWallet(uid(req)) });
  } catch (e) {
    next(e);
  }
}
async function topUp(req, res, next) {
  try {
    const data = await walletService.topUp(uid(req), req.body.amount);
    res.status(201).json({ success: true, message: 'Top-up berhasil.', data });
  } catch (e) {
    next(e);
  }
}

/* -------- Alamat -------- */
async function listAddresses(req, res, next) {
  try {
    res.json({ success: true, data: await addressService.listAddresses(uid(req)) });
  } catch (e) {
    next(e);
  }
}
async function createAddress(req, res, next) {
  try {
    const data = await addressService.createAddress(uid(req), req.body);
    res.status(201).json({ success: true, message: 'Alamat ditambahkan.', data });
  } catch (e) {
    next(e);
  }
}
async function updateAddress(req, res, next) {
  try {
    const data = await addressService.updateAddress(uid(req), req.params.id, req.body);
    res.json({ success: true, message: 'Alamat diperbarui.', data });
  } catch (e) {
    next(e);
  }
}
async function deleteAddress(req, res, next) {
  try {
    const data = await addressService.deleteAddress(uid(req), req.params.id);
    res.json({ success: true, message: 'Alamat dihapus.', data });
  } catch (e) {
    next(e);
  }
}

/* -------- Keranjang -------- */
async function getCart(req, res, next) {
  try {
    res.json({ success: true, data: await cartService.getCart(uid(req)) });
  } catch (e) {
    next(e);
  }
}
async function addCartItem(req, res, next) {
  try {
    const data = await cartService.addItem(uid(req), req.body.productId, req.body.quantity);
    res.status(201).json({ success: true, message: 'Produk ditambahkan ke keranjang.', data });
  } catch (e) {
    next(e);
  }
}
async function updateCartItem(req, res, next) {
  try {
    const data = await cartService.updateItem(uid(req), req.params.productId, req.body.quantity);
    res.json({ success: true, message: 'Keranjang diperbarui.', data });
  } catch (e) {
    next(e);
  }
}
async function removeCartItem(req, res, next) {
  try {
    const data = await cartService.removeItem(uid(req), req.params.productId);
    res.json({ success: true, message: 'Item dihapus dari keranjang.', data });
  } catch (e) {
    next(e);
  }
}
async function clearCart(req, res, next) {
  try {
    const data = await cartService.clearCart(uid(req));
    res.json({ success: true, message: 'Keranjang dikosongkan.', data });
  } catch (e) {
    next(e);
  }
}

/* -------- Checkout & Pesanan -------- */
async function previewCheckout(req, res, next) {
  try {
    const data = await orderService.previewCheckout(uid(req), req.body);
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}
async function checkout(req, res, next) {
  try {
    const data = await orderService.checkout(uid(req), req.body);
    res.status(201).json({ success: true, message: 'Pesanan berhasil dibuat.', data });
  } catch (e) {
    next(e);
  }
}
async function listOrders(req, res, next) {
  try {
    res.json({ success: true, data: await orderService.listOrders(uid(req)) });
  } catch (e) {
    next(e);
  }
}
async function getOrder(req, res, next) {
  try {
    res.json({ success: true, data: await orderService.getOrderDetail(uid(req), req.params.id) });
  } catch (e) {
    next(e);
  }
}
async function spendingReport(req, res, next) {
  try {
    res.json({ success: true, data: await orderService.getSpendingReport(uid(req)) });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  getWallet,
  topUp,
  listAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
  previewCheckout,
  checkout,
  listOrders,
  getOrder,
  spendingReport,
};

/**
 * Controller Penjual (Level 2). Tipis: memanggil service dengan userId dari sesi.
 * Otorisasi peran aktif 'Penjual' ditegakkan di lapisan rute (requireActiveRole).
 */
const sellerService = require('./seller.service');

async function getStore(req, res, next) {
  try {
    const store = await sellerService.getMyStore(req.currentUser.id);
    res.json({ success: true, data: store }); // data null bila belum punya toko
  } catch (err) {
    next(err);
  }
}

async function createStore(req, res, next) {
  try {
    const store = await sellerService.createStore(req.currentUser.id, req.body);
    res.status(201).json({ success: true, message: 'Toko berhasil dibuat.', data: store });
  } catch (err) {
    next(err);
  }
}

async function updateStore(req, res, next) {
  try {
    const store = await sellerService.updateStore(req.currentUser.id, req.body);
    res.json({ success: true, message: 'Toko diperbarui.', data: store });
  } catch (err) {
    next(err);
  }
}

async function listProducts(req, res, next) {
  try {
    const data = await sellerService.listMyProducts(req.currentUser.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const product = await sellerService.createProduct(req.currentUser.id, req.body);
    res.status(201).json({ success: true, message: 'Produk ditambahkan.', data: product });
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await sellerService.updateProduct(req.currentUser.id, req.params.id, req.body);
    res.json({ success: true, message: 'Produk diperbarui.', data: product });
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const result = await sellerService.deleteProduct(req.currentUser.id, req.params.id);
    res.json({ success: true, message: 'Produk dihapus.', data: result });
  } catch (err) {
    next(err);
  }
}

async function listOrders(req, res, next) {
  try {
    const data = await sellerService.getIncomingOrders(req.currentUser.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getOrder(req, res, next) {
  try {
    const data = await sellerService.getIncomingOrderDetail(req.currentUser.id, req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function processOrder(req, res, next) {
  try {
    const data = await sellerService.processOrder(req.currentUser.id, req.params.id);
    res.json({ success: true, message: 'Pesanan diproses: Menunggu Pengirim.', data });
  } catch (err) {
    next(err);
  }
}

async function revenueReport(req, res, next) {
  try {
    const data = await sellerService.getRevenueReport(req.currentUser.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStore,
  createStore,
  updateStore,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  listOrders,
  getOrder,
  processOrder,
  revenueReport,
};

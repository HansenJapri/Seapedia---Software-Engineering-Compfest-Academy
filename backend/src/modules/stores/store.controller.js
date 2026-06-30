/** Controller toko publik (read-only untuk tamu). */
const storeService = require('./store.service');
const ApiError = require('../../utils/ApiError');

async function list(req, res, next) {
  try {
    const stores = await storeService.listStores();
    res.json({ success: true, data: stores });
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    const store = await storeService.getStoreById(req.params.id);
    if (!store) throw ApiError.notFound('Toko tidak ditemukan.');
    res.json({ success: true, data: store });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, detail };

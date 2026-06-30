/** Controller diskon: daftar publik (aktif) + operasi admin (buat/lihat). */
const discountService = require('./discount.service');

async function listActive(req, res, next) {
  try {
    res.json({ success: true, data: await discountService.listActiveDiscounts() });
  } catch (e) {
    next(e);
  }
}

async function createVoucher(req, res, next) {
  try {
    const data = await discountService.createVoucher(req.body);
    res.status(201).json({ success: true, message: 'Voucher dibuat.', data });
  } catch (e) {
    next(e);
  }
}
async function listVouchers(req, res, next) {
  try {
    res.json({ success: true, data: await discountService.listVouchers() });
  } catch (e) {
    next(e);
  }
}
async function createPromo(req, res, next) {
  try {
    const data = await discountService.createPromo(req.body);
    res.status(201).json({ success: true, message: 'Promo dibuat.', data });
  } catch (e) {
    next(e);
  }
}
async function listPromos(req, res, next) {
  try {
    res.json({ success: true, data: await discountService.listPromos() });
  } catch (e) {
    next(e);
  }
}

module.exports = { listActive, createVoucher, listVouchers, createPromo, listPromos };

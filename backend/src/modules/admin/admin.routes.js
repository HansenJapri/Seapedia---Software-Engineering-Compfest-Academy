/**
 * Rute Admin: /api/admin/* — khusus akun Admin (requireAdmin, diverifikasi di server).
 * Level 4: pembuatan Voucher/Promosi.
 * Level 6: manajemen voucher/promo lengkap, pemantauan pasar, simulasi waktu & refund otomatis.
 */
const router = require('express').Router();
const { requireAdmin } = require('../../middlewares/auth');
const { validateBody } = require('../../middlewares/validate');
const discountCtrl = require('../discounts/discount.controller');
const adminCtrl = require('./admin.controller');
const { createVoucherSchema, createPromoSchema } = require('../../validators/discount.validator');

router.use(requireAdmin);

// Voucher & Promo — manajemen lengkap (Level 4 + 6).
router.get('/vouchers', discountCtrl.listVouchers);
router.post('/vouchers', validateBody(createVoucherSchema), discountCtrl.createVoucher);
router.patch('/vouchers/:id', discountCtrl.setVoucherActive);
router.delete('/vouchers/:id', discountCtrl.deleteVoucher);
router.get('/promos', discountCtrl.listPromos);
router.post('/promos', validateBody(createPromoSchema), discountCtrl.createPromo);
router.patch('/promos/:id', discountCtrl.setPromoActive);
router.delete('/promos/:id', discountCtrl.deletePromo);

// Pemantauan pasar (Level 6).
router.get('/monitoring', adminCtrl.monitoring);

// Simulasi waktu & pengembalian otomatis pesanan terlambat (Level 6).
router.get('/simulate', adminCtrl.simState);
router.post('/simulate/advance-day', adminCtrl.advanceDay);
router.post('/simulate/run-overdue', adminCtrl.runOverdue);
router.post('/simulate/reset', adminCtrl.resetSim);

module.exports = router;

/**
 * Rute Admin: /api/admin/* — khusus akun Admin (requireAdmin, diverifikasi di server).
 * Level 4: pembuatan & pelihatan Voucher/Promosi. (Monitoring lengkap menyusul di Level 6.)
 */
const router = require('express').Router();
const { requireAdmin } = require('../../middlewares/auth');
const { validateBody } = require('../../middlewares/validate');
const discountCtrl = require('../discounts/discount.controller');
const { createVoucherSchema, createPromoSchema } = require('../../validators/discount.validator');

router.use(requireAdmin);

router.get('/vouchers', discountCtrl.listVouchers);
router.post('/vouchers', validateBody(createVoucherSchema), discountCtrl.createVoucher);
router.get('/promos', discountCtrl.listPromos);
router.post('/promos', validateBody(createPromoSchema), discountCtrl.createPromo);

module.exports = router;

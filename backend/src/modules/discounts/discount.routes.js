/** Rute diskon publik: /api/discounts — daftar voucher & promo yang masih berlaku. */
const router = require('express').Router();
const ctrl = require('./discount.controller');

router.get('/', ctrl.listActive);

module.exports = router;

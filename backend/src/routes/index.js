/** Agregator rute API. Semua dimount di bawah /api. */
const router = require('express').Router();
const { SHIPPING_METHODS, TAX_RATE } = require('../constants/orders');

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'SEAPEDIA API aktif.', data: { status: 'ok', time: new Date().toISOString() } });
});

// Metode pengiriman + tarif (publik) — dipakai saat checkout.
router.get('/shipping-methods', (req, res) => {
  res.json({ success: true, data: { methods: Object.values(SHIPPING_METHODS), taxRate: TAX_RATE } });
});

router.use('/auth', require('../modules/auth/auth.routes'));
router.use('/users', require('../modules/users/user.routes'));
router.use('/roles', require('../modules/roles/role.routes'));
router.use('/products', require('../modules/products/product.routes'));
router.use('/stores', require('../modules/stores/store.routes'));
router.use('/seller', require('../modules/seller/seller.routes'));
router.use('/buyer', require('../modules/buyer/buyer.routes'));
router.use('/driver', require('../modules/driver/driver.routes'));
router.use('/discounts', require('../modules/discounts/discount.routes'));
router.use('/admin', require('../modules/admin/admin.routes'));
router.use('/reviews', require('../modules/reviews/review.routes'));

module.exports = router;

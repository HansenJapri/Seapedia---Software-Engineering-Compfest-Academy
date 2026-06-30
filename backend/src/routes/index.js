/** Agregator rute API. Semua dimount di bawah /api. */
const router = require('express').Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'SEAPEDIA API aktif.', data: { status: 'ok', time: new Date().toISOString() } });
});

router.use('/auth', require('../modules/auth/auth.routes'));
router.use('/users', require('../modules/users/user.routes'));
router.use('/roles', require('../modules/roles/role.routes'));
router.use('/products', require('../modules/products/product.routes'));
router.use('/stores', require('../modules/stores/store.routes'));
router.use('/seller', require('../modules/seller/seller.routes'));
router.use('/reviews', require('../modules/reviews/review.routes'));

module.exports = router;

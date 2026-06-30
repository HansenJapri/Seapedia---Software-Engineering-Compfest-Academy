/** Rute katalog publik: /api/products (tamu boleh akses, read-only). */
const router = require('express').Router();
const ctrl = require('./product.controller');

router.get('/', ctrl.list);
router.get('/:id', ctrl.detail);

module.exports = router;

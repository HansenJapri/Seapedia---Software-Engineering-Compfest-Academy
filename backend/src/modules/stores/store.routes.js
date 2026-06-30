/** Rute toko publik: /api/stores (tamu boleh akses, read-only). */
const router = require('express').Router();
const ctrl = require('./store.controller');

router.get('/', ctrl.list);
router.get('/:id', ctrl.detail);

module.exports = router;

/**
 * Rute Penjual: /api/seller/* — SEMUA memerlukan login + PERAN AKTIF 'Penjual'
 * (diverifikasi di sisi server; mengubah rute frontend tidak menembus proteksi).
 */
const router = require('express').Router();
const ctrl = require('./seller.controller');
const { validateBody } = require('../../middlewares/validate');
const { requireAuth, requireActiveRole } = require('../../middlewares/auth');
const { createStoreSchema, updateStoreSchema } = require('../../validators/store.validator');
const { createProductSchema, updateProductSchema } = require('../../validators/product.validator');

// Gerbang otorisasi untuk seluruh sub-rute Penjual.
router.use(requireAuth, requireActiveRole('Penjual'));

// Toko milik penjual.
router.get('/store', ctrl.getStore);
router.post('/store', validateBody(createStoreSchema), ctrl.createStore);
router.patch('/store', validateBody(updateStoreSchema), ctrl.updateStore);

// Produk milik penjual (scoped ke toko sendiri).
router.get('/products', ctrl.listProducts);
router.post('/products', validateBody(createProductSchema), ctrl.createProduct);
router.patch('/products/:id', validateBody(updateProductSchema), ctrl.updateProduct);
router.delete('/products/:id', ctrl.deleteProduct);

// Laporan pendapatan penjual (Level 4).
router.get('/report', ctrl.revenueReport);

// Pesanan masuk untuk toko penjual.
router.get('/orders', ctrl.listOrders);
router.get('/orders/:id', ctrl.getOrder);
// Proses pesanan (Level 4): Sedang Dikemas -> Menunggu Pengirim.
router.post('/orders/:id/process', ctrl.processOrder);

module.exports = router;

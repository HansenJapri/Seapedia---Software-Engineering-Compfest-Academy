/**
 * Rute pembeli: /api/buyer/* — SEMUA memerlukan login + PERAN AKTIF 'Pembeli'
 * (diverifikasi di sisi server).
 */
const router = require('express').Router();
const ctrl = require('./buyer.controller');
const { validateBody } = require('../../middlewares/validate');
const { requireAuth, requireActiveRole } = require('../../middlewares/auth');
const { topupSchema } = require('../../validators/wallet.validator');
const { createAddressSchema, updateAddressSchema } = require('../../validators/address.validator');
const { addCartItemSchema, updateCartItemSchema } = require('../../validators/cart.validator');
const { checkoutSchema } = require('../../validators/checkout.validator');

router.use(requireAuth, requireActiveRole('Pembeli'));

// Dompet
router.get('/wallet', ctrl.getWallet);
router.post('/wallet/topup', validateBody(topupSchema), ctrl.topUp);

// Alamat
router.get('/addresses', ctrl.listAddresses);
router.post('/addresses', validateBody(createAddressSchema), ctrl.createAddress);
router.patch('/addresses/:id', validateBody(updateAddressSchema), ctrl.updateAddress);
router.delete('/addresses/:id', ctrl.deleteAddress);

// Keranjang
router.get('/cart', ctrl.getCart);
router.post('/cart/items', validateBody(addCartItemSchema), ctrl.addCartItem);
router.patch('/cart/items/:productId', validateBody(updateCartItemSchema), ctrl.updateCartItem);
router.delete('/cart/items/:productId', ctrl.removeCartItem);
router.delete('/cart', ctrl.clearCart);

// Checkout & Pesanan
router.post('/checkout/preview', validateBody(checkoutSchema), ctrl.previewCheckout);
router.post('/orders', validateBody(checkoutSchema), ctrl.checkout);
router.get('/orders', ctrl.listOrders);
router.get('/report', ctrl.spendingReport); // laporan pengeluaran (Level 4)
router.get('/orders/:id', ctrl.getOrder);

module.exports = router;

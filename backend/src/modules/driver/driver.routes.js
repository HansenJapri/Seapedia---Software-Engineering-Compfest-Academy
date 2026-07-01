/**
 * Rute Pengemudi: /api/driver/* — SEMUA memerlukan login + PERAN AKTIF 'Pengemudi'.
 */
const router = require('express').Router();
const ctrl = require('./driver.controller');
const { requireAuth, requireActiveRole } = require('../../middlewares/auth');

router.use(requireAuth, requireActiveRole('Pengemudi'));

router.get('/report', ctrl.report);
router.get('/active', ctrl.active);
router.get('/history', ctrl.history);
router.get('/jobs', ctrl.listJobs); // pekerjaan tersedia (Menunggu Pengirim, belum diambil)
router.get('/jobs/:id', ctrl.getJob);
router.post('/jobs/:id/take', ctrl.takeJob); // ambil -> Sedang Dikirim
router.post('/jobs/:id/complete', ctrl.completeJob); // selesai -> Pesanan Selesai

module.exports = router;

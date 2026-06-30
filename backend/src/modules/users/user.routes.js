/** Rute modul user: /api/users/* (privat, butuh login). */
const router = require('express').Router();
const ctrl = require('./user.controller');
const { requireAuth } = require('../../middlewares/auth');

router.get('/dashboard-summary', requireAuth, ctrl.dashboardSummary);

module.exports = router;

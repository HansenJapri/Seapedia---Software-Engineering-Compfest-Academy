/** Rute modul peran: /api/roles */
const router = require('express').Router();
const ctrl = require('./role.controller');

router.get('/', ctrl.list);

module.exports = router;

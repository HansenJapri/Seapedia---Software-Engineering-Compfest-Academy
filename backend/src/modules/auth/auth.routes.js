/** Rute modul otentikasi: /api/auth/* */
const router = require('express').Router();
const ctrl = require('./auth.controller');
const { validateBody } = require('../../middlewares/validate');
const { requireAuth } = require('../../middlewares/auth');
const { registerSchema, loginSchema, selectRoleSchema } = require('../../validators/auth.validator');

router.post('/register', validateBody(registerSchema), ctrl.register);
router.post('/login', validateBody(loginSchema), ctrl.login);
router.post('/logout', ctrl.logout);
router.get('/me', requireAuth, ctrl.me);
router.post('/select-role', requireAuth, validateBody(selectRoleSchema), ctrl.selectRole);

module.exports = router;

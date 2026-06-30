/** Rute modul ulasan aplikasi: /api/reviews (publik). */
const router = require('express').Router();
const ctrl = require('./review.controller');
const { validateBody } = require('../../middlewares/validate');
const { createReviewSchema } = require('../../validators/review.validator');

router.get('/', ctrl.list);
router.post('/', validateBody(createReviewSchema), ctrl.create);

module.exports = router;

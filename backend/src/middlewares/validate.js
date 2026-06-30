/**
 * Middleware validasi berbasis skema Zod.
 * Memvalidasi & menormalkan req.body sebelum mencapai controller (fail-fast).
 */
const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

function validateBody(schema) {
  return (req, res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.errors.map((e) => ({ field: e.path.join('.'), reason: e.message }));
        return next(ApiError.badRequest('Validasi gagal.', details));
      }
      next(err);
    }
  };
}

module.exports = { validateBody };

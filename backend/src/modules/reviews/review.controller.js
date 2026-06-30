/**
 * Controller ulasan aplikasi publik.
 * Tamu BOLEH melihat & mengirim ulasan (tanpa login/checkout).
 * Komentar & nama di-ESCAPE saat dikirim ke klien sehingga tidak bisa mengeksekusi
 * skrip atau merusak tata letak (mulai diterapkan di Level 1; diperdalam di Level 7).
 */
const reviewService = require('./review.service');
const { escapeHtml } = require('../../utils/sanitize');

function toPublicReview(r) {
  return {
    id: r.id,
    reviewerName: escapeHtml(r.reviewerName),
    rating: r.rating,
    comment: escapeHtml(r.comment),
    createdAt: r.createdAt,
  };
}

async function list(req, res, next) {
  try {
    const reviews = await reviewService.listReviews();
    res.json({ success: true, data: reviews.map(toPublicReview) });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const review = await reviewService.createReview(req.body);
    res.status(201).json({ success: true, message: 'Ulasan terkirim. Terima kasih!', data: toPublicReview(review) });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create };

/** Service ulasan aplikasi publik. Menyimpan komentar APA ADANYA; escaping dilakukan saat output. */
const prisma = require('../../config/prisma');

async function createReview({ reviewerName, rating, comment }) {
  return prisma.appReview.create({ data: { reviewerName, rating, comment } });
}

async function listReviews() {
  return prisma.appReview.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
}

module.exports = { createReview, listReviews };

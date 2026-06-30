/**
 * Skema validasi Zod untuk ulasan aplikasi publik.
 * Peringkat wajib 1..5, nama & komentar wajib (tidak boleh kosong/terlalu panjang).
 */
const { z } = require('zod');

const createReviewSchema = z.object({
  reviewerName: z
    .string({ required_error: 'Nama pengulas wajib diisi.' })
    .trim()
    .min(1, 'Nama pengulas wajib diisi.')
    .max(60, 'Nama pengulas maksimal 60 karakter.'),
  rating: z.coerce
    .number({ required_error: 'Peringkat wajib diisi.', invalid_type_error: 'Peringkat harus berupa angka.' })
    .int('Peringkat harus bilangan bulat.')
    .min(1, 'Peringkat minimal 1.')
    .max(5, 'Peringkat maksimal 5.'),
  comment: z
    .string({ required_error: 'Komentar wajib diisi.' })
    .trim()
    .min(1, 'Komentar wajib diisi.')
    .max(500, 'Komentar maksimal 500 karakter.'),
});

module.exports = { createReviewSchema };

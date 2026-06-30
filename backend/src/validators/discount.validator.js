/** Validasi pembuatan Voucher & Promosi (Level 4). */
const { z } = require('zod');

const code = z
  .string({ required_error: 'Kode wajib diisi.' })
  .trim()
  .toUpperCase()
  .min(3, 'Kode minimal 3 karakter.')
  .max(30, 'Kode maksimal 30 karakter.')
  .regex(/^[A-Z0-9]+$/, 'Kode hanya boleh huruf & angka.');

const discountType = z.enum(['PERCENT', 'FIXED'], {
  errorMap: () => ({ message: 'Tipe diskon harus PERCENT atau FIXED.' }),
});

const discountValue = z.coerce
  .number({ required_error: 'Nilai diskon wajib diisi.', invalid_type_error: 'Nilai diskon harus angka.' })
  .int('Nilai diskon harus bilangan bulat.')
  .positive('Nilai diskon harus lebih dari 0.');

const minSpend = z.coerce.number().int().min(0).optional();
const maxDiscount = z.coerce.number().int().positive().optional();
const expiresAt = z.coerce.date({ required_error: 'Tanggal kedaluwarsa wajib diisi.', invalid_type_error: 'Tanggal kedaluwarsa tidak valid.' });

// PERCENT harus 1..100.
const percentRefine = (data, ctx) => {
  if (data.discountType === 'PERCENT' && (data.discountValue < 1 || data.discountValue > 100)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['discountValue'], message: 'Diskon PERCENT harus 1–100.' });
  }
};

const createVoucherSchema = z
  .object({
    code,
    description: z.string().trim().max(200).optional(),
    discountType,
    discountValue,
    minSpend,
    maxDiscount,
    expiresAt,
    maxUses: z.coerce.number({ required_error: 'Kuota pemakaian wajib diisi.' }).int().positive('Kuota pemakaian harus > 0.'),
  })
  .superRefine(percentRefine);

const createPromoSchema = z
  .object({
    code,
    description: z.string().trim().max(200).optional(),
    discountType,
    discountValue,
    minSpend,
    maxDiscount,
    expiresAt,
  })
  .superRefine(percentRefine);

module.exports = { createVoucherSchema, createPromoSchema };

/**
 * Skema validasi Zod untuk toko Penjual (Level 2).
 * Nama toko wajib & dibatasi panjang; keunikan ditegakkan di service + batasan DB.
 */
const { z } = require('zod');

const nameSchema = z
  .string({ required_error: 'Nama toko wajib diisi.' })
  .trim()
  .min(3, 'Nama toko minimal 3 karakter.')
  .max(60, 'Nama toko maksimal 60 karakter.');

const descriptionSchema = z
  .string()
  .trim()
  .max(500, 'Deskripsi toko maksimal 500 karakter.')
  .optional();

const createStoreSchema = z.object({
  name: nameSchema,
  description: descriptionSchema,
});

// Update: minimal satu field; nama tetap divalidasi bila ada.
const updateStoreSchema = z
  .object({
    name: nameSchema.optional(),
    description: descriptionSchema,
  })
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: 'Tidak ada perubahan yang dikirim.',
  });

module.exports = { createStoreSchema, updateStoreSchema };

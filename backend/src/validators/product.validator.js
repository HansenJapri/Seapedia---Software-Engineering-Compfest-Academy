/**
 * Skema validasi Zod untuk produk Penjual (Level 2).
 * Harga & stok = Integer Rupiah/unit, tidak boleh negatif. Validasi field wajib
 * (nama/harga/stok) ditegakkan di server; diperketat lagi di Level 7.
 */
const { z } = require('zod');

const nameSchema = z
  .string({ required_error: 'Nama produk wajib diisi.' })
  .trim()
  .min(2, 'Nama produk minimal 2 karakter.')
  .max(120, 'Nama produk maksimal 120 karakter.');

const descriptionSchema = z
  .string()
  .trim()
  .max(1000, 'Deskripsi produk maksimal 1000 karakter.')
  .optional();

const priceSchema = z.coerce
  .number({ required_error: 'Harga wajib diisi.', invalid_type_error: 'Harga harus berupa angka.' })
  .int('Harga harus bilangan bulat (Rupiah).')
  .min(0, 'Harga tidak boleh negatif.')
  .max(1_000_000_000, 'Harga terlalu besar.');

const stockSchema = z.coerce
  .number({ required_error: 'Stok wajib diisi.', invalid_type_error: 'Stok harus berupa angka.' })
  .int('Stok harus bilangan bulat.')
  .min(0, 'Stok tidak boleh negatif.')
  .max(1_000_000, 'Stok terlalu besar.');

const imageColorSchema = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{6})$/, 'Warna harus format hex, mis. #2563eb.')
  .optional();

const createProductSchema = z.object({
  name: nameSchema,
  description: descriptionSchema,
  price: priceSchema,
  stock: stockSchema,
  imageColor: imageColorSchema,
});

const updateProductSchema = z
  .object({
    name: nameSchema.optional(),
    description: descriptionSchema,
    price: priceSchema.optional(),
    stock: stockSchema.optional(),
    imageColor: imageColorSchema,
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Tidak ada perubahan yang dikirim.' });

module.exports = { createProductSchema, updateProductSchema };

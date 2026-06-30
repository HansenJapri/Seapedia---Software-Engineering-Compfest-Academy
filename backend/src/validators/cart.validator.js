/** Validasi keranjang (Level 3). */
const { z } = require('zod');

const quantity = z.coerce
  .number({ required_error: 'Jumlah wajib diisi.', invalid_type_error: 'Jumlah harus berupa angka.' })
  .int('Jumlah harus bilangan bulat.')
  .min(1, 'Jumlah minimal 1.')
  .max(1000, 'Jumlah maksimal 1000.');

const addCartItemSchema = z.object({
  productId: z.coerce.number({ required_error: 'Produk wajib diisi.' }).int().positive('Produk tidak valid.'),
  quantity: quantity.default(1),
});

const updateCartItemSchema = z.object({ quantity });

module.exports = { addCartItemSchema, updateCartItemSchema };

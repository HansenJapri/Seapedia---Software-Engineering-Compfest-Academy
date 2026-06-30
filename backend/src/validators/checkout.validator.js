/** Validasi checkout (Level 3). Metode kirim & alamat wajib valid. */
const { z } = require('zod');
const { SHIPPING_METHOD_CODES } = require('../constants/orders');

const optionalCode = z
  .string()
  .trim()
  .toUpperCase()
  .max(30)
  .optional()
  .or(z.literal('').transform(() => undefined));

const checkoutSchema = z.object({
  shippingMethod: z.enum(SHIPPING_METHOD_CODES, {
    errorMap: () => ({ message: 'Metode pengiriman tidak valid.' }),
  }),
  addressId: z.coerce.number({ required_error: 'Alamat pengiriman wajib dipilih.' }).int().positive('Alamat tidak valid.'),
  // Diskon opsional (Level 4): paling banyak satu voucher + satu promo.
  voucherCode: optionalCode,
  promoCode: optionalCode,
});

module.exports = { checkoutSchema };

/** Validasi checkout (Level 3). Metode kirim & alamat wajib valid. */
const { z } = require('zod');
const { SHIPPING_METHOD_CODES } = require('../constants/orders');

const checkoutSchema = z.object({
  shippingMethod: z.enum(SHIPPING_METHOD_CODES, {
    errorMap: () => ({ message: 'Metode pengiriman tidak valid.' }),
  }),
  addressId: z.coerce.number({ required_error: 'Alamat pengiriman wajib dipilih.' }).int().positive('Alamat tidak valid.'),
});

module.exports = { checkoutSchema };

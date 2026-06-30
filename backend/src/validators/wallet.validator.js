/** Validasi top-up dompet (Level 3). Nominal positif & wajar (Rupiah integer). */
const { z } = require('zod');

const topupSchema = z.object({
  amount: z.coerce
    .number({ required_error: 'Nominal wajib diisi.', invalid_type_error: 'Nominal harus berupa angka.' })
    .int('Nominal harus bilangan bulat (Rupiah).')
    .min(1000, 'Top-up minimal Rp1.000.')
    .max(100_000_000, 'Top-up maksimal Rp100.000.000 per transaksi.'),
});

module.exports = { topupSchema };

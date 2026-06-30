/** Validasi alamat pengiriman pembeli (Level 3). Field wajib diperketat di Level 7. */
const { z } = require('zod');

const label = z.string({ required_error: 'Label wajib diisi.' }).trim().min(1, 'Label wajib diisi.').max(40);
const recipientName = z.string({ required_error: 'Nama penerima wajib diisi.' }).trim().min(1, 'Nama penerima wajib diisi.').max(100);
const phone = z
  .string({ required_error: 'Nomor telepon wajib diisi.' })
  .trim()
  .regex(/^[0-9+\-\s]{6,20}$/, 'Nomor telepon tidak valid (6–20 digit, boleh + - spasi).');
const fullAddress = z.string({ required_error: 'Alamat lengkap wajib diisi.' }).trim().min(5, 'Alamat lengkap minimal 5 karakter.').max(300);
const city = z.string({ required_error: 'Kota wajib diisi.' }).trim().min(1, 'Kota wajib diisi.').max(60);
const postalCode = z.string().trim().regex(/^[0-9]{4,10}$/, 'Kode pos tidak valid.').optional().or(z.literal('').transform(() => undefined));
const isDefault = z.boolean().optional();

const createAddressSchema = z.object({
  label,
  recipientName,
  phone,
  fullAddress,
  city,
  postalCode,
  isDefault,
});

const updateAddressSchema = z
  .object({
    label: label.optional(),
    recipientName: recipientName.optional(),
    phone: phone.optional(),
    fullAddress: fullAddress.optional(),
    city: city.optional(),
    postalCode,
    isDefault,
  })
  .refine((d) => Object.keys(d).length > 0, { message: 'Tidak ada perubahan yang dikirim.' });

module.exports = { createAddressSchema, updateAddressSchema };

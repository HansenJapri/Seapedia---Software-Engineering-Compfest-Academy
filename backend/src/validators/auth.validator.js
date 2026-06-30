/**
 * Skema validasi Zod untuk alur otentikasi.
 * Validasi field wajib (username, email, password, peran) ditegakkan di sisi server.
 */
const { z } = require('zod');

const NON_ADMIN_ROLES = ['Pembeli', 'Penjual', 'Pengemudi'];

const usernameSchema = z
  .string({ required_error: 'Username wajib diisi.' })
  .trim()
  .min(3, 'Username minimal 3 karakter.')
  .max(30, 'Username maksimal 30 karakter.')
  .regex(/^[a-zA-Z0-9_.]+$/, 'Username hanya boleh huruf, angka, titik, dan garis bawah.');

const passwordSchema = z
  .string({ required_error: 'Kata sandi wajib diisi.' })
  .min(8, 'Kata sandi minimal 8 karakter.')
  .max(72, 'Kata sandi maksimal 72 karakter.');

const registerSchema = z.object({
  username: usernameSchema,
  email: z.string({ required_error: 'Email wajib diisi.' }).trim().toLowerCase().email('Format email tidak valid.'),
  fullName: z.string({ required_error: 'Nama lengkap wajib diisi.' }).trim().min(1, 'Nama lengkap wajib diisi.').max(100),
  password: passwordSchema,
  roles: z
    .array(z.enum(NON_ADMIN_ROLES, { errorMap: () => ({ message: 'Peran tidak valid.' }) }))
    .min(1, 'Pilih minimal satu peran.')
    .max(3)
    .refine((arr) => new Set(arr).size === arr.length, 'Peran tidak boleh duplikat.'),
});

const loginSchema = z.object({
  username: z.string({ required_error: 'Username wajib diisi.' }).trim().min(1, 'Username wajib diisi.'),
  password: z.string({ required_error: 'Kata sandi wajib diisi.' }).min(1, 'Kata sandi wajib diisi.'),
});

const selectRoleSchema = z.object({
  role: z.enum(NON_ADMIN_ROLES, { errorMap: () => ({ message: 'Peran tidak valid.' }) }),
});

module.exports = { registerSchema, loginSchema, selectRoleSchema, NON_ADMIN_ROLES };

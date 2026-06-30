/** Mengembalikan daftar peran non-admin yang tersedia (untuk form registrasi, dll.). */
const prisma = require('../../config/prisma');

async function list(req, res, next) {
  try {
    const roles = await prisma.role.findMany({ select: { name: true }, orderBy: { id: 'asc' } });
    res.json({ success: true, data: roles.map((r) => r.name) });
  } catch (err) {
    next(err);
  }
}

module.exports = { list };

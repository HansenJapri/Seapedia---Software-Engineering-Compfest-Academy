/**
 * Service diskon (Level 4): Voucher & Promosi.
 *
 * Perbedaan jelas:
 *  - VOUCHER: punya kedaluwarsa DAN sisa pemakaian (maxUses - usedCount).
 *  - PROMOSI: hanya punya kedaluwarsa (tanpa batas pemakaian).
 *
 * Aturan kombinasi (terdokumentasi & konsisten):
 *  - Boleh memakai paling banyak SATU voucher + SATU promo sekaligus.
 *  - Tiap diskon dihitung dari SUBTOTAL ASLI, lalu DIJUMLAHKAN.
 *  - Total diskon dibatasi maksimum sebesar subtotal (tidak pernah negatif).
 *  - Diskon dikurangkan SEBELUM PPN (lihat constants/orders.js).
 */
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');

function computeAmount(rec, subtotal) {
  let amount = rec.discountType === 'PERCENT' ? Math.floor((subtotal * rec.discountValue) / 100) : rec.discountValue;
  if (rec.maxDiscount && amount > rec.maxDiscount) amount = rec.maxDiscount;
  if (amount > subtotal) amount = subtotal;
  return Math.max(0, amount);
}

/** Validasi satu kode terhadap subtotal; melempar ApiError bila tidak memenuhi syarat. */
function validateRecord(rec, kind, code, subtotal) {
  const labelKind = kind === 'voucher' ? 'Voucher' : 'Promo';
  if (!rec) throw ApiError.badRequest(`${labelKind} "${code}" tidak ditemukan.`);
  if (!rec.active) throw ApiError.badRequest(`${labelKind} "${rec.code}" sedang tidak aktif.`);
  if (new Date(rec.expiresAt).getTime() < Date.now()) {
    throw ApiError.badRequest(`${labelKind} "${rec.code}" sudah kedaluwarsa.`);
  }
  if (kind === 'voucher' && rec.usedCount >= rec.maxUses) {
    throw ApiError.badRequest(`Kuota voucher "${rec.code}" sudah habis.`);
  }
  if (subtotal < (rec.minSpend || 0)) {
    throw ApiError.badRequest(`Minimum belanja untuk ${labelKind.toLowerCase()} "${rec.code}" adalah Rp${rec.minSpend}.`);
  }
  const amount = computeAmount(rec, subtotal);
  return { kind, code: rec.code, amount, label: `${labelKind} ${rec.code}` };
}

/**
 * Mengevaluasi kombinasi voucher + promo untuk sebuah subtotal.
 * Mengembalikan { discount, applied[], voucher } (voucher record dipakai untuk menaikkan usedCount saat checkout).
 */
async function evaluateDiscounts({ voucherCode, promoCode }, subtotal) {
  const applied = [];
  let voucher = null;

  if (voucherCode) {
    const code = voucherCode.trim().toUpperCase();
    voucher = await prisma.voucher.findUnique({ where: { code } });
    applied.push(validateRecord(voucher, 'voucher', code, subtotal));
  }
  if (promoCode) {
    const code = promoCode.trim().toUpperCase();
    const promo = await prisma.promo.findUnique({ where: { code } });
    applied.push(validateRecord(promo, 'promo', code, subtotal));
  }

  let discount = applied.reduce((sum, a) => sum + a.amount, 0);
  discount = Math.min(discount, subtotal);
  return { discount, applied, voucher };
}

/* ----------------------------- DTO ----------------------------- */
function toVoucherDto(v) {
  return {
    id: v.id,
    kind: 'voucher',
    code: v.code,
    description: v.description,
    discountType: v.discountType,
    discountValue: v.discountValue,
    minSpend: v.minSpend,
    maxDiscount: v.maxDiscount,
    expiresAt: v.expiresAt,
    maxUses: v.maxUses,
    usedCount: v.usedCount,
    remaining: Math.max(0, v.maxUses - v.usedCount),
    active: v.active,
  };
}
function toPromoDto(p) {
  return {
    id: p.id,
    kind: 'promo',
    code: p.code,
    description: p.description,
    discountType: p.discountType,
    discountValue: p.discountValue,
    minSpend: p.minSpend,
    maxDiscount: p.maxDiscount,
    expiresAt: p.expiresAt,
    active: p.active,
  };
}

/* ------------------------- Admin (create/list) ------------------------- */
async function createVoucher(data) {
  const existing = await prisma.voucher.findUnique({ where: { code: data.code } });
  if (existing) throw ApiError.conflict(`Kode voucher "${data.code}" sudah digunakan.`);
  const v = await prisma.voucher.create({ data });
  return toVoucherDto(v);
}
async function createPromo(data) {
  const existing = await prisma.promo.findUnique({ where: { code: data.code } });
  if (existing) throw ApiError.conflict(`Kode promo "${data.code}" sudah digunakan.`);
  const p = await prisma.promo.create({ data });
  return toPromoDto(p);
}
async function listVouchers() {
  const rows = await prisma.voucher.findMany({ orderBy: { createdAt: 'desc' } });
  return rows.map(toVoucherDto);
}
async function listPromos() {
  const rows = await prisma.promo.findMany({ orderBy: { createdAt: 'desc' } });
  return rows.map(toPromoDto);
}

async function setVoucherActive(id, active) {
  const n = Number(id);
  const existing = await prisma.voucher.findUnique({ where: { id: n } });
  if (!existing) throw ApiError.notFound('Voucher tidak ditemukan.');
  const v = await prisma.voucher.update({ where: { id: n }, data: { active: Boolean(active) } });
  return toVoucherDto(v);
}
async function removeVoucher(id) {
  const n = Number(id);
  const existing = await prisma.voucher.findUnique({ where: { id: n } });
  if (!existing) throw ApiError.notFound('Voucher tidak ditemukan.');
  await prisma.voucher.delete({ where: { id: n } });
  return { id: n };
}
async function setPromoActive(id, active) {
  const n = Number(id);
  const existing = await prisma.promo.findUnique({ where: { id: n } });
  if (!existing) throw ApiError.notFound('Promo tidak ditemukan.');
  const p = await prisma.promo.update({ where: { id: n }, data: { active: Boolean(active) } });
  return toPromoDto(p);
}
async function removePromo(id) {
  const n = Number(id);
  const existing = await prisma.promo.findUnique({ where: { id: n } });
  if (!existing) throw ApiError.notFound('Promo tidak ditemukan.');
  await prisma.promo.delete({ where: { id: n } });
  return { id: n };
}

/** Daftar diskon yang masih berlaku (untuk ditampilkan ke pengguna saat checkout). */
async function listActiveDiscounts() {
  const now = new Date();
  const [vouchers, promos] = await Promise.all([
    prisma.voucher.findMany({ where: { active: true, expiresAt: { gt: now } }, orderBy: { expiresAt: 'asc' } }),
    prisma.promo.findMany({ where: { active: true, expiresAt: { gt: now } }, orderBy: { expiresAt: 'asc' } }),
  ]);
  return {
    vouchers: vouchers.filter((v) => v.usedCount < v.maxUses).map(toVoucherDto),
    promos: promos.map(toPromoDto),
  };
}

module.exports = {
  evaluateDiscounts,
  computeAmount,
  createVoucher,
  createPromo,
  listVouchers,
  listPromos,
  setVoucherActive,
  removeVoucher,
  setPromoActive,
  removePromo,
  listActiveDiscounts,
  toVoucherDto,
  toPromoDto,
};

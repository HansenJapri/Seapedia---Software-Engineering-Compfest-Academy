/** Service alamat pengiriman pembeli (Level 3). Semua operasi di-scope ke pemilik. */
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');

function toAddressDto(a) {
  return {
    id: a.id,
    label: a.label,
    recipientName: a.recipientName,
    phone: a.phone,
    fullAddress: a.fullAddress,
    city: a.city,
    postalCode: a.postalCode,
    isDefault: a.isDefault,
    createdAt: a.createdAt,
  };
}

async function listAddresses(userId) {
  const rows = await prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  return rows.map(toAddressDto);
}

/** Ambil alamat HANYA bila milik user (anti-IDOR). */
async function findOwnedAddress(userId, addressId) {
  const id = Number(addressId);
  if (!Number.isInteger(id)) return null;
  return prisma.address.findFirst({ where: { id, userId } });
}

async function createAddress(userId, data) {
  const count = await prisma.address.count({ where: { userId } });
  const makeDefault = data.isDefault || count === 0; // alamat pertama otomatis default

  return prisma.$transaction(async (tx) => {
    if (makeDefault) {
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    const created = await tx.address.create({
      data: {
        userId,
        label: data.label,
        recipientName: data.recipientName,
        phone: data.phone,
        fullAddress: data.fullAddress,
        city: data.city,
        postalCode: data.postalCode ?? null,
        isDefault: makeDefault,
      },
    });
    return toAddressDto(created);
  });
}

async function updateAddress(userId, addressId, data) {
  const existing = await findOwnedAddress(userId, addressId);
  if (!existing) throw ApiError.notFound('Alamat tidak ditemukan.');

  return prisma.$transaction(async (tx) => {
    if (data.isDefault === true) {
      await tx.address.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    const updated = await tx.address.update({
      where: { id: existing.id },
      data: {
        ...(data.label !== undefined ? { label: data.label } : {}),
        ...(data.recipientName !== undefined ? { recipientName: data.recipientName } : {}),
        ...(data.phone !== undefined ? { phone: data.phone } : {}),
        ...(data.fullAddress !== undefined ? { fullAddress: data.fullAddress } : {}),
        ...(data.city !== undefined ? { city: data.city } : {}),
        ...(data.postalCode !== undefined ? { postalCode: data.postalCode || null } : {}),
        ...(data.isDefault !== undefined ? { isDefault: data.isDefault } : {}),
      },
    });
    return toAddressDto(updated);
  });
}

async function deleteAddress(userId, addressId) {
  const existing = await findOwnedAddress(userId, addressId);
  if (!existing) throw ApiError.notFound('Alamat tidak ditemukan.');
  await prisma.address.delete({ where: { id: existing.id } });

  // Bila alamat default dihapus, promosikan alamat terbaru lainnya sebagai default.
  if (existing.isDefault) {
    const next = await prisma.address.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
    if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
  }
  return { id: existing.id };
}

module.exports = { listAddresses, createAddress, updateAddress, deleteAddress, findOwnedAddress };

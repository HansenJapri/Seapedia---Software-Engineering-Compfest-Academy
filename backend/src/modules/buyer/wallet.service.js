/** Service dompet pembeli (Level 3): saldo, top-up simulasi, riwayat transaksi. */
const prisma = require('../../config/prisma');

function toTxDto(t) {
  return {
    id: t.id,
    type: t.type,
    amount: t.amount,
    balanceAfter: t.balanceAfter,
    description: t.description,
    orderId: t.orderId,
    createdAt: t.createdAt,
  };
}

/** Dompet pasti ada untuk Pembeli (dibuat saat registrasi); getOrCreate sebagai jaring pengaman. */
async function getOrCreateWallet(userId, client = prisma) {
  let wallet = await client.wallet.findUnique({ where: { userId } });
  if (!wallet) wallet = await client.wallet.create({ data: { userId, balance: 0 } });
  return wallet;
}

async function getWallet(userId) {
  const wallet = await getOrCreateWallet(userId);
  const transactions = await prisma.walletTransaction.findMany({
    where: { walletId: wallet.id },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return { balance: wallet.balance, transactions: transactions.map(toTxDto) };
}

/** Top-up simulasi: menambah saldo + mencatat transaksi (atomic). */
async function topUp(userId, amount) {
  const wallet = await getOrCreateWallet(userId);
  return prisma.$transaction(async (tx) => {
    const updated = await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: { increment: amount } },
    });
    const trx = await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: 'TOPUP',
        amount,
        balanceAfter: updated.balance,
        description: 'Top-up saldo (simulasi)',
      },
    });
    return { balance: updated.balance, transaction: toTxDto(trx) };
  });
}

module.exports = { getWallet, topUp, getOrCreateWallet, toTxDto };

/** Entrypoint server SEAPEDIA. */
const createApp = require('./app');
const env = require('./config/env');
const prisma = require('./config/prisma');

async function start() {
  try {
    await prisma.$connect();
  } catch (err) {
    console.error('❌ Gagal terhubung ke database. Sudah jalankan `npx prisma migrate dev`?');
    console.error(err);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`🚀 SEAPEDIA API berjalan di http://localhost:${env.port}`);
    console.log(`📚 Dokumentasi  : http://localhost:${env.port}/api/docs`);
    console.log(`🩺 Health check : http://localhost:${env.port}/api/health`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} diterima, mematikan server...`);
    await prisma.$disconnect();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();

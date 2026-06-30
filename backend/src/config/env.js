/**
 * Pemuatan & validasi variabel lingkungan terpusat.
 * Kenapa terpusat: agar tidak ada `process.env.X` berserakan dan kita gagal cepat (fail-fast)
 * bila konfigurasi penting hilang.
 */
require('dotenv').config();

const env = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  sessionSecret: process.env.SESSION_SECRET || 'dev_insecure_secret_change_me',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
};

env.isProduction = env.nodeEnv === 'production';

// Peringatan keras bila secret default dipakai di produksi (jangan sampai bocor/lemah).
if (env.isProduction && env.sessionSecret === 'dev_insecure_secret_change_me') {
  throw new Error('SESSION_SECRET wajib diisi dengan nilai rahasia yang kuat di produksi.');
}

module.exports = env;

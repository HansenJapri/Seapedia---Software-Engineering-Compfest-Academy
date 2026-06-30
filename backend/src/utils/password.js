/**
 * Utilitas hashing kata sandi memakai bcrypt (pure-JS, tanpa build tools).
 * Plaintext tidak pernah disimpan; hanya hash + salt.
 */
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

async function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

module.exports = { hashPassword, verifyPassword };

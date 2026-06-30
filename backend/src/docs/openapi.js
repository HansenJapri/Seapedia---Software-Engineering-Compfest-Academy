/**
 * Spesifikasi OpenAPI 3.0 untuk SEAPEDIA — Level 1.
 * Disajikan via Swagger UI di /api/docs (front-load syarat dokumentasi API Level 7).
 * "Try it out" memakai cookie sesi karena Swagger UI dilayani dari origin yang sama.
 */
const env = require('../config/env');

const ok = (description) => ({ description, content: { 'application/json': {} } });

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'SEAPEDIA API',
    version: '1.0.0-level1',
    description:
      'API marketplace multi-peran SEAPEDIA (COMPFEST 18). Level 1: pasar publik, otentikasi & peran aktif, ulasan aplikasi. Otorisasi berbasis sesi cookie (httpOnly).',
  },
  servers: [{ url: `http://localhost:${env.port}`, description: 'Local development' }],
  tags: [
    { name: 'Meta' }, { name: 'Auth' }, { name: 'Users' },
    { name: 'Products (Public)' }, { name: 'Reviews (Public)' },
  ],
  paths: {
    '/api/health': { get: { tags: ['Meta'], summary: 'Health check', responses: { 200: ok('OK') } } },
    '/api/roles': { get: { tags: ['Meta'], summary: 'Daftar peran non-admin', responses: { 200: ok('Daftar peran') } } },
    '/api/products': { get: { tags: ['Products (Public)'], summary: 'Daftar produk (dummy L1)', responses: { 200: ok('Daftar produk') } } },
    '/api/products/{id}': {
      get: {
        tags: ['Products (Public)'], summary: 'Detail produk',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Detail produk'), 404: ok('Tidak ditemukan') },
      },
    },
    '/api/reviews': {
      get: { tags: ['Reviews (Public)'], summary: 'Daftar ulasan aplikasi', responses: { 200: ok('Daftar ulasan') } },
      post: {
        tags: ['Reviews (Public)'], summary: 'Kirim ulasan aplikasi (tamu boleh)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateReview' },
            example: { reviewerName: 'Sinta', rating: 5, comment: 'Aplikasinya keren!' } } },
        },
        responses: { 201: ok('Ulasan dibuat'), 400: ok('Validasi gagal') },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Registrasi pengguna',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Register' },
            example: { username: 'caca', email: 'caca@mail.com', fullName: 'Caca', password: 'Rahasia123', roles: ['Pembeli', 'Penjual'] } } },
        },
        responses: { 201: ok('Terdaftar & login'), 400: ok('Validasi gagal'), 409: ok('Username/email dipakai') },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Login (membuat sesi cookie)',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Login' },
            example: { username: 'multirole', password: 'Multirole123!' } } },
        },
        responses: { 200: ok('Login berhasil'), 401: ok('Kredensial salah') },
      },
    },
    '/api/auth/logout': { post: { tags: ['Auth'], summary: 'Logout (hapus sesi)', responses: { 200: ok('Logout') } } },
    '/api/auth/me': { get: { tags: ['Auth'], summary: 'Profil pengguna login + peran aktif', responses: { 200: ok('Profil'), 401: ok('Belum login') } } },
    '/api/auth/select-role': {
      post: {
        tags: ['Auth'], summary: 'Pilih peran aktif untuk sesi',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/SelectRole' }, example: { role: 'Penjual' } } },
        },
        responses: { 200: ok('Peran aktif diset'), 401: ok('Belum login'), 403: ok('Tidak memiliki peran') },
      },
    },
    '/api/users/dashboard-summary': { get: { tags: ['Users'], summary: 'Ringkasan dashboard peka peran', responses: { 200: ok('Ringkasan'), 401: ok('Belum login') } } },
  },
  components: {
    schemas: {
      Register: {
        type: 'object', required: ['username', 'email', 'fullName', 'password', 'roles'],
        properties: {
          username: { type: 'string' }, email: { type: 'string' }, fullName: { type: 'string' },
          password: { type: 'string', minLength: 8 },
          roles: { type: 'array', items: { type: 'string', enum: ['Pembeli', 'Penjual', 'Pengemudi'] } },
        },
      },
      Login: { type: 'object', required: ['username', 'password'], properties: { username: { type: 'string' }, password: { type: 'string' } } },
      SelectRole: { type: 'object', required: ['role'], properties: { role: { type: 'string', enum: ['Pembeli', 'Penjual', 'Pengemudi'] } } },
      CreateReview: {
        type: 'object', required: ['reviewerName', 'rating', 'comment'],
        properties: { reviewerName: { type: 'string' }, rating: { type: 'integer', minimum: 1, maximum: 5 }, comment: { type: 'string' } },
      },
    },
  },
};

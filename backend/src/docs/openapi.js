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
    version: '1.1.0-level2',
    description:
      'API marketplace multi-peran SEAPEDIA (COMPFEST 18). Level 1: pasar publik, otentikasi & peran aktif, ulasan aplikasi. Level 2: toko & produk penjual (CRUD), katalog publik berbasis database. Otorisasi berbasis sesi cookie (httpOnly); endpoint Penjual butuh PERAN AKTIF "Penjual".',
  },
  servers: [{ url: `http://localhost:${env.port}`, description: 'Local development' }],
  tags: [
    { name: 'Meta' }, { name: 'Auth' }, { name: 'Users' },
    { name: 'Products (Public)' }, { name: 'Stores (Public)' },
    { name: 'Seller' }, { name: 'Reviews (Public)' },
  ],
  paths: {
    '/api/health': { get: { tags: ['Meta'], summary: 'Health check', responses: { 200: ok('OK') } } },
    '/api/roles': { get: { tags: ['Meta'], summary: 'Daftar peran non-admin', responses: { 200: ok('Daftar peran') } } },
    '/api/products': { get: { tags: ['Products (Public)'], summary: 'Daftar produk (dari database, Level 2)', responses: { 200: ok('Daftar produk') } } },
    '/api/products/{id}': {
      get: {
        tags: ['Products (Public)'], summary: 'Detail produk',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Detail produk'), 404: ok('Tidak ditemukan') },
      },
    },
    '/api/stores': { get: { tags: ['Stores (Public)'], summary: 'Daftar toko publik', responses: { 200: ok('Daftar toko') } } },
    '/api/stores/{id}': {
      get: {
        tags: ['Stores (Public)'], summary: 'Detail toko + produknya',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Detail toko'), 404: ok('Tidak ditemukan') },
      },
    },
    '/api/seller/store': {
      get: { tags: ['Seller'], summary: 'Toko milik penjual (peran aktif Penjual)', responses: { 200: ok('Toko saya / null'), 401: ok('Belum login'), 403: ok('Peran aktif bukan Penjual') } },
      post: {
        tags: ['Seller'], summary: 'Buat toko (nama unik)',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateStore' }, example: { name: 'Toko Saya', description: 'Deskripsi singkat.' } } } },
        responses: { 201: ok('Toko dibuat'), 400: ok('Validasi/aturan'), 403: ok('Bukan Penjual'), 409: ok('Nama toko dipakai') },
      },
      patch: {
        tags: ['Seller'], summary: 'Perbarui toko sendiri',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateStore' }, example: { description: 'Deskripsi baru.' } } } },
        responses: { 200: ok('Toko diperbarui'), 403: ok('Bukan Penjual'), 404: ok('Belum punya toko'), 409: ok('Nama toko dipakai') },
      },
    },
    '/api/seller/products': {
      get: { tags: ['Seller'], summary: 'Daftar produk milik penjual', responses: { 200: ok('Produk saya'), 403: ok('Bukan Penjual') } },
      post: {
        tags: ['Seller'], summary: 'Tambah produk ke toko sendiri',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateProduct' }, example: { name: 'Produk Baru', description: 'Deskripsi.', price: 50000, stock: 10, imageColor: '#2563eb' } } } },
        responses: { 201: ok('Produk dibuat'), 400: ok('Validasi / belum punya toko'), 403: ok('Bukan Penjual') },
      },
    },
    '/api/seller/products/{id}': {
      patch: {
        tags: ['Seller'], summary: 'Perbarui produk milik sendiri',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateProduct' }, example: { price: 55000, stock: 8 } } } },
        responses: { 200: ok('Produk diperbarui'), 403: ok('Bukan Penjual'), 404: ok('Bukan milik Anda / tidak ada') },
      },
      delete: {
        tags: ['Seller'], summary: 'Hapus produk milik sendiri',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Produk dihapus'), 403: ok('Bukan Penjual'), 404: ok('Bukan milik Anda / tidak ada') },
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
      CreateStore: {
        type: 'object', required: ['name'],
        properties: { name: { type: 'string', minLength: 3, maxLength: 60 }, description: { type: 'string', maxLength: 500 } },
      },
      UpdateStore: {
        type: 'object',
        properties: { name: { type: 'string', minLength: 3, maxLength: 60 }, description: { type: 'string', maxLength: 500 } },
      },
      CreateProduct: {
        type: 'object', required: ['name', 'price', 'stock'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          description: { type: 'string', maxLength: 1000 },
          price: { type: 'integer', minimum: 0, description: 'Rupiah (integer)' },
          stock: { type: 'integer', minimum: 0 },
          imageColor: { type: 'string', example: '#2563eb' },
        },
      },
      UpdateProduct: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          description: { type: 'string', maxLength: 1000 },
          price: { type: 'integer', minimum: 0 },
          stock: { type: 'integer', minimum: 0 },
          imageColor: { type: 'string', example: '#2563eb' },
        },
      },
    },
  },
};

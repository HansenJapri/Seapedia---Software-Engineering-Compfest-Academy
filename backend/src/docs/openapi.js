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
    version: '1.6.0-level7',
    description:
      'API marketplace multi-peran SEAPEDIA (COMPFEST 18). L1–L6: pasar publik, auth & peran aktif, toko/produk, dompet & keranjang SATU TOKO, checkout (PPN 12%), diskon (Voucher/Promo), pemrosesan pesanan, alur Pengemudi (80% ongkir), pemantauan Admin + refund otomatis (SLA) + simulasi waktu. L7: penguatan keamanan — anti SQLi (Prisma), anti XSS (escape+React), validasi Zod, sesi httpOnly + kedaluwarsa terdokumentasi, RBAC server-side & anti-IDOR, header keamanan. Otorisasi berbasis sesi cookie (httpOnly); endpoint per PERAN/akun. Catatan keamanan: docs/SECURITY.md.',
  },
  servers: [{ url: `http://localhost:${env.port}`, description: 'Local development' }],
  tags: [
    { name: 'Meta' }, { name: 'Auth' }, { name: 'Users' },
    { name: 'Products (Public)' }, { name: 'Stores (Public)' },
    { name: 'Seller' }, { name: 'Buyer' }, { name: 'Driver' },
    { name: 'Discounts (Public)' }, { name: 'Admin' }, { name: 'Reviews (Public)' },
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
    '/api/seller/orders': { get: { tags: ['Seller'], summary: 'Daftar pesanan masuk untuk toko penjual', responses: { 200: ok('Pesanan masuk'), 403: ok('Bukan Penjual') } } },
    '/api/seller/orders/{id}': {
      get: {
        tags: ['Seller'], summary: 'Detail pesanan masuk (milik toko sendiri)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Detail pesanan'), 403: ok('Bukan Penjual'), 404: ok('Bukan pesanan toko Anda') },
      },
    },
    '/api/seller/orders/{id}/process': {
      post: {
        tags: ['Seller'], summary: 'Proses pesanan: Sedang Dikemas -> Menunggu Pengirim (Level 4)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Pesanan diproses'), 400: ok('Status tidak valid'), 404: ok('Bukan pesanan toko Anda') },
      },
    },
    '/api/seller/report': { get: { tags: ['Seller'], summary: 'Laporan pendapatan penjual (Level 4)', responses: { 200: ok('Laporan'), 403: ok('Bukan Penjual') } } },
    '/api/buyer/report': { get: { tags: ['Buyer'], summary: 'Laporan pengeluaran pembeli (Level 4)', responses: { 200: ok('Laporan'), 403: ok('Bukan Pembeli') } } },

    '/api/driver/jobs': { get: { tags: ['Driver'], summary: 'Pekerjaan tersedia (hanya "Menunggu Pengirim", belum diambil)', responses: { 200: ok('Daftar pekerjaan'), 403: ok('Bukan Pengemudi') } } },
    '/api/driver/jobs/{id}': {
      get: {
        tags: ['Driver'], summary: 'Detail pekerjaan (tersedia atau milik pengemudi ini)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Detail'), 404: ok('Tidak tersedia / sudah diambil') },
      },
    },
    '/api/driver/jobs/{id}/take': {
      post: {
        tags: ['Driver'], summary: 'Ambil pekerjaan → Sedang Dikirim (atomik, cegah double-take)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Diambil'), 409: ok('Sudah diambil pengemudi lain') },
      },
    },
    '/api/driver/jobs/{id}/complete': {
      post: {
        tags: ['Driver'], summary: 'Konfirmasi selesai → Pesanan Selesai (+ penghasilan 80% ongkir)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { 200: ok('Selesai'), 400: ok('Status tidak valid'), 404: ok('Bukan pekerjaan Anda') },
      },
    },
    '/api/driver/active': { get: { tags: ['Driver'], summary: 'Pekerjaan aktif pengemudi (Sedang Dikirim)', responses: { 200: ok('Aktif'), 403: ok('Bukan Pengemudi') } } },
    '/api/driver/history': { get: { tags: ['Driver'], summary: 'Riwayat pengiriman selesai', responses: { 200: ok('Riwayat'), 403: ok('Bukan Pengemudi') } } },
    '/api/driver/report': { get: { tags: ['Driver'], summary: 'Penghasilan pengemudi (Σ 80% ongkir pesanan selesai)', responses: { 200: ok('Laporan'), 403: ok('Bukan Pengemudi') } } },

    '/api/discounts': { get: { tags: ['Discounts (Public)'], summary: 'Voucher & promo yang masih berlaku', responses: { 200: ok('Daftar diskon aktif') } } },
    '/api/admin/vouchers': {
      get: { tags: ['Admin'], summary: 'Daftar voucher (admin)', responses: { 200: ok('Voucher'), 403: ok('Khusus Admin') } },
      post: {
        tags: ['Admin'], summary: 'Buat voucher (kedaluwarsa + kuota pemakaian)',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateVoucher' }, example: { code: 'HEMAT10', discountType: 'PERCENT', discountValue: 10, minSpend: 100000, maxDiscount: 50000, expiresAt: '2027-01-01', maxUses: 100 } } } },
        responses: { 201: ok('Voucher dibuat'), 400: ok('Validasi'), 403: ok('Khusus Admin'), 409: ok('Kode dipakai') },
      },
    },
    '/api/admin/promos': {
      get: { tags: ['Admin'], summary: 'Daftar promo (admin)', responses: { 200: ok('Promo'), 403: ok('Khusus Admin') } },
      post: {
        tags: ['Admin'], summary: 'Buat promo (kedaluwarsa saja)',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreatePromo' }, example: { code: 'PROMO5', discountType: 'PERCENT', discountValue: 5, expiresAt: '2027-01-01' } } } },
        responses: { 201: ok('Promo dibuat'), 400: ok('Validasi'), 403: ok('Khusus Admin'), 409: ok('Kode dipakai') },
      },
    },
    '/api/admin/vouchers/{id}': {
      patch: { tags: ['Admin'], summary: 'Aktif/nonaktifkan voucher', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], requestBody: { content: { 'application/json': { example: { active: false } } } }, responses: { 200: ok('Diperbarui'), 404: ok('Tidak ada') } },
      delete: { tags: ['Admin'], summary: 'Hapus voucher', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: ok('Dihapus'), 404: ok('Tidak ada') } },
    },
    '/api/admin/promos/{id}': {
      patch: { tags: ['Admin'], summary: 'Aktif/nonaktifkan promo', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], requestBody: { content: { 'application/json': { example: { active: false } } } }, responses: { 200: ok('Diperbarui'), 404: ok('Tidak ada') } },
      delete: { tags: ['Admin'], summary: 'Hapus promo', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: ok('Dihapus'), 404: ok('Tidak ada') } },
    },
    '/api/admin/monitoring': { get: { tags: ['Admin'], summary: 'Pemantauan pasar: counts, pesanan per status, pesanan terlambat, toko/pengguna, sim', responses: { 200: ok('Data pemantauan'), 403: ok('Khusus Admin') } } },
    '/api/admin/simulate': { get: { tags: ['Admin'], summary: 'Status simulasi waktu (offset + SLA)', responses: { 200: ok('Sim state') } } },
    '/api/admin/simulate/advance-day': { post: { tags: ['Admin'], summary: 'Maju 1 hari lalu jalankan refund otomatis pesanan terlambat', responses: { 200: ok('Diproses') } } },
    '/api/admin/simulate/run-overdue': { post: { tags: ['Admin'], summary: 'Jalankan refund otomatis pada waktu efektif saat ini', responses: { 200: ok('Diproses') } } },
    '/api/admin/simulate/reset': { post: { tags: ['Admin'], summary: 'Reset offset simulasi waktu ke 0', responses: { 200: ok('Direset') } } },

    '/api/shipping-methods': { get: { tags: ['Meta'], summary: 'Metode pengiriman + tarif + tax rate', responses: { 200: ok('Daftar metode') } } },

    '/api/buyer/wallet': { get: { tags: ['Buyer'], summary: 'Saldo & riwayat transaksi dompet (peran aktif Pembeli)', responses: { 200: ok('Dompet'), 403: ok('Bukan Pembeli') } } },
    '/api/buyer/wallet/topup': {
      post: {
        tags: ['Buyer'], summary: 'Top-up saldo (simulasi)',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TopUp' }, example: { amount: 100000 } } } },
        responses: { 201: ok('Saldo bertambah'), 400: ok('Validasi'), 403: ok('Bukan Pembeli') },
      },
    },
    '/api/buyer/addresses': {
      get: { tags: ['Buyer'], summary: 'Daftar alamat', responses: { 200: ok('Alamat'), 403: ok('Bukan Pembeli') } },
      post: {
        tags: ['Buyer'], summary: 'Tambah alamat',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CreateAddress' } } } },
        responses: { 201: ok('Alamat dibuat'), 400: ok('Validasi') },
      },
    },
    '/api/buyer/addresses/{id}': {
      patch: { tags: ['Buyer'], summary: 'Perbarui alamat sendiri', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: ok('Diperbarui'), 404: ok('Bukan milik Anda') } },
      delete: { tags: ['Buyer'], summary: 'Hapus alamat sendiri', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: ok('Dihapus'), 404: ok('Bukan milik Anda') } },
    },
    '/api/buyer/cart': {
      get: { tags: ['Buyer'], summary: 'Ringkasan keranjang', responses: { 200: ok('Keranjang') } },
      delete: { tags: ['Buyer'], summary: 'Kosongkan keranjang', responses: { 200: ok('Dikosongkan') } },
    },
    '/api/buyer/cart/items': {
      post: {
        tags: ['Buyer'], summary: 'Tambah item (SATU TOKO — tolak 409 bila beda toko)',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/AddCartItem' }, example: { productId: 1, quantity: 2 } } } },
        responses: { 201: ok('Ditambahkan'), 400: ok('Stok kurang'), 409: ok('Beda toko — kosongkan keranjang') },
      },
    },
    '/api/buyer/cart/items/{productId}': {
      patch: { tags: ['Buyer'], summary: 'Ubah jumlah item', parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: ok('Diperbarui'), 400: ok('Stok kurang') } },
      delete: { tags: ['Buyer'], summary: 'Hapus item', parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: ok('Dihapus') } },
    },
    '/api/buyer/checkout/preview': {
      post: {
        tags: ['Buyer'], summary: 'Ringkasan biaya (subtotal/ongkir/PPN 12%/total) tanpa membuat pesanan',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Checkout' }, example: { shippingMethod: 'Reguler', addressId: 1 } } } },
        responses: { 200: ok('Ringkasan'), 400: ok('Keranjang kosong / metode salah') },
      },
    },
    '/api/buyer/orders': {
      get: { tags: ['Buyer'], summary: 'Riwayat pesanan pembeli', responses: { 200: ok('Daftar pesanan') } },
      post: {
        tags: ['Buyer'], summary: 'Checkout — buat pesanan satu toko (status awal Sedang Dikemas)',
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Checkout' }, example: { shippingMethod: 'Reguler', addressId: 1 } } } },
        responses: { 201: ok('Pesanan dibuat'), 400: ok('Saldo kurang / stok kurang / keranjang kosong') },
      },
    },
    '/api/buyer/orders/{id}': {
      get: { tags: ['Buyer'], summary: 'Detail pesanan + riwayat status (milik sendiri)', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }], responses: { 200: ok('Detail'), 404: ok('Bukan pesanan Anda') } },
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
      TopUp: {
        type: 'object', required: ['amount'],
        properties: { amount: { type: 'integer', minimum: 1000, description: 'Rupiah (integer)' } },
      },
      CreateAddress: {
        type: 'object', required: ['label', 'recipientName', 'phone', 'fullAddress', 'city'],
        properties: {
          label: { type: 'string' }, recipientName: { type: 'string' }, phone: { type: 'string' },
          fullAddress: { type: 'string' }, city: { type: 'string' }, postalCode: { type: 'string' },
          isDefault: { type: 'boolean' },
        },
      },
      AddCartItem: {
        type: 'object', required: ['productId'],
        properties: { productId: { type: 'integer' }, quantity: { type: 'integer', minimum: 1, default: 1 } },
      },
      Checkout: {
        type: 'object', required: ['shippingMethod', 'addressId'],
        properties: {
          shippingMethod: { type: 'string', enum: ['Instan', 'Hari Berikutnya', 'Reguler'] },
          addressId: { type: 'integer' },
          voucherCode: { type: 'string', description: 'Opsional (Level 4)' },
          promoCode: { type: 'string', description: 'Opsional (Level 4)' },
        },
      },
      CreateVoucher: {
        type: 'object', required: ['code', 'discountType', 'discountValue', 'expiresAt', 'maxUses'],
        properties: {
          code: { type: 'string' },
          description: { type: 'string' },
          discountType: { type: 'string', enum: ['PERCENT', 'FIXED'] },
          discountValue: { type: 'integer', description: 'PERCENT: 1..100 ; FIXED: Rupiah' },
          minSpend: { type: 'integer' },
          maxDiscount: { type: 'integer', description: 'Batas diskon untuk PERCENT (opsional)' },
          expiresAt: { type: 'string', format: 'date-time' },
          maxUses: { type: 'integer', minimum: 1 },
        },
      },
      CreatePromo: {
        type: 'object', required: ['code', 'discountType', 'discountValue', 'expiresAt'],
        properties: {
          code: { type: 'string' },
          description: { type: 'string' },
          discountType: { type: 'string', enum: ['PERCENT', 'FIXED'] },
          discountValue: { type: 'integer' },
          minSpend: { type: 'integer' },
          maxDiscount: { type: 'integer' },
          expiresAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
};

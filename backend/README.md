# SEAPEDIA — Backend (Level 1 + 2)

API marketplace multi-peran SEAPEDIA untuk **COMPFEST 18 Software Engineering Academy**.

- **Level 1:** pasar publik, otentikasi + kesadaran peran (peran aktif), ulasan aplikasi publik.
- **Level 2:** **toko & produk penjual (CRUD)**, katalog publik berbasis **database** (bukan lagi dummy), endpoint toko publik. Operasi penjual memerlukan **peran aktif "Penjual"** (diverifikasi di server).

## Tech Stack

| Lapisan | Teknologi | Alasan |
|---------|-----------|--------|
| Runtime | Node.js + Express | Sederhana, ekosistem luas |
| Database | **SQLite** | Tanpa instalasi server (file lokal), gratis, "jalan di mesin apa pun" |
| ORM | **Prisma** | Query berparameter otomatis → aman SQL Injection; migrasi rapi |
| Auth | `express-session` (cookie httpOnly) + Prisma session store | Peran aktif tervalidasi **di server**; logout = hancurkan sesi |
| Hashing | `bcryptjs` | Pure-JS, tanpa build tools |
| Validasi | `zod` | Skema deklaratif, pesan error per-field |
| Docs | `swagger-ui-express` | Dokumentasi API interaktif di `/api/docs` |

## Prasyarat

- Node.js 18+ dan npm.

## Setup & Menjalankan

```bash
cd backend
npm install

# 1) Siapkan environment
cp .env.example .env            # Windows: copy .env.example .env
#   lalu ganti SESSION_SECRET dengan string acak panjang

# 2) Buat database SQLite + tabel, lalu isi data demo (seed otomatis)
npx prisma migrate dev --name init

# 3) (opsional) jalankan ulang seed kapan saja
npm run seed

# 4) Jalankan server
npm run dev        # mode pengembangan (auto-reload)
# atau
npm start
```

Server: `http://localhost:4000` · Dokumentasi API: `http://localhost:4000/api/docs`

## Variabel Lingkungan (`.env`)

| Variabel | Default | Keterangan |
|----------|---------|------------|
| `PORT` | `4000` | Port server |
| `NODE_ENV` | `development` | `production` mengaktifkan cookie `secure` (HTTPS) |
| `SESSION_SECRET` | — | **Wajib diganti** dengan string acak panjang |
| `DATABASE_URL` | `file:./dev.db` | Lokasi file SQLite |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origin frontend yang boleh kirim cookie |

## Akun Demo (hasil seed)

| Username | Password | Peran |
|----------|----------|-------|
| `admin` | `Admin123!` | Admin (akun terpisah) |
| `pembeli` | `Pembeli123!` | Pembeli |
| `penjual` | `Penjual123!` | Penjual |
| `pengemudi` | `Pengemudi123!` | Pengemudi |
| `multirole` | `Multirole123!` | Pembeli + Penjual + Pengemudi (untuk demo pemilihan peran aktif) — toko "Gadget Corner" |
| `dapur` | `Dapur123!` | Penjual — toko "Dapur Rempah" |
| `sport` | `Sport123!` | Penjual — toko "Sport Aktif" |

> Toko penjual seed: `penjual` → **Distro Nusantara**, `multirole` → **Gadget Corner**, `dapur` → **Dapur Rempah**, `sport` → **Sport Aktif** (katalog publik multi-penjual berasal dari toko-toko ini).

### Cara membuat akun Admin
Akun Admin **tidak** dibuat lewat registrasi publik. Admin disiapkan via seed (`prisma/seed.js`, flag `isAdmin = true`). Untuk menambah admin baru, tambahkan entri di seed lalu jalankan `npm run seed`.

## Endpoint API

### Level 1

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/health` | Publik | Health check |
| GET | `/api/roles` | Publik | Daftar peran non-admin |
| GET | `/api/products` | Publik (tamu) | Daftar produk (Level 2: dari database) |
| GET | `/api/products/:id` | Publik (tamu) | Detail produk |
| GET | `/api/reviews` | Publik (tamu) | Daftar ulasan aplikasi |
| POST | `/api/reviews` | Publik (tamu) | Kirim ulasan (nama, rating 1–5, komentar) |
| POST | `/api/auth/register` | Publik | Registrasi |
| POST | `/api/auth/login` | Publik | Login (membuat sesi) |
| POST | `/api/auth/logout` | Login | Logout |
| GET | `/api/auth/me` | Login | Profil + peran + peran aktif |
| POST | `/api/auth/select-role` | Login | Pilih peran aktif |
| GET | `/api/users/dashboard-summary` | Login | Ringkasan dashboard peka peran |

### Level 2 — Toko & Produk

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/stores` | Publik (tamu) | Daftar toko publik (+ jumlah produk) |
| GET | `/api/stores/:id` | Publik (tamu) | Detail toko + produknya |
| GET | `/api/seller/store` | Peran aktif **Penjual** | Toko milik penjual (null bila belum ada) |
| POST | `/api/seller/store` | Peran aktif **Penjual** | Buat toko (nama unik) |
| PATCH | `/api/seller/store` | Peran aktif **Penjual** | Perbarui toko sendiri |
| GET | `/api/seller/products` | Peran aktif **Penjual** | Daftar produk milik penjual |
| POST | `/api/seller/products` | Peran aktif **Penjual** | Tambah produk ke toko sendiri |
| PATCH | `/api/seller/products/:id` | Peran aktif **Penjual** | Perbarui produk milik sendiri |
| DELETE | `/api/seller/products/:id` | Peran aktif **Penjual** | Hapus produk milik sendiri |

> Endpoint `/api/seller/*` menolak (401/403) bila belum login atau **peran aktif** bukan `Penjual`.
> Operasi produk di-scope ke pemilik: produk milik penjual lain diperlakukan **404** (cegah IDOR).

## Keputusan Desain (didokumentasikan)

- **Admin sebagai akun terpisah** (`User.isAdmin`), di luar pool multi-peran non-admin. Pemilihan peran aktif hanya untuk Pembeli/Penjual/Pengemudi.
- **Peran aktif disimpan di sesi server** (`req.session.activeRole`), bukan di DB / frontend → otorisasi tidak bisa dipalsukan dari klien.
- **Pemilihan peran:** 1 peran → otomatis aktif; >1 peran → `needsRoleSelection = true` (frontend wajib menampilkan modal sebelum dashboard).
- **Uang = Integer Rupiah** (IDR tanpa satuan sen) → bebas galat floating point. `wallets` adalah placeholder Level 1.
- **Katalog produk** kini bersumber dari tabel `products` (Level 2). Kontrak endpoint publik tidak berubah dari Level 1 (prinsip Open/Closed) sehingga frontend katalog tetap kompatibel.
- **Satu penjual satu toko** (`Store.ownerId @unique`) dan **nama toko unik** (`Store.name @unique`) ditegakkan di DB + validasi backend. Pemilihan model ini didokumentasikan; dapat diperluas ke banyak toko per penjual bila dibutuhkan.

> **Dicadangkan untuk level berikut** (sudah disepakati agar konsisten): pembayaran **satu toko**, **PPN 12%** di checkout, dan status pesanan baku **Sedang Dikemas → Menunggu Pengirim → Sedang Dikirim → Pesanan Selesai / Dikembalikan**.

## Catatan Keamanan (fondasi Level 1; diperdalam di Level 7)

- **SQL Injection:** seluruh akses DB lewat Prisma (query berparameter) — tidak ada SQL string mentah.
- **XSS:** nama & komentar ulasan di-escape saat output (lihat `utils/sanitize.js`).
- **Hashing:** bcrypt 10 rounds; plaintext tidak pernah disimpan.
- **Sesi:** cookie `httpOnly` + `sameSite=lax`; **regenerasi ID sesi saat login** (anti session-fixation); logout menghancurkan sesi.
- **Otorisasi:** `requireActiveRole(...)` & `requireAdmin` memverifikasi peran **di server**.
- **Validasi input:** Zod menolak input tidak valid sebelum mencapai logika bisnis.

## Struktur Proyek

```
backend/
├─ prisma/
│  ├─ schema.prisma      # model data (users, roles, user_roles, wallets, stores, products, app_reviews, sessions)
│  └─ seed.js            # peran + akun demo + toko & produk + ulasan contoh
└─ src/
   ├─ config/            # env, prisma (singleton), session
   ├─ middlewares/       # auth (peran aktif), error, validate
   ├─ utils/             # password (bcrypt), sanitize (escape XSS), ApiError
   ├─ validators/        # skema Zod (auth, review, store, product)
   ├─ modules/           # auth | users | roles | products | stores | seller | reviews  (routes → controller → service)
   ├─ docs/openapi.js    # spesifikasi Swagger
   ├─ routes/index.js    # mount /api/*
   ├─ app.js             # perakitan Express
   └─ server.js          # entrypoint
```

## Status (Backend)

**Level 1:** ✅ Otentikasi + peran aktif (server-side) · ✅ Katalog publik · ✅ Ulasan aman · ✅ Swagger.
**Level 2:** ✅ Toko (CRUD, nama unik) · ✅ Produk (CRUD, scoped pemilik, IDOR-safe) · ✅ Katalog publik dari DB · ✅ Endpoint toko publik · ✅ Swagger diperbarui.

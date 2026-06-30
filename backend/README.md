# SEAPEDIA — Backend (Level 1)

API marketplace multi-peran SEAPEDIA untuk **COMPFEST 18 Software Engineering Academy**.
Level 1 mencakup: **pasar publik**, **otentikasi + kesadaran peran (peran aktif)**, dan **ulasan aplikasi publik**.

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
| `multirole` | `Multirole123!` | Pembeli + Penjual + Pengemudi (untuk demo pemilihan peran aktif) |

### Cara membuat akun Admin
Akun Admin **tidak** dibuat lewat registrasi publik. Admin disiapkan via seed (`prisma/seed.js`, flag `isAdmin = true`). Untuk menambah admin baru, tambahkan entri di seed lalu jalankan `npm run seed`.

## Endpoint API (Level 1)

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/health` | Publik | Health check |
| GET | `/api/roles` | Publik | Daftar peran non-admin |
| GET | `/api/products` | Publik (tamu) | Daftar produk (dummy L1) |
| GET | `/api/products/:id` | Publik (tamu) | Detail produk |
| GET | `/api/reviews` | Publik (tamu) | Daftar ulasan aplikasi |
| POST | `/api/reviews` | Publik (tamu) | Kirim ulasan (nama, rating 1–5, komentar) |
| POST | `/api/auth/register` | Publik | Registrasi |
| POST | `/api/auth/login` | Publik | Login (membuat sesi) |
| POST | `/api/auth/logout` | Login | Logout |
| GET | `/api/auth/me` | Login | Profil + peran + peran aktif |
| POST | `/api/auth/select-role` | Login | Pilih peran aktif |
| GET | `/api/users/dashboard-summary` | Login | Ringkasan dashboard peka peran |

## Keputusan Desain (didokumentasikan)

- **Admin sebagai akun terpisah** (`User.isAdmin`), di luar pool multi-peran non-admin. Pemilihan peran aktif hanya untuk Pembeli/Penjual/Pengemudi.
- **Peran aktif disimpan di sesi server** (`req.session.activeRole`), bukan di DB / frontend → otorisasi tidak bisa dipalsukan dari klien.
- **Pemilihan peran:** 1 peran → otomatis aktif; >1 peran → `needsRoleSelection = true` (frontend wajib menampilkan modal sebelum dashboard).
- **Uang = Integer Rupiah** (IDR tanpa satuan sen) → bebas galat floating point. `wallets` adalah placeholder Level 1.
- **Katalog produk** memakai data dummy di Level 1; sumber akan diganti ke tabel DB di Level 2 tanpa mengubah kontrak endpoint.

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
│  ├─ schema.prisma      # model data (users, roles, user_roles, wallets, app_reviews, sessions)
│  └─ seed.js            # peran + akun demo + ulasan contoh
└─ src/
   ├─ config/            # env, prisma (singleton), session
   ├─ middlewares/       # auth (peran aktif), error, validate
   ├─ utils/             # password (bcrypt), sanitize (escape XSS), ApiError
   ├─ validators/        # skema Zod (auth, review)
   ├─ data/              # dummyProducts (L1)
   ├─ modules/           # auth | users | reviews | products | roles  (routes → controller → service)
   ├─ docs/openapi.js    # spesifikasi Swagger
   ├─ routes/index.js    # mount /api/*
   ├─ app.js             # perakitan Express
   └─ server.js          # entrypoint
```

## Status Level 1 (Backend)

✅ Otentikasi + peran aktif (server-side) · ✅ Katalog publik · ✅ Ulasan aman · ✅ Swagger · ⏭️ Frontend React (tahap berikutnya).

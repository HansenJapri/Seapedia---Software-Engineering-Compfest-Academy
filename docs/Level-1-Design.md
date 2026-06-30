# Desain Level 1 — Pasar Publik, Otentikasi, Peran Aktif, Ulasan

> Dokumen desain ringkas (Spec-Driven Development) untuk Level 1 SEAPEDIA.
> Stack: **Node.js + Express + express-session (SQLite store)**, **Prisma + SQLite**, **bcryptjs**, **Zod**. Frontend: **React + Vite + Tailwind** (dibangun pada tahap berikutnya).

## 1. User Stories

- Sebagai **tamu**, saya ingin menelusuri beranda, daftar produk, dan detail produk, agar memahami SEAPEDIA sebelum mendaftar.
- Sebagai **tamu/pengguna**, saya ingin mengirim ulasan aplikasi (nama, rating 1–5, komentar) tanpa checkout, agar bisa memberi umpan balik awal.
- Sebagai **pengguna**, saya ingin mendaftar, login, dan logout dengan aman, agar dapat mengakses fitur sesuai peran.
- Sebagai **pengguna multi-peran**, saya ingin memilih peran aktif setelah login, agar sistem tahu kapasitas apa yang sedang saya gunakan.
- Sebagai **pengguna**, saya ingin dashboard yang menampilkan peran yang saya miliki dan peran aktif saat ini.

## 2. Aturan Bisnis & Kriteria (Notasi EARS)

- Sistem **harus** menyimpan kata sandi sebagai hash bcrypt; plaintext tidak pernah disimpan.
- **WHEN** pengguna login dan memiliki tepat satu peran non-admin, **THEN** peran tersebut otomatis menjadi peran aktif.
- **WHEN** pengguna login dan memiliki lebih dari satu peran non-admin, **THEN** peran aktif kosong dan `needsRoleSelection = true` (frontend wajib menampilkan modal pemilihan peran sebelum dashboard).
- **WHILE** peran aktif belum dipilih, **THEN** endpoint privat berbasis peran menolak akses (403).
- **IF** permintaan ke aksi peran X tidak memiliki peran aktif = X, **THEN** tolak dengan 403 (diverifikasi di sisi server).
- **IF** input registrasi/login/ulasan tidak valid, **THEN** tolak dengan 400 dan daftar error per-field.
- Sistem **harus** meng-escape nama & komentar ulasan saat ditampilkan agar tidak mengeksekusi skrip / merusak tata letak.
- **Tamu** boleh GET katalog/detail/ulasan dan POST ulasan; selain itu butuh login.
- Admin adalah akun terpisah (flag `isAdmin`), **tidak** ikut dalam pemilihan peran non-admin.

## 3. Model Data (Prisma / SQLite)

| Tabel | Kolom kunci | Catatan |
|-------|-------------|---------|
| `users` | id, username (UNIQUE), email (UNIQUE), passwordHash, fullName, isAdmin | Admin = `isAdmin = true`, di-seed |
| `roles` | id, name (UNIQUE) | Seed: Pembeli, Penjual, Pengemudi |
| `user_roles` | (userId, roleId) PK | M:N peran yang dimiliki |
| `wallets` | id, userId (UNIQUE), balance (Int IDR) | Placeholder L1, dipakai penuh L3 |
| `app_reviews` | id, reviewerName, rating, comment, createdAt | Ulasan aplikasi publik |
| `sessions` | id, sid (UNIQUE), data, expiresAt | Store sesi (prisma-session-store) |

**Peran aktif** tidak disimpan di DB — hidup di sesi server (`req.session.activeRole`). **Uang** = Integer Rupiah (tanpa desimal).

## 4. Kontrak API (Level 1)

Semua respons memakai amplop konsisten: `{ success: boolean, message?, data?, errors? }`.

| Method | Endpoint | Akses | Fungsi |
|--------|----------|-------|--------|
| GET | `/api/health` | publik | health check |
| GET | `/api/roles` | publik | daftar peran non-admin (untuk form daftar) |
| GET | `/api/products` | publik (tamu) | daftar produk (dummy L1) |
| GET | `/api/products/:id` | publik (tamu) | detail produk |
| GET | `/api/reviews` | publik (tamu) | daftar ulasan aplikasi (komentar ter-escape) |
| POST | `/api/reviews` | publik (tamu) | kirim ulasan (nama, rating 1–5, komentar) |
| POST | `/api/auth/register` | publik | registrasi (username, email, fullName, password, roles[]) |
| POST | `/api/auth/login` | publik | login (username, password) |
| POST | `/api/auth/logout` | login | hapus sesi |
| GET | `/api/auth/me` | login | profil + peran + peran aktif + placeholder finansial |
| POST | `/api/auth/select-role` | login | set peran aktif (role) |
| GET | `/api/users/dashboard-summary` | login | ringkasan dashboard peka peran |

**Contoh — `POST /api/auth/login` (200):**
```json
{
  "success": true,
  "message": "Login berhasil.",
  "data": {
    "user": { "id": 1, "username": "multirole", "roles": ["Pembeli","Penjual","Pengemudi"], "isAdmin": false },
    "activeRole": null,
    "needsRoleSelection": true
  }
}
```

**Contoh — error validasi (400):**
```json
{ "success": false, "message": "Validasi gagal.", "errors": [ { "field": "rating", "reason": "Peringkat maksimal 5." } ] }
```

## 5. Keamanan (fondasi, diperdalam di Level 7)

- **SQL Injection:** seluruh akses via Prisma (query berparameter) — tanpa string SQL mentah.
- **XSS:** komentar/nama ulasan di-escape saat output; React juga meng-escape secara default.
- **Hashing:** bcrypt (10 rounds).
- **Sesi:** cookie `httpOnly`, `sameSite=lax`, regenerasi ID sesi saat login (anti session-fixation), logout menghancurkan sesi.
- **Otorisasi:** middleware `requireActiveRole(...)` & `requireAdmin` memverifikasi peran **di server**.
- **Validasi:** Zod menolak input tidak valid sebelum mencapai logika bisnis.

## 6. Struktur Folder Backend (separation of concerns)

```
backend/
  prisma/            schema.prisma, seed.js, migrations/
  src/
    config/          env, prisma (singleton), session
    middlewares/     auth (peran aktif), error, validate
    utils/           password (bcrypt), sanitize (escape), ApiError
    validators/      skema Zod (auth, review)
    data/            dummyProducts (L1)
    modules/         auth | users | reviews | products | roles  (routes→controller→service)
    docs/            openapi (Swagger)
    routes/          index (mount /api/*)
    app.js           wiring Express
    server.js        entrypoint
```

## 7. Definition of Done (Level 1 — Backend)

- [x] Migrasi & seed berjalan; akun demo tersedia (admin + tiap peran + multi-peran).
- [x] Register/login/logout berfungsi; kata sandi ter-hash.
- [x] Pemilihan peran aktif; `needsRoleSelection` benar untuk multi-peran.
- [x] Rute privat ditolak tanpa peran aktif yang sesuai (403) — diuji.
- [x] Katalog & detail produk publik; ulasan publik (GET/POST) dengan escaping.
- [x] Dokumentasi API (Swagger di `/api/docs`) + README.
- [ ] Frontend React (tahap berikutnya).

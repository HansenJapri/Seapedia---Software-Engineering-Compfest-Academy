# SEAPEDIA — Backend (Level 1–7)

API marketplace multi-peran SEAPEDIA untuk **COMPFEST 18 Software Engineering Academy**.

- **Level 1:** pasar publik, otentikasi + kesadaran peran (peran aktif), ulasan aplikasi publik.
- **Level 2:** **toko & produk penjual (CRUD)**, katalog publik berbasis **database**, endpoint toko publik. Operasi penjual memerlukan **peran aktif "Penjual"**.
- **Level 3:** **dompet + top-up + riwayat transaksi**, **manajemen alamat**, **keranjang satu toko**, **checkout** (subtotal + ongkir per metode + **PPN 12%** + total, pengurangan stok aman), **pesanan + riwayat status berstempel waktu**, daftar pesanan masuk penjual. Operasi pembeli memerlukan **peran aktif "Pembeli"**.
- **Level 4:** **Voucher & Promosi** (kedaluwarsa + kuota), **diskon di checkout** (dipotong **sebelum PPN**), endpoint **admin** buat/lihat diskon, penjual **memproses pesanan** (Sedang Dikemas → Menunggu Pengirim), **laporan** pengeluaran pembeli & pendapatan penjual.
- **Level 5:** **alur Pengemudi** — cari pekerjaan (hanya pesanan **Menunggu Pengirim**), **ambil** (→ Sedang Dikirim, anti double-take), **konfirmasi selesai** (→ Pesanan Selesai), dashboard **penghasilan** (80% ongkir), riwayat. Pembeli & Penjual melacak pengemudi + timeline. Operasi memerlukan **peran aktif "Pengemudi"**.
- **Level 6:** **pemantauan Admin** (pengguna/toko/produk/pesanan/voucher/promo/pengiriman/pesanan terlambat), **manajemen Voucher/Promo lengkap** (buat/aktif-nonaktif/hapus), **SLA per metode kirim** + **pengembalian dana otomatis** pesanan terlambat (→ Dikembalikan, refund ke dompet, stok dipulihkan, **idempoten**), dan **simulasi "maju hari"**. Khusus akun **Admin**.
- **Level 7:** **penguatan & audit keamanan** — anti SQLi (Prisma parameterized), anti XSS (escape ulasan + React), validasi Zod field wajib, sesi httpOnly + logout + kedaluwarsa terdokumentasi, **RBAC server-side** & anti-IDOR, **header keamanan** (`middlewares/security.js`). Dokumen lengkap: [`../docs/SECURITY.md`](../docs/SECURITY.md).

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

### Level 3 — Dompet, Keranjang, Checkout, Pesanan

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/shipping-methods` | Publik | Metode kirim + tarif + tax rate (0.12) |
| GET | `/api/buyer/wallet` | Peran aktif **Pembeli** | Saldo + riwayat transaksi |
| POST | `/api/buyer/wallet/topup` | Peran aktif **Pembeli** | Top-up saldo (simulasi) |
| GET/POST | `/api/buyer/addresses` | Peran aktif **Pembeli** | Daftar / tambah alamat |
| PATCH/DELETE | `/api/buyer/addresses/:id` | Peran aktif **Pembeli** | Ubah / hapus alamat sendiri |
| GET/DELETE | `/api/buyer/cart` | Peran aktif **Pembeli** | Ringkasan / kosongkan keranjang |
| POST | `/api/buyer/cart/items` | Peran aktif **Pembeli** | Tambah item (tolak **409** bila beda toko) |
| PATCH/DELETE | `/api/buyer/cart/items/:productId` | Peran aktif **Pembeli** | Ubah jumlah / hapus item |
| POST | `/api/buyer/checkout/preview` | Peran aktif **Pembeli** | Ringkasan biaya tanpa membuat pesanan |
| POST | `/api/buyer/orders` | Peran aktif **Pembeli** | Checkout — buat pesanan (status awal Sedang Dikemas) |
| GET | `/api/buyer/orders` · `/:id` | Peran aktif **Pembeli** | Riwayat & detail pesanan + timeline |
| GET | `/api/seller/orders` · `/:id` | Peran aktif **Penjual** | Pesanan masuk untuk toko sendiri |

> **Keamanan checkout:** seluruh proses berada dalam satu transaksi DB. Stok dikurangi dengan
> `updateMany` berkondisi `stock >= qty` (tidak pernah negatif); saldo dipotong berkondisi
> `balance >= total` (tolak bila kurang). Pesanan, item (snapshot harga), riwayat status, dan
> transaksi dompet dibuat atomik; keranjang dikosongkan. Pesanan milik user lain → **404** (anti-IDOR).

### Level 4 — Diskon, Pemrosesan Pesanan, Laporan

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/discounts` | Publik | Voucher & promo yang masih berlaku |
| GET/POST | `/api/admin/vouchers` | **Admin** | Lihat / buat voucher (kedaluwarsa + kuota) |
| GET/POST | `/api/admin/promos` | **Admin** | Lihat / buat promo (kedaluwarsa) |
| POST | `/api/buyer/checkout/preview` · `/orders` | Peran aktif **Pembeli** | Terima `voucherCode` & `promoCode` opsional |
| POST | `/api/seller/orders/:id/process` | Peran aktif **Penjual** | Sedang Dikemas → Menunggu Pengirim (pemilik) |
| GET | `/api/seller/report` | Peran aktif **Penjual** | Laporan pendapatan |
| GET | `/api/buyer/report` | Peran aktif **Pembeli** | Laporan pengeluaran |

> Endpoint `/api/admin/*` menolak **403** bila bukan akun Admin. Memproses pesanan milik toko lain
> → **404** (anti-IDOR); pemrosesan hanya valid dari status "Sedang Dikemas".

### Level 5 — Pengiriman & Pengemudi

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/driver/jobs` | Peran aktif **Pengemudi** | Pekerjaan tersedia (hanya "Menunggu Pengirim", belum diambil) |
| GET | `/api/driver/jobs/:id` | Peran aktif **Pengemudi** | Detail pekerjaan (tersedia / milik sendiri) |
| POST | `/api/driver/jobs/:id/take` | Peran aktif **Pengemudi** | Ambil → Sedang Dikirim (atomik, anti double-take) |
| POST | `/api/driver/jobs/:id/complete` | Peran aktif **Pengemudi** | Selesai → Pesanan Selesai (+ penghasilan) |
| GET | `/api/driver/active` · `/history` | Peran aktif **Pengemudi** | Pekerjaan aktif / riwayat selesai |
| GET | `/api/driver/report` | Peran aktif **Pengemudi** | Penghasilan (Σ 80% ongkir pesanan selesai) |

> **Anti double-take (satu pesanan satu pengemudi):** ambil pekerjaan memakai `updateMany` berkondisi
> `status = 'Menunggu Pengirim' AND driverId IS NULL` → set `Sedang Dikirim` + `driverId`. Bila `count ≠ 1`
> (sudah diambil / berubah), tolak **409**. Penyelesaian hanya valid dari "Sedang Dikirim" oleh pengemudi
> penindak. Setiap perubahan dicatat di riwayat status; Pembeli & Penjual melihat pengemudi + timeline.

### Level 6 — Admin: Pemantauan, Diskon Lengkap, Refund Otomatis

| Method | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| GET | `/api/admin/monitoring` | **Admin** | Counts + pesanan per status + pesanan terlambat + toko/pengguna + sim |
| PATCH/DELETE | `/api/admin/vouchers/:id` | **Admin** | Aktif/nonaktif / hapus voucher |
| PATCH/DELETE | `/api/admin/promos/:id` | **Admin** | Aktif/nonaktif / hapus promo |
| GET | `/api/admin/simulate` | **Admin** | Status simulasi (offset hari + SLA) |
| POST | `/api/admin/simulate/advance-day` | **Admin** | Maju 1 hari + jalankan refund otomatis |
| POST | `/api/admin/simulate/run-overdue` | **Admin** | Jalankan refund otomatis (tanpa maju hari) |
| POST | `/api/admin/simulate/reset` | **Admin** | Reset offset ke 0 |

> **SLA (dalam hari, terdokumentasi):** Instan **1** · Hari Berikutnya **2** · Reguler **4** (sejak pesanan dibuat).
> **Refund otomatis aman & idempoten:** hanya pesanan **berjalan** (Sedang Dikemas/Menunggu Pengirim/Sedang
> Dikirim — sudah dibayar, belum selesai/dikembalikan) yang melewati SLA. Transisi ke **Dikembalikan** memakai
> `updateMany` berkondisi status masih eligible → bila `count ≠ 1` dilewati (**cegah refund/stok ganda**). Efek:
> dana **`total`** kembali ke dompet Pembeli + transaksi **REFUND**, **stok dipulihkan**, riwayat status dicatat.
> Pesanan Dikembalikan otomatis **tidak dihitung** sebagai pendapatan Penjual (laporan memfilter status ini).

## Keputusan Desain (didokumentasikan)

- **Admin sebagai akun terpisah** (`User.isAdmin`), di luar pool multi-peran non-admin. Pemilihan peran aktif hanya untuk Pembeli/Penjual/Pengemudi.
- **Peran aktif disimpan di sesi server** (`req.session.activeRole`), bukan di DB / frontend → otorisasi tidak bisa dipalsukan dari klien.
- **Pemilihan peran:** 1 peran → otomatis aktif; >1 peran → `needsRoleSelection = true` (frontend wajib menampilkan modal sebelum dashboard).
- **Uang = Integer Rupiah** (IDR tanpa satuan sen) → bebas galat floating point. `wallets` adalah placeholder Level 1.
- **Katalog produk** kini bersumber dari tabel `products` (Level 2). Kontrak endpoint publik tidak berubah dari Level 1 (prinsip Open/Closed) sehingga frontend katalog tetap kompatibel.
- **Satu penjual satu toko** (`Store.ownerId @unique`) dan **nama toko unik** (`Store.name @unique`) ditegakkan di DB + validasi backend. Pemilihan model ini didokumentasikan; dapat diperluas ke banyak toko per penjual bila dibutuhkan.
- **Pembayaran satu toko (Level 3):** satu keranjang (`Cart.userId @unique`) menyimpan `storeId` toko aktif; menambah produk dari toko berbeda ditolak **409** sampai keranjang dikosongkan. Tampak di UI & ditegakkan di backend.
- **PPN 12% & posisi diskon (Level 3–4):** urutan perhitungan **konsisten & terdokumentasi** —
  `taxableBase = subtotal − diskon` → `PPN = 12% × taxableBase` → `total = taxableBase + ongkir + PPN`.
  Artinya **diskon dipotong dari subtotal SEBELUM PPN** (PPN dihitung atas nilai setelah diskon, di luar ongkir). Lihat `src/constants/orders.js` (`computeOrderTotals`).
- **Voucher vs Promosi (Level 4):** **Voucher** = kedaluwarsa **+ kuota pemakaian** (`maxUses`/`usedCount`);
  **Promosi** = kedaluwarsa **saja** (tanpa batas pemakaian). Keduanya bertipe `PERCENT` (dengan `maxDiscount` opsional) atau `FIXED`.
- **Aturan kombinasi diskon (Level 4):** boleh memakai **paling banyak satu voucher + satu promo**. Tiap
  diskon dihitung dari **subtotal asli** lalu **dijumlahkan**; total diskon dibatasi maksimum sebesar subtotal.
  Voucher/promo yang kedaluwarsa, nonaktif, habis kuota, atau di bawah `minSpend` **ditolak**. Kuota voucher
  dinaikkan secara atomik saat checkout (kondisi `usedCount < maxUses`).
- **Pendapatan & pengeluaran (Level 4):** pendapatan penjual = `Σ(subtotal − diskon)` pesanan **bukan
  Dikembalikan** (ongkir = bagian pengiriman, PPN = pajak, keduanya bukan pendapatan penjual); pengeluaran
  pembeli = `Σ total` pesanan bukan Dikembalikan.
- **Penghasilan pengemudi (Level 5) — TERDOKUMENTASI:** pengemudi menerima **80% dari ongkos kirim**
  pesanan yang berhasil **diselesaikan** (`Pesanan Selesai`); sisanya (20%) bagian platform. Dihitung &
  disimpan (`Order.driverEarning`) saat penyelesaian. Lihat `src/constants/orders.js` (`computeDriverEarning`).
- **SLA & simulasi waktu (Level 6):** SLA per metode kirim (Instan 1 hari, Hari Berikutnya 2, Reguler 4).
  "Maju hari" disimpan sebagai offset di tabel `settings` (`simOffsetDays`); waktu efektif = sekarang + offset.
  Pemicu Admin manual (advance-day / run-overdue) menjalankan refund otomatis — memenuhi opsi "pemicu Admin".
- **Refund otomatis idempoten:** jumlah refund = `total` yang dibayar pembeli; dijamin sekali via transisi
  status berkondisi (anti refund/stok/pendapatan ganda). Pesanan Dikembalikan tidak jadi pendapatan penjual.
- **Ongkos kirim (flat, terdokumentasi):** Instan Rp20.000 · Hari Berikutnya Rp12.000 · Reguler Rp8.000. SLA per metode (untuk refund otomatis) ditetapkan di Level 6.
- **Status pesanan baku** (tidak diterjemahkan/diubah): `Sedang Dikemas → Menunggu Pengirim → Sedang Dikirim → Pesanan Selesai / Dikembalikan`. Status awal setelah checkout = **Sedang Dikemas**; setiap perubahan dicatat di `OrderStatusHistory` (berstempel waktu).
- **Uang = Integer Rupiah** di seluruh perhitungan (dompet, harga, ongkir, PPN, total) → bebas galat floating point.

> **Dicadangkan untuk level berikut** (sudah disepakati agar konsisten): pembayaran **satu toko**, **PPN 12%** di checkout, dan status pesanan baku **Sedang Dikemas → Menunggu Pengirim → Sedang Dikirim → Pesanan Selesai / Dikembalikan**.

## Catatan Keamanan (diaudit di Level 7 — detail: [`../docs/SECURITY.md`](../docs/SECURITY.md))

- **SQL Injection:** seluruh akses DB lewat Prisma (query berparameter) — tidak ada SQL string mentah.
- **XSS:** nama & komentar ulasan di-escape saat output (`utils/sanitize.js`) + didecode aman di klien; semua konten dirender React (auto-escape).
- **Validasi input (Zod):** email, telepon, rating, kuantitas, harga, stok, diskon — input tak valid ditolak `400` per-field.
- **Hashing:** bcrypt 10 rounds; plaintext tidak pernah disimpan.
- **Sesi:** cookie `httpOnly` + `sameSite=lax` + `secure`(prod); **regenerasi ID sesi saat login** (anti session-fixation); logout menghancurkan sesi; **kedaluwarsa 7 hari (rolling)** terdokumentasi.
- **RBAC server-side:** `requireAuth` / `requireActiveRole(...)` / `requireAdmin` memverifikasi peran **aktif di sesi** — bukan klaim UI.
- **IDOR:** resource privat di-scope ke pemilik → milik orang lain `404`/`403`.
- **Header keamanan:** `middlewares/security.js` (nosniff, DENY frame, referrer, dll.); `x-powered-by` mati; CORS terkunci.

## Struktur Proyek

```
backend/
├─ prisma/
│  ├─ schema.prisma      # users, roles, user_roles, wallets(+transactions), addresses, stores,
│  │                     #   products, carts(+items), orders(+items, +status_history),
│  │                     #   vouchers, promos, settings (offset simulasi), app_reviews, sessions
│  │                     #   (orders juga menyimpan driverId + driverEarning — Level 5)
│  └─ seed.js            # + pesanan demo "Menunggu Pengirim" agar pengemudi punya pekerjaan
└─ src/
   ├─ config/            # env, prisma (singleton), session
   ├─ middlewares/       # auth (peran aktif), security (header), error, validate
   ├─ utils/             # password (bcrypt), sanitize (escape XSS), ApiError
   ├─ constants/         # orders (status baku, metode kirim, PPN 12%, hitung total + diskon)
   ├─ validators/        # skema Zod (auth, review, store, product, wallet, address, cart, checkout, discount)
   ├─ modules/           # auth | users | roles | products | stores | seller | buyer | driver | discounts | admin | reviews
   ├─ docs/openapi.js    # spesifikasi Swagger
   ├─ routes/index.js    # mount /api/*
   ├─ app.js             # perakitan Express
   └─ server.js          # entrypoint
```

## Status (Backend)

**Level 1:** ✅ Otentikasi + peran aktif (server-side) · ✅ Katalog publik · ✅ Ulasan aman · ✅ Swagger.
**Level 2:** ✅ Toko (CRUD, nama unik) · ✅ Produk (CRUD, scoped pemilik, IDOR-safe) · ✅ Katalog publik dari DB · ✅ Endpoint toko publik.
**Level 3:** ✅ Dompet + top-up + riwayat · ✅ Alamat (CRUD) · ✅ Keranjang satu toko · ✅ Checkout (PPN 12%, stok aman, saldo) · ✅ Pesanan + riwayat status · ✅ Pesanan masuk penjual.
**Level 4:** ✅ Voucher & Promo (kedaluwarsa/kuota) · ✅ Diskon di checkout (sebelum PPN) · ✅ Endpoint admin buat/lihat · ✅ Penjual proses pesanan (Sedang Dikemas → Menunggu Pengirim) · ✅ Laporan pembeli & penjual.
**Level 5:** ✅ Pekerjaan pengiriman (hanya Menunggu Pengirim) · ✅ Ambil (Sedang Dikirim, anti double-take) · ✅ Selesai (Pesanan Selesai) · ✅ Penghasilan 80% ongkir + riwayat · ✅ Pelacakan Pembeli/Penjual.
**Level 6:** ✅ Pemantauan Admin · ✅ Voucher/Promo lengkap (aktif-nonaktif/hapus) · ✅ SLA per metode · ✅ Refund otomatis idempoten (dompet+stok+status) · ✅ Simulasi maju hari.
**Level 7:** ✅ Audit SQLi/XSS/validasi · ✅ Sesi+logout+kedaluwarsa · ✅ RBAC server-side & anti-IDOR (diaudit) · ✅ Header keamanan · ✅ Dokumentasi keamanan ([SECURITY.md](../docs/SECURITY.md)) + data demo final.

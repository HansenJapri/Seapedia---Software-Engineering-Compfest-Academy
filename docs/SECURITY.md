# SEAPEDIA — Catatan Keamanan (Level 7)

Dokumen ini merangkum langkah keamanan SEAPEDIA (SQL Injection, XSS, validasi input, sesi, RBAC,
IDOR) beserta **kasus uji** dan hasil yang diharapkan. Keamanan diterapkan sejak Level 1 dan
diperkuat/diaudit di Level 7.

---

## 1. SQL Injection — dicegah

- **Seluruh akses database lewat Prisma Client** (query berparameter otomatis). Tidak ada string SQL
  mentah / `queryRaw` di seluruh `backend/src`.
- Parameter path numerik divalidasi (`Number(id)` + `Number.isInteger`) sebelum query.
- Input tervalidasi Zod sebelum mencapai lapisan data.

**Kasus uji:** kirim payload mirip SQL ke login / ulasan / checkout.

| Aksi | Payload | Hasil |
|------|---------|-------|
| Login username | `' OR '1'='1` | `401` — diperlakukan sebagai string literal; tidak ada user cocok |
| Login username | `admin'--` | `401` — tidak mengubah struktur query |
| Ulasan / alamat | `Robert'); DROP TABLE users;--` | Tersimpan sebagai teks biasa; tidak dieksekusi |

---

## 2. Cross-Site Scripting (XSS) — dicegah

- **Semua konten dinamis dirender oleh React**, yang meng-escape teks secara otomatis (tidak ada
  `dangerouslySetInnerHTML` di seluruh `frontend/src`).
- **Ulasan publik** (satu-satunya konten bebas dari tamu) di-**escape di server** saat output
  (`utils/sanitize.js`), lalu di-**decode di klien** (`lib/format.js#decodeBasicEntities`) dan dirender
  React sebagai **teks** — tampil benar tanpa escape ganda, tetap tidak pernah dieksekusi
  (defense-in-depth berlapis).
- Header `X-Content-Type-Options: nosniff` & `X-Frame-Options: DENY` (lihat `middlewares/security.js`).

**Kasus uji:** kirim komentar ulasan `<script>alert(1)</script><img src=x onerror=alert(1)>`.
**Hasil:** tampil sebagai teks literal; tidak ada tag `<script>`/`<img>` tersuntik; tidak ada dialog;
tata letak tidak rusak. (Diverifikasi via preview di Level 1 & Level 7.)

---

## 3. Validasi Input — field wajib ditolak bila tidak valid

Validasi **Zod** di sisi server pada semua endpoint yang mengubah data; pesan error per-field
dikembalikan (`{ success:false, message, errors:[{field,reason}] }`).

| Field | Aturan |
|-------|--------|
| Email | format email valid (registrasi) |
| Telepon | 6–20 digit, boleh `+ - spasi` (alamat) |
| Peringkat (rating) | integer 1..5 (ulasan) |
| Kuantitas | integer 1..1000 (keranjang) |
| Harga | integer ≥ 0 (produk) |
| Stok | integer ≥ 0 (produk) |
| Diskon | `PERCENT` 1..100 atau `FIXED` > 0; kuota/kedaluwarsa (voucher/promo) |
| Password | 8..72 karakter; username 3..30 `[a-zA-Z0-9_.]` |

Body JSON dibatasi `1mb`. Input tidak valid → `400` dengan pesan jelas (bukan 500).

---

## 4. Sesi & Logout

- Sesi berbasis **cookie `httpOnly`** (tidak terbaca JavaScript → tahan XSS) + `sameSite=lax` +
  `secure` di produksi (HTTPS). Disimpan server-side (tabel `sessions` via Prisma).
- **Regenerasi ID sesi saat login/registrasi** → mitigasi *session fixation*.
- **Logout** memanggil `req.session.destroy()` + `clearCookie` → sesi dibatalkan di server; request
  terproteksi berikutnya menghasilkan `401`.
- **Kedaluwarsa sesi (terdokumentasi):** `maxAge` **7 hari**, `rolling: true` (diperpanjang tiap
  request aktif). Sesi kedaluwarsa dibersihkan otomatis dari store tiap 2 menit. Lihat
  `config/session.js`.

**Kasus uji:** logout lalu akses `GET /api/auth/me` / dashboard → `401` / diarahkan ke halaman masuk.

---

## 5. Kontrol Akses Berbasis Peran (RBAC) — diverifikasi di server

- Otorisasi mengikuti **PERAN AKTIF di sesi server** (`req.session.activeRole`), **bukan** klaim dari
  frontend. Middleware: `requireAuth`, `requireActiveRole(peran)`, `requireAdmin`.
- Rute frontend (`ProtectedRoute`) hanya UX; **penegakan sebenarnya di backend**. Mengubah rute/URL di
  klien tidak menembus proteksi — API tetap mengembalikan `401/403`.
- Pengguna **multi-peran** hanya boleh aksi sesuai peran aktif; berganti peran memerlukan
  `POST /api/auth/select-role` (peran harus benar-benar dimiliki).
- **Admin = akun terpisah** (`isAdmin`); endpoint `/api/admin/*` khusus admin.

**Matriks uji (contoh):**

| Sebagai | Aksi | Hasil |
|---------|------|-------|
| Tamu (tanpa login) | `GET /api/buyer/wallet` | `401` |
| Pembeli aktif | `GET /api/seller/store` | `403` (peran aktif salah) |
| Multi-peran, belum pilih peran | `GET /api/seller/*` | `403` |
| Non-admin | `POST /api/admin/vouchers` | `403` |
| Pembeli | ambil peran yang tidak dimiliki via `select-role` | `403` |

---

## 6. IDOR — akses sumber daya milik orang lain dicegah

Semua akses resource privat **di-scope ke pemilik** (userId/ownerId dari sesi). Resource milik orang
lain diperlakukan **404** (menghindari kebocoran keberadaan) atau **403**.

| Resource | Scope | Non-pemilik |
|----------|-------|-------------|
| Produk penjual (update/hapus) | `store.ownerId = userId` | `404` |
| Pesanan pembeli (`/buyer/orders/:id`) | `buyerId = userId` | `404` |
| Pesanan penjual (`/seller/orders/:id`) | `store.ownerId = userId` | `404` |
| Proses pesanan penjual | pemilik toko | `404` |
| Alamat (`/buyer/addresses/:id`) | `userId` | `404` |
| Pekerjaan pengemudi | tersedia / `driverId = userId` | `404` |
| Keranjang/dompet | per-sesi (`userId`) | tidak dapat diakses lintas user |

---

## 7. Header Keamanan HTTP

`middlewares/security.js` memasang pada semua respons: `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `X-XSS-Protection: 0` (filter lawas
dimatikan; pertahanan via escaping/React), `Permissions-Policy` (nonaktifkan geolocation/mic/kamera).
`x-powered-by` dinonaktifkan. **CORS** dikunci ke origin frontend + `credentials`.

---

## 8. Aturan Bisnis Inti (rekap terdokumentasi)

- **Pembayaran satu toko:** satu keranjang = satu toko; produk toko lain ditolak `409` sampai keranjang
  dikosongkan.
- **PPN 12% & posisi diskon:** `taxableBase = subtotal − diskon` → `PPN = 12% × taxableBase` →
  `total = taxableBase + ongkir + PPN` (diskon **sebelum** PPN). Kombinasi maks 1 voucher + 1 promo,
  masing-masing dari subtotal asli, dijumlah, dibatasi ≤ subtotal.
- **Penghasilan pengemudi:** **80% dari ongkir** pesanan yang diselesaikan (20% platform).
- **SLA & simulasi waktu:** Instan 1 hari · Hari Berikutnya 2 · Reguler 4. Refund otomatis pesanan
  terlambat → **Dikembalikan** (dana kembali ke dompet + tx REFUND, stok dipulihkan), **idempoten**
  (cegah refund/stok/pendapatan ganda). Simulasi via pemicu Admin **Maju 1 hari**.
- **Status pesanan baku:** `Sedang Dikemas → Menunggu Pengirim → Sedang Dikirim → Pesanan Selesai /
  Dikembalikan` (tidak diubah/diterjemahkan).

---

## 9. Dokumentasi API & Data Demo

- **Swagger/OpenAPI** interaktif: `http://localhost:4000/api/docs`.
- **Akun demo** untuk semua peran di-seed (`backend/prisma/seed.js`) — lihat README.
- **Panduan uji end-to-end** per level ada di `README.md` (bagian "Panduan uji").

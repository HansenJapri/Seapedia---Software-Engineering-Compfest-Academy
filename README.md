# SEAPEDIA — Marketplace Multi-Penjual

Platform e-commerce yang menghubungkan **penjual, pembeli, dan pengemudi pengiriman** dalam satu
pengalaman pasar. Dibangun bertahap (7 level) untuk **COMPFEST 18 — Software Engineering Academy**.

- **Backend** — Node.js + Express + express-session (cookie httpOnly) + Prisma + SQLite + bcryptjs + Zod
- **Frontend** — React + Vite + Tailwind CSS (tema biru profesional / netral modern)

> **Status saat ini: Level 7 selesai (backend + frontend) — SEMUA 7 LEVEL SELESAI.**
> Level 1: pasar publik, otentikasi & kesadaran peran aktif, ulasan publik, fondasi UI.
> Level 2: pengalaman penjual — toko (nama unik), CRUD produk, katalog publik berbasis database.
> Level 3: dompet pembeli + top-up, alamat, keranjang satu toko, checkout (PPN 12%), pesanan + timeline status.
> Level 4: voucher & promosi (diskon di checkout, sebelum PPN), penjual memproses pesanan, laporan pembeli & penjual.
> Level 5: alur pengemudi — cari/ambil/selesaikan pekerjaan pengiriman, penghasilan (80% ongkir), pelacakan.
> Level 6: pemantauan admin, manajemen voucher/promo lengkap, SLA + refund otomatis pesanan terlambat, simulasi maju waktu.
> Level 7: penguatan keamanan (SQLi, XSS, validasi, sesi, RBAC, IDOR, header) + dokumentasi & data demo final.

---

## Daftar Isi

- [Arsitektur singkat](#arsitektur-singkat)
- [Prasyarat](#prasyarat)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Akun demo](#akun-demo)
- [Cakupan Level 1](#cakupan-level-1)
- [Aturan bisnis inti](#aturan-bisnis-inti-lintas-level)
- [Catatan keamanan](#catatan-keamanan-fondasi-level-1)
- [Panduan uji Level 1](#panduan-uji-level-1-end-to-end)
- [Struktur repositori](#struktur-repositori)

---

## Arsitektur singkat

```
┌──────────────────────────┐         cookie sesi httpOnly          ┌──────────────────────────┐
│  Frontend (Vite : 5173)  │  ───────────────────────────────────▶ │  Backend API (: 4000)    │
│  React + Tailwind        │   fetch(credentials:'include') + CORS  │  Express + Prisma + SQLite│
└──────────────────────────┘ ◀───────────────────────────────────  └──────────────────────────┘
```

- **Peran aktif disimpan di sesi server** (`req.session.activeRole`), bukan di klien — otorisasi tidak
  bisa dipalsukan dari frontend.
- **Uang = INTEGER Rupiah** (tanpa desimal) di seluruh sistem.
- Amplop respons API konsisten: `{ success, message?, data?, errors? }`.

---

## Prasyarat

- **Node.js 18+** dan **npm**.
- Tidak perlu server database — SQLite berupa file lokal.

---

## Menjalankan secara lokal

Jalankan **dua terminal** (backend & frontend).

### 1) Backend (`http://localhost:4000`)

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
#   -> ganti SESSION_SECRET dengan string acak panjang
npx prisma migrate dev --name init   # buat DB + tabel, seed otomatis akun demo
npm start                   # atau: npm run dev (auto-reload)
```

Dokumentasi API interaktif (Swagger): `http://localhost:4000/api/docs`

### 2) Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
# (opsional) cp .env.example .env  -> ubah VITE_API_BASE_URL bila backend bukan di :4000
npm run dev
```

Buka `http://localhost:5173`.

> **Catatan CORS:** backend hanya mengizinkan origin frontend dari `CLIENT_ORIGIN`
> (default `http://localhost:5173`). Jika frontend dijalankan di port lain, sesuaikan
> `CLIENT_ORIGIN` di `backend/.env` agar cookie sesi terkirim.

---

## Akun demo

Dibuat otomatis oleh seed (`backend/prisma/seed.js`).

| Username    | Password        | Peran                              |
| ----------- | --------------- | ---------------------------------- |
| `admin`     | `Admin123!`     | Admin (akun terpisah)              |
| `pembeli`   | `Pembeli123!`   | Pembeli                            |
| `penjual`   | `Penjual123!`   | Penjual                            |
| `pengemudi` | `Pengemudi123!` | Pengemudi                          |
| `multirole` | `Multirole123!` | Pembeli + Penjual + Pengemudi (toko "Gadget Corner") |
| `dapur`     | `Dapur123!`     | Penjual (toko "Dapur Rempah")      |
| `sport`     | `Sport123!`     | Penjual (toko "Sport Aktif")       |

> **Toko seed (Level 2):** `penjual` → Distro Nusantara · `multirole` → Gadget Corner · `dapur` → Dapur Rempah · `sport` → Sport Aktif. Katalog publik berisi produk dari keempat toko ini.

**Membuat akun Admin:** Admin tidak dibuat lewat registrasi publik. Tambahkan entri ber-`isAdmin`
di `backend/prisma/seed.js` lalu jalankan `npm run seed` di folder `backend`.

---

## Cakupan Level 1

**Frontend (folder `frontend/`):**

- Beranda yang jelas mengomunikasikan **marketplace multi-penjual** (bukan toko tunggal).
- Katalog produk & halaman detail **read-only** untuk tamu (`GET /api/products`).
- **Registrasi, login, logout** dengan penanganan error per-field.
- **Modal pemilihan peran aktif** yang wajib bila pengguna punya >1 peran non-admin
  (`needsRoleSelection`), serta **pengalih peran** di menu profil.
- **Dashboard ringkasan** peka peran (peran dimiliki + peran aktif + placeholder saldo dari
  `GET /api/users/dashboard-summary`) dan **4 dashboard placeholder** (Pembeli/Penjual/Pengemudi/Admin).
- **Ulasan aplikasi publik** (form rating 1–5 + komentar, dapat dikirim tamu) — komentar dirender
  sebagai **teks biasa yang aman**.
- **Komponen reusable** (Button, Input, Card, Navbar, Footer, dll.), **AuthContext**, dan
  **ProtectedRoute berbasis peran aktif**; navigasi responsif yang berbeda untuk tamu vs login.

**Backend (folder `backend/`)** — otentikasi + peran aktif (server-side), katalog publik, ulasan
aman, Swagger. Lihat [`backend/README.md`](backend/README.md).

## Cakupan Level 2 — Pengalaman Penjual

**Backend:** model **Toko** (nama unik, satu penjual satu toko) & **Produk** (nama, deskripsi, harga,
stok, pemilik toko); endpoint Penjual `POST/PATCH /api/seller/store` & CRUD `/api/seller/products`
(butuh **peran aktif Penjual**, scoped ke pemilik, IDOR-safe); katalog publik `GET /api/products`
kini dari **database**; endpoint toko publik `GET /api/stores` & `GET /api/stores/:id`.

**Frontend:** **Dashboard Penjual fungsional** — buat/edit toko (dengan validasi nama unik),
kelola produk (tambah/edit/hapus lewat tabel + modal); halaman **toko publik** `/toko/:id`;
blok info toko + tombol "Kunjungi toko" pada detail produk; katalog & detail kini menampilkan data
dari database.

**Aturan ditegakkan:** nama toko unik (DB + backend), penjual hanya mengelola toko & produk sendiri
(diverifikasi via peran aktif di sesi server), tamu tetap read-only.

## Cakupan Level 3 — Dompet, Keranjang, Checkout

**Backend:** dompet (`/api/buyer/wallet`) + **top-up simulasi** + riwayat transaksi; **alamat** (CRUD);
**keranjang satu toko** (`/api/buyer/cart`); **checkout** (`/api/buyer/orders`) atomik dengan
pengurangan stok aman & pemotongan saldo; **pesanan** + riwayat status berstempel waktu; **pesanan
masuk penjual** (`/api/seller/orders`). Semua endpoint pembeli butuh **peran aktif Pembeli**.

**Frontend:** **Dashboard Pembeli** (saldo, pintasan) + sub-halaman **Dompet** (top-up + riwayat),
**Alamat** (CRUD), **Pesanan** (daftar + detail + **timeline status**); **tombol keranjang** di
navbar dengan badge; halaman **Keranjang** (`/keranjang`) & **Checkout** (`/checkout`) dengan
ringkasan **subtotal + ongkir + PPN 12% + total**; tombol **tambah ke keranjang** di detail produk;
**pesanan masuk** di Dashboard Penjual.

### Aturan bisnis yang didokumentasikan (Level 3)

- **Pembayaran satu toko (single-store checkout):** satu keranjang hanya berisi produk dari **satu
  toko**. Menambah produk dari toko lain ditolak (HTTP **409**); UI menawarkan **kosongkan keranjang**
  lalu tambah ulang. Ditegakkan di backend (`Cart.storeId`) dan tampak di UI (catatan + modal konflik).
- **PPN dikunci 12%**, dihitung dari **subtotal barang** (di luar ongkir): `total = subtotal + ongkir + PPN`.
  Posisi **diskon vs PPN** menyusul di Level 4 (akan didokumentasikan saat itu).
- **Ongkos kirim (flat):** Instan Rp20.000 · Hari Berikutnya Rp12.000 · Reguler Rp8.000.
- **Checkout aman:** transaksi DB tunggal — stok tidak pernah negatif (kondisi `stock ≥ qty`),
  saldo wajib cukup (`balance ≥ total`, jika kurang checkout **ditolak**), pesanan + item (snapshot
  harga) + riwayat status + transaksi dompet dibuat atomik, keranjang dikosongkan.
- **Status awal pesanan = `Sedang Dikemas`**; tiap perubahan status tercatat berstempel waktu.

## Cakupan Level 4 — Diskon & Pemrosesan Pesanan

**Backend:** model **Voucher** & **Promosi**; endpoint **admin** `POST/GET /api/admin/vouchers|promos`;
daftar publik `GET /api/discounts`; checkout menerima `voucherCode`/`promoCode`; penjual memproses
pesanan `POST /api/seller/orders/:id/process`; laporan `GET /api/buyer/report` & `GET /api/seller/report`.

**Frontend:** input **voucher/promo** + daftar kode tersedia di **Checkout** (efek diskon langsung di
ringkasan); baris **Diskon** di rincian biaya & detail pesanan; tombol **Proses pesanan** di detail
pesanan penjual (timeline diperbarui di Pembeli & Penjual); kartu **laporan** pengeluaran (Pembeli) &
pendapatan (Penjual); halaman **Admin → Voucher & Promo** (buat + daftar).

### Aturan diskon yang didokumentasikan (Level 4)

- **Voucher vs Promosi:** Voucher punya **kedaluwarsa + kuota pemakaian**; Promosi punya **kedaluwarsa saja**.
  Tipe diskon `PERCENT` (opsional `maxDiscount`) atau `FIXED`.
- **Posisi diskon vs PPN (konsisten):** diskon dipotong dari **subtotal sebelum PPN** →
  `PPN = 12% × (subtotal − diskon)`, lalu `total = (subtotal − diskon) + ongkir + PPN`.
- **Kombinasi:** paling banyak **1 voucher + 1 promo**; tiap diskon dihitung dari subtotal asli lalu
  dijumlahkan; total diskon dibatasi maksimum sebesar subtotal. Kode kedaluwarsa/habis/nonaktif/di bawah
  `minSpend` **ditolak**.
- **Kode demo (seed):** Voucher `HEMAT10` (10%, min Rp100rb, maks Rp50rb), `POTONG25K` (−Rp25rb, min Rp150rb);
  Promo `PROMO5` (5%), `NEWUSER20K` (−Rp20rb, min Rp100rb). Admin dapat membuat kode baru via UI.
- **Pemrosesan pesanan:** penjual memindahkan **Sedang Dikemas → Menunggu Pengirim** (hanya pemilik, hanya
  dari status tersebut); pesanan baru tersedia bagi Pengemudi setelah ini (Level 5).

## Cakupan Level 5 — Pengiriman & Pengemudi

**Backend:** `Order` menyimpan `driverId` + `driverEarning`; endpoint `GET /api/driver/jobs` (hanya
"Menunggu Pengirim"), `GET /api/driver/jobs/:id`, `POST /api/driver/jobs/:id/take` (→ Sedang Dikirim,
atomik anti double-take), `POST /api/driver/jobs/:id/complete` (→ Pesanan Selesai + penghasilan),
`GET /api/driver/active|history|report`. Semua butuh **peran aktif Pengemudi**.

**Frontend:** **Dashboard Pengemudi** (penghasilan, pekerjaan aktif, tersedia) + **Cari pekerjaan**
(daftar job + estimasi penghasilan), **detail pekerjaan** (ambil/selesaikan, alamat jemput→antar),
**Riwayat**. Pembeli & Penjual melihat **nama pengemudi** + timeline pada detail pesanan.

### Aturan yang didokumentasikan (Level 5)

- **Pekerjaan tersedia = hanya status `Menunggu Pengirim`** yang belum diambil. Pesanan `Sedang Dikemas`
  tidak terlihat oleh pengemudi.
- **Satu pesanan satu pengemudi (anti double-take):** pengambilan atomik (`updateMany` berkondisi status +
  `driverId IS NULL`); pengambilan kedua ditolak **409**.
- **Siklus status:** `Menunggu Pengirim → Sedang Dikirim` (ambil) `→ Pesanan Selesai` (selesai); tiap
  perubahan tercatat berstempel waktu.
- **Penghasilan pengemudi = 80% dari ongkos kirim** pesanan yang diselesaikan (20% bagian platform),
  disimpan saat penyelesaian.

## Cakupan Level 6 — Pemantauan Admin & Penanganan Tunggakan

**Backend:** `GET /api/admin/monitoring` (counts pengguna/toko/produk/pesanan/voucher/promo/pengiriman +
pesanan terlambat + per-status); manajemen diskon lengkap (`PATCH`/`DELETE /api/admin/vouchers|promos/:id`);
simulasi waktu & refund (`GET/POST /api/admin/simulate*`). Model `Setting` menyimpan offset "maju hari".

**Frontend:** **Admin → Pemantauan pasar** (kartu statistik, pesanan per status, daftar pesanan terlambat,
tombol **Maju 1 hari / Proses terlambat / Reset**), dan **Admin → Voucher & Promo** kini punya
**aktif/nonaktif + hapus**. Efek refund terlihat di pesanan Pembeli (status *Dikembalikan*) & dompet (transaksi refund).

### Aturan yang didokumentasikan (Level 6)

- **SLA per metode kirim (dalam hari):** Instan **1** · Hari Berikutnya **2** · Reguler **4** (sejak pesanan dibuat).
- **Refund otomatis** hanya untuk pesanan **berjalan & dibayar** (Sedang Dikemas/Menunggu Pengirim/Sedang
  Dikirim) yang melewati SLA → status **Dikembalikan**, **dana `total` kembali ke dompet** (transaksi refund
  tercatat), **stok dipulihkan**, riwayat status dicatat. **Idempoten** (cegah refund/stok/pendapatan ganda via
  transisi status berkondisi). Pesanan Dikembalikan **tidak** dihitung sebagai pendapatan penjual.
- **Simulasi waktu:** admin memicu **Maju 1 hari** (offset +1, lalu jalankan refund) / **Proses terlambat** /
  **Reset** — cara mensimulasikan "hari berikutnya" tanpa menunggu waktu nyata.

## Cakupan Level 7 — Penguatan Keamanan & Penyelesaian

Fondasi keamanan diterapkan sejak Level 1 dan **diaudit menyeluruh** di Level 7. Rincian lengkap +
kasus uji ada di **[`docs/SECURITY.md`](docs/SECURITY.md)**. Ringkas:

- **SQL Injection:** seluruh akses DB via Prisma (query berparameter) — payload SQL di login/ulasan
  diperlakukan sebagai teks (login → `401`, bukan bypass/500).
- **XSS:** semua konten dirender React (auto-escape, tanpa `dangerouslySetInnerHTML`); ulasan tamu
  di-escape di server + didecode aman di klien. Payload `<script>` tampil sebagai teks inert.
- **Validasi input (Zod):** email, telepon, rating, kuantitas, harga, stok, diskon — input tak valid
  ditolak `400` dengan pesan per-field.
- **Sesi & logout:** cookie `httpOnly`+`sameSite`+`secure`(prod), regenerasi ID saat login, logout
  menghancurkan sesi; **kedaluwarsa 7 hari (rolling)** — terdokumentasi di `config/session.js`.
- **RBAC server-side:** otorisasi mengikuti **peran aktif di sesi** (bukan UI); `/api/admin/*` khusus
  Admin; mengubah rute frontend tidak menembus proteksi (API tetap `401/403`).
- **IDOR:** resource privat di-scope ke pemilik → milik orang lain `404`/`403`.
- **Header keamanan:** `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, dll.
  (`middlewares/security.js`); `x-powered-by` dimatikan; CORS dikunci ke origin frontend.

> **Data demo & dokumentasi final:** akun semua peran di-seed (lihat tabel di atas), dokumentasi API
> interaktif di `/api/docs` (Swagger/OpenAPI), **Postman Collection + Environment** di
> [`postman/`](postman/) (81 request berisi test — jalankan `npx newman run` untuk verifikasi otomatis),
> dan panduan uji end-to-end (langkah 1–28) di bawah.

---

## Aturan bisnis inti (lintas level)

Aturan ini dijaga konsisten di frontend & backend, sebagian baru aktif penuh di level berikutnya:

- **Otorisasi mengikuti peran aktif** pada sesi server (bukan sekadar daftar peran). Admin = akun
  terpisah (`isAdmin`), di luar pool multi-peran non-admin.
- **Tamu** hanya boleh menelusuri katalog/detail/ulasan; tidak boleh checkout atau membuka dashboard privat.
- **Pembayaran satu toko (single-store checkout):** satu keranjang hanya berisi produk dari satu toko
  _(ditegakkan mulai Level 3)_.
- **PPN dikunci 12%** pada perhitungan checkout _(Level 3+)_.
- Metode pengiriman: **Instan, Hari Berikutnya, Reguler** _(Level 3+)_.
- **Status pesanan baku (tidak diterjemahkan/diubah):**
  `Sedang Dikemas → Menunggu Pengirim → Sedang Dikirim → Pesanan Selesai / Dikembalikan` _(Level 3+)_.

---

## Catatan keamanan (fondasi Level 1)

Diperdalam & diaudit formal di Level 7, tetapi sudah diterapkan sejak Level 1:

- **SQL Injection:** seluruh akses DB lewat Prisma (query berparameter) — tanpa SQL string mentah.
- **XSS:** nama & komentar ulasan **di-escape di server** saat output; frontend mendekode lalu
  merender via React sebagai **teks** (tidak pernah dieksekusi) sehingga aman sekaligus tampil benar.
- **Hashing:** bcrypt 10 rounds; kata sandi plaintext tidak pernah disimpan.
- **Sesi:** cookie `httpOnly` + `sameSite=lax`; **regenerasi ID sesi saat login** (anti session-fixation);
  logout menghancurkan sesi.
- **Otorisasi server-side:** middleware memverifikasi peran aktif di backend; mengubah rute di frontend
  tidak menembus proteksi.
- **Validasi:** Zod menolak input tidak valid sebelum mencapai logika bisnis (pesan error per-field).

---

## Panduan uji Level 1 (end-to-end)

1. **Tamu:** buka beranda → telusuri **Produk** → buka detail salah satu produk (read-only).
2. **Ulasan publik:** di beranda bagian **Ulasan**, kirim ulasan (nama + rating + komentar) tanpa login.
   Coba kirim komentar berisi `<script>alert(1)</script>` — akan tampil sebagai teks biasa, tidak dieksekusi.
3. **Login multi-peran:** klik **Masuk** → gunakan akun `multirole` (tombol isi-otomatis tersedia) →
   muncul **modal pemilihan peran aktif** → pilih salah satu → diarahkan ke dashboard peran tsb.
4. **Pengalih peran:** dari menu profil (kanan atas), ganti **peran aktif**; perhatikan badge peran aktif berubah.
5. **Proteksi peran:** saat peran aktif `Penjual`, buka manual `/(dashboard/pembeli)` → ditolak & diarahkan
   ke ringkasan dashboard dengan notifikasi "Akses ditolak". Endpoint privat juga menolak (401/403) di server.
6. **Logout:** sesi dihapus; mencoba membuka dashboard kembali mengarahkan ke halaman masuk.

**Level 2 (Penjual):**

7. Masuk sebagai `penjual`/`Penjual123!` → **Dashboard Penjual** menampilkan toko "Distro Nusantara"
   dan produknya. Tambah produk (modal), edit harga/stok, lalu hapus — perubahan langsung terlihat.
8. Buka **Produk** (publik) → produk yang tadi ditambah ikut muncul (katalog dari database). Klik
   nama toko / "Kunjungi toko" → halaman **toko publik** `/toko/:id` menampilkan profil & produk toko.
9. **Nama toko unik:** coba ubah nama toko menjadi nama toko lain yang sudah ada → ditolak dengan
   pesan "Nama toko sudah digunakan".
10. **Isolasi pemilik (server-side):** sebagai `penjual`, permintaan mengubah produk milik toko lain
    ditolak **404** (tidak bisa ditembus walau rute/ID diubah dari frontend); endpoint `/api/seller/*`
    menolak **403** bila peran aktif bukan Penjual.

**Level 3 (Pembeli):**

11. Masuk `pembeli`/`Pembeli123!` (saldo & alamat sudah di-seed). Di **Dompet**, lakukan **top-up**
    (preset/nominal) → saldo & riwayat transaksi bertambah.
12. Buka detail produk → **Tambah ke keranjang**. Coba tambah produk dari **toko berbeda** → muncul
    konflik **satu toko** (tawaran kosongkan keranjang). Buka **Keranjang** → ubah jumlah / hapus.
13. **Checkout**: pilih alamat + metode kirim → ringkasan menampilkan **subtotal, ongkir, PPN 12%,
    total**. Konfirmasi → pesanan dibuat status **Sedang Dikemas**; saldo terpotong, stok berkurang.
14. **Saldo kurang:** dengan akun `multirole` (peran Pembeli, saldo lebih kecil), checkout di atas saldo
    → **ditolak** dengan pesan saldo tidak cukup.
15. **Pesanan**: lihat daftar & detail + **timeline status berstempel waktu**. Sebagai penjual pemilik
    toko, lihat pesanan tersebut di **Pesanan masuk**. Pesanan milik pembeli lain → **404**.

**Level 4 (Diskon & Pemrosesan):**

16. **Admin** (`admin`/`Admin123!`) → **Dashboard → Kelola diskon**: buat voucher/promo, lihat daftar
    (kedaluwarsa, kuota). Non-admin yang menembus `/api/admin/*` → **403**.
17. **Checkout** (Pembeli): masukkan/klik kode `HEMAT10` dan/atau `PROMO5` → ringkasan menampilkan baris
    **Diskon** dan **PPN 12%** dihitung dari subtotal setelah diskon. Kode invalid/kedaluwarsa/min-belanja
    kurang → ditolak dengan pesan jelas. Kuota voucher berkurang setiap pemakaian.
18. **Penjual**: buka pesanan masuk berstatus *Sedang Dikemas* → **Proses pesanan** → status jadi
    *Menunggu Pengirim*; timeline terbarui di sisi Pembeli & Penjual. Memproses pesanan toko lain → **404**.
19. **Laporan**: Dashboard Pembeli menampilkan **total pengeluaran**; Dashboard Penjual menampilkan
    **pendapatan** (subtotal − diskon), penjualan kotor, & jumlah pesanan.

**Level 5 (Pengemudi):**

20. Masuk `pengemudi`/`Pengemudi123!` → **Dashboard Pengemudi** → **Cari pekerjaan**. Hanya pesanan
    **Menunggu Pengirim** yang muncul (seed menyediakan satu; atau proses pesanan sebagai penjual dulu).
21. Buka detail → **Ambil pekerjaan** (status → *Sedang Dikirim*) → **Konfirmasi selesai** (→ *Pesanan
    Selesai*). **Penghasilan** (80% ongkir) masuk ke total di dashboard & riwayat.
22. **Anti double-take:** dua pengemudi (mis. `pengemudi` & `multirole` sbagai Pengemudi) mengambil
    pekerjaan sama → yang kedua ditolak. **Pelacakan:** Pembeli & Penjual melihat nama pengemudi + timeline.

**Level 6 (Admin & Tunggakan):**

23. Masuk `admin`/`Admin123!` → **Dashboard → Buka pemantauan**: lihat counts, pesanan per status, & daftar
    pesanan terlambat. Non-admin yang menembus `/api/admin/*` atau `/dashboard/admin/*` → **403 / diarahkan**.
24. **Refund otomatis:** buat pesanan sebagai Pembeli (mis. metode **Instan**, SLA 1 hari), lalu di pemantauan
    klik **Maju 1 hari** hingga melewati SLA → pesanan otomatis jadi **Dikembalikan**, dana kembali ke dompet
    Pembeli (transaksi refund), stok dipulihkan. Klik lagi → **tidak** ada refund ganda (idempoten). **Reset**
    untuk mengembalikan waktu.
25. **Voucher & Promo**: **Admin → Kelola diskon** → buat, **nonaktifkan/aktifkan**, atau **hapus**; kode
    nonaktif tidak muncul di daftar publik/checkout.

**Level 7 (Keamanan):**

26. **XSS:** kirim ulasan berisi `<script>alert(1)</script>` di beranda → tampil sebagai teks biasa,
    tidak ada dialog, tata letak utuh.
27. **SQLi:** login dengan username `' OR '1'='1` → **gagal `401`** (tidak menembus). **Validasi:** kirim
    rating 9 / telepon `abc` / harga negatif → **ditolak `400`** dengan pesan jelas.
28. **RBAC/IDOR (server-side):** dengan alat seperti `curl`/Swagger, akses `/api/seller/*` sebagai Pembeli
    → `403`; akses pesanan/produk milik orang lain → `404`; `/api/admin/*` sebagai non-admin → `403`.
    **Sesi:** setelah **logout**, `GET /api/auth/me` → `401`. Detail & matriks uji: [`docs/SECURITY.md`](docs/SECURITY.md).

---

## Struktur repositori

```
seapedia/
├─ backend/          API Express + Prisma + SQLite
│  ├─ prisma/        schema.prisma, seed.js, migrations/
│  └─ src/           config, constants, middlewares, validators, modules (auth/users/roles/products/
│  │                 stores/seller/buyer/driver/discounts/admin/reviews), docs (Swagger)
├─ frontend/         Aplikasi React + Vite + Tailwind
│  └─ src/
│     ├─ components/ ui/, layout/ (Navbar+keranjang), reviews/, seller/, buyer/, orders/, admin/, guard & modal
│     ├─ context/    AuthContext (sesi & peran aktif), CartContext (badge keranjang)
│     ├─ lib/        api (fetch+cookie), format (Rupiah), orders (status), roles, cn
│     └─ pages/      Home, Produk, Detail, Toko, Masuk, Daftar, Keranjang, Checkout, Dashboard + dashboards/
│                    (buyer: dompet/alamat/pesanan, seller: pesanan, driver: cari/pekerjaan/riwayat,
│                     admin: diskon/monitoring)
└─ docs/             Spesifikasi & dokumen desain
```

---

## Lisensi

Proyek edukasi untuk COMPFEST 18 SEA — bukan platform komersial.

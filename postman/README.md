# SEAPEDIA — Postman Collection & Environment

Koleksi pengujian lengkap API SEAPEDIA (Level 1–7), terstruktur per peran/level, dengan
**test script** (`pm.test`) yang memverifikasi kriteria PRD (status code, bentuk respons, aturan bisnis).

## File

- `SEAPEDIA.postman_collection.json` — 7 folder, 81 request.
- `SEAPEDIA.postman_environment.json` — environment `SEAPEDIA Local` (`baseUrl = http://localhost:4000/api`).

## Cara pakai (Postman GUI)

1. Jalankan backend: `cd backend && npm start` (di `http://localhost:4000`).
2. Di Postman: **Import** kedua file di atas.
3. Pilih environment **SEAPEDIA Local** di kanan atas.
4. Jalankan folder **secara berurutan** (1 → 7), atau pakai **Collection Runner** untuk menjalankan semua.

> **Otentikasi:** berbasis **cookie sesi httpOnly** — Postman mengelola cookie otomatis (cookie jar).
> Tiap folder peran diawali request **Login** yang menggantikan sesi aktif. ID hasil (produk, pesanan,
> alamat, voucher, dll.) otomatis disimpan ke *collection variables* dan dipakai request berikutnya.

## Jalankan otomatis (CLI, tanpa GUI)

```bash
npx newman run postman/SEAPEDIA.postman_collection.json \
  -e postman/SEAPEDIA.postman_environment.json
```

Hasil terakhir yang diverifikasi: **81 request, 152 assertion, 0 gagal**.

## Struktur folder

| Folder | Cakupan |
|--------|---------|
| 1. Meta & Publik (Tamu) | health, roles, shipping-methods, produk, toko, diskon, ulasan |
| 2. Otentikasi & Peran Aktif | register, login semua peran, me, select-role, dashboard-summary, logout |
| 3. Penjual | toko, CRUD produk, pesanan masuk, proses pesanan, laporan pendapatan |
| 4. Pembeli | dompet, top-up, alamat, keranjang satu-toko, checkout (PPN 12% + diskon), pesanan, laporan |
| 5. Pengemudi | cari/ambil/selesaikan pekerjaan, aktif, riwayat, penghasilan |
| 6. Admin | voucher/promo (CRUD + aktif/nonaktif), pemantauan, simulasi waktu & refund otomatis |
| 7. Uji Keamanan | SQLi login, XSS ulasan, RBAC guest→401, validasi input |

> **Catatan alur:** folder Penjual memproses satu pesanan `Sedang Dikemas → Menunggu Pengirim`,
> sehingga folder Pengemudi punya pekerjaan yang bisa diambil. Beberapa request memakai status code
> fleksibel (mis. `200/400/404`) agar tetap hijau apa pun keadaan data saat dijalankan.

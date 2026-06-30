# Spesifikasi Tugas — SEAPEDIA

> **Sumber:** *Translated copy of Copy of Tugas Software Engineering Academy COMPFEST 18.pdf* (28 halaman).
> Dokumen ini adalah render **Markdown** dari spesifikasi resmi, untuk referensi tim pengembang. Isi mengikuti dokumen asli; bila ada keraguan, dokumen PDF tetap menjadi acuan utama.

SEAPEDIA adalah platform e-commerce yang menghubungkan **penjual, pembeli, dan pengemudi pengiriman** dalam satu pengalaman pasar. Tugasnya: membangun aplikasi **fullstack** secara bertahap. Klien boleh web atau mobile, tetapi **backend wajib berbasis API** dan mampu mendukung semua alur bisnis. Setiap level memperkenalkan lapisan sistem baru, dan **level yang lebih tinggi mengasumsikan level sebelumnya sudah diimplementasikan dengan benar**.

## Gambaran Umum Level

| Level | Judul | Poin |
|-------|-------|------|
| 1 | Selamat Datang di SEAPEDIA! Pasar Publik, Otentikasi, dan Ulasan | 20 |
| 2 | Membangun Pengalaman Penjual | 15 |
| 3 | Dompet Pembeli, Keranjang Belanja, dan Proses Pembayaran | 20 |
| 4 | Diskon dan Pemrosesan Pesanan Penjual | 15 |
| 5 | Alur Kerja Pengiriman dan Pengemudi | 10 |
| 6 | Pemantauan Administratif dan Penanganan Tunggakan | 10 |
| 7 | Penguatan dan Penyelesaian Keamanan | 10 |

Tantangan utama bernilai **100 poin**. Tersedia **bonus 25 poin** (UI 10 + Implementasi 15).

## Aturan Penilaian Level

- Peserta boleh berhenti di level mana pun. Pengajuan yang mengklaim **Level N** dinilai berdasarkan persyaratan **Level 1 hingga N saja**.
- Fitur level lebih tinggi tidak diperlukan untuk menyelesaikan level lebih rendah. Placeholder, data awal, atau pengaturan terdokumentasi diperbolehkan sampai level relevan tercapai.
- Poin bonus hanya berlaku bila minimal **Level 1** selesai. Bonus dinilai terpisah dan tidak bisa menutupi kekurangan persyaratan inti.

## Aturan Bisnis Inti

Aturan ini berlaku lintas level dan **harus konsisten di frontend maupun backend**.

- SEAPEDIA punya **empat peran akun**: Admin, Penjual, Pembeli, Pengemudi.
- Untuk akun **non-admin**, satu username dapat memiliki **lebih dari satu peran** sekaligus.
- Jika punya beberapa peran non-admin, pengguna **harus memilih peran aktif** untuk sesi saat ini setelah masuk.
- **Otorisasi mengikuti peran aktif**, bukan sekadar daftar lengkap peran yang dimiliki.
- **Tamu** (tanpa akun) boleh menelusuri katalog, detail produk, dan ulasan aplikasi publik, **tetapi tidak boleh** checkout atau mengakses dashboard pribadi.
- Tamu maupun pengguna login boleh **mengirim ulasan publik** tentang pengalaman memakai aplikasi **tanpa** perlu transaksi.
- **Penjual harus punya nama toko yang unik.**
- Pembeli harus punya **keranjang belanja, saldo dompet, alamat pengiriman, dan alur pembayaran**.
- Proses pembayaran harus menghitung **subtotal, diskon, biaya pengiriman, PPN 12%, dan total akhir**.
- Sistem diskon harus mendukung **Voucher dan Promosi**.
- Metode pengiriman: **Instan, Hari Berikutnya, Reguler**.
- Setiap pesanan harus menyimpan **riwayat status beserta stempel waktu**.
- **Penjual harus memproses pesanan sebelum Pengemudi** dapat mengambil tugas pengiriman.
- Pengemudi harus dapat **mencari, menerima, dan mengkonfirmasi** pekerjaan selesai.
- Sistem harus mendukung **pengembalian dana / pengembalian barang otomatis** untuk pesanan terlambat berdasarkan metode pengiriman.
- Sistem harus menyediakan cara **mensimulasikan "hari berikutnya"** (penjadwal, cron, worker, perintah, atau pemicu Admin manual).
- Konten publik buatan pengguna (ulasan, komentar) **harus ditangani aman** agar input berbahaya tidak dieksekusi.

## Siklus Hidup Pesanan Utama

Status utama berikut **tidak boleh hilang** dari alur yang dilihat pengguna (status internal tambahan diperbolehkan):

1. **Sedang Dikemas**
2. **Menunggu Pengirim**
3. **Sedang Dikirim**
4. **Pesanan Selesai**
5. **Dikembalikan**

## Aturan Perilaku Keranjang

- **Pembayaran satu toko (single-store checkout):** satu keranjang hanya boleh berisi produk dari **satu toko**.
- Jika pembeli mencoba menambah produk dari toko lain, sistem harus **mencegahnya** atau **meminta pembeli membersihkan keranjang** terlebih dahulu.
- Aturan ini harus tampak di UI, ditegakkan konsisten di backend, dan didokumentasikan di README.

---

## Level 1 — Pasar Publik, Otentikasi, dan Ulasan (20 poin)

### Antarmuka Pasar Publik (4 poin)
**Persyaratan:** halaman beranda/landing; halaman daftar produk untuk tamu; halaman detail produk read-only; halaman login & pendaftaran; boleh pakai data produk dummy bila backend produk belum ada.
**Aturan bisnis:** tamu hanya melihat produk & detail; tamu tidak melihat aksi dashboard pribadi; UI harus jelas mengomunikasikan SEAPEDIA adalah **marketplace** (bukan toko tunggal).

### Otentikasi Dasar & Kesadaran Peran (8 poin)
**Persyaratan:** registrasi; login & logout; **hashing kata sandi**; token/JWT/sesi; model data untuk 4 peran; satu username non-admin boleh punya banyak peran; kembalikan daftar peran pengguna login; cara **memilih peran aktif** setelah login/selama sesi; tampilkan halaman/modal pemilihan peran bila **>1 peran non-admin**; lindungi rute & endpoint privat berdasarkan **peran aktif**; endpoint profil pengguna login; halaman ringkasan dashboard yang menampilkan peran dimiliki & peran aktif; **placeholder** saldo/ringkasan finansial lintas-peran.
**Info peran:** Pembeli (dompet, alamat, keranjang, checkout, riwayat — level berikut); Penjual (toko, produk, proses pesanan, pendapatan — level berikut); Pengemudi (cari/terima/selesaikan job, penghasilan — level berikut); Admin (memantau pasar, kelola diskon, picu aksi operasional, halaman khusus admin; boleh via seed/petunjuk).
**Aturan bisnis:** pengguna multi-peran **tidak boleh** masuk dashboard sebelum memilih peran aktif; otorisasi berdasarkan peran aktif; peran aktif **terlihat jelas** di UI; perilaku admin boleh ditangani terpisah tetapi **terdokumentasi**.

### Ulasan Aplikasi Publik (4 poin)
**Persyaratan:** bagian ulasan/testimoni publik di landing/halaman publik; formulir ulasan dengan **nama pengulas, peringkat 1–5, dan teks komentar**; tampilkan daftar ulasan (list/testimoni/carousel); bisa dipakai **tanpa checkout/transaksi**; boleh disimpan di state frontend, local storage, atau backend asalkan perilakunya jelas & terbukti.
**Aturan bisnis:** ulasan adalah tentang **pengalaman memakai aplikasi**, bukan produk/pesanan; tamu boleh mengirim (kecuali implementasi secara eksplisit mewajibkan login dengan alasan jelas); komentar **dirender sebagai teks biasa** dan tidak merusak tata letak. **Pencegahan XSS formal dinilai di Level 7.**

### Fondasi UI yang Dapat Digunakan Kembali (4 poin)
**Persyaratan:** komponen reusable (Tombol, Input, Kartu, Navbar/Top Bar, Footer/Navigasi Bawah); struktur routing untuk halaman publik & dashboard privat; kerangka/placeholder dashboard untuk Admin, Penjual, Pembeli, Pengemudi; navigasi responsif desktop & mobile; perbedaan jelas navigasi tamu vs login.

**Hasil yang diharapkan:** UI publik mudah dinavigasi; alur login/registrasi/logout/pemilihan peran berfungsi; pintu masuk dashboard peka peran; formulir & tampilan ulasan publik; komponen reusable & routing rapi.

---

## Level 2 — Membangun Pengalaman Penjual (15 poin)

### Manajemen Toko Penjual (5 poin)
Model/resource toko; formulir buat/perbarui toko; kolom **nama toko**; validasi & pesan error bila nama toko sudah dipakai; endpoint ringkasan toko publik.
**Aturan:** nama toko **unik**; penjual hanya mengelola tokonya sendiri; keunikan ditegakkan via batasan DB dan/atau validasi backend.

### Manajemen Produk untuk Penjual (6 poin)
Data produk (nama, deskripsi, harga, stok, pemilik toko); endpoint + UI create/update/delete produk; dashboard penjual menampilkan produk miliknya.
**Aturan:** penjual hanya membuat produk di tokonya; hanya boleh update/hapus produk miliknya; stok disimpan (dipakai saat checkout level berikut).

### Menghubungkan Produk ke Katalog Publik (4 poin)
Endpoint publik daftar produk & detail produk; tampilkan info toko; halaman detail toko atau blok info toko.
**Aturan:** tamu boleh melihat katalog & detail tanpa login; tamu tidak boleh create/update/delete/checkout.

---

## Level 3 — Dompet Pembeli, Keranjang Belanja, dan Proses Pembayaran (20 poin)

### Dompet Pembeli & Manajemen Alamat (5 poin)
Dompet/sumber saldo; alur top-up contoh; simpan & tampilkan riwayat transaksi dompet; manajemen alamat pengiriman; tampilkan saldo & riwayat top-up di dashboard Pembeli.
**Aturan:** hanya peran **Pembeli aktif** yang mengakses fitur dompet & alamat; dompet harus dapat dipakai saat checkout.

### Manajemen Keranjang Belanja (5 poin)
Tambah/ubah jumlah/hapus produk; endpoint & UI ringkasan keranjang; terapkan **pembayaran satu toko**.
**Aturan:** keranjang menolak produk dari toko lain atau menangani konflik dengan jelas; perilaku satu-toko tampak di UI & didokumentasikan di README.

### Checkout & Pesanan Dasar (10 poin)
Halaman checkout / endpoint pesanan; metode pengiriman **Instan, Hari Berikutnya, Reguler**; hitung subtotal, biaya pengiriman, **PPN 12%**, total akhir; ringkasan pembayaran sebelum konfirmasi; buat pesanan satu-toko; **kurangi stok aman** (tidak negatif); riwayat & detail pesanan untuk Pembeli; daftar pesanan masuk untuk Penjual; simpan **riwayat status + stempel waktu**.
**Aturan:** tidak bisa checkout bila saldo dompet tidak cukup; biaya pengiriman berbeda per metode; PPN ditampilkan 12% (jika dasar pajak berbeda, jelaskan di README); status awal setelah checkout = **Sedang Dikemas**; pengurangan stok tidak boleh membuat stok negatif.

---

## Level 4 — Diskon dan Pemrosesan Pesanan Penjual (15 poin)

### Voucher & Diskon Promosi (6 poin)
Resource Voucher & Promosi (boleh via seed/dokumentasi/alur admin minimal — UI admin lengkap baru di Level 6); endpoint admin untuk membuat; endpoint untuk menampilkan & melihat detail; **Voucher** punya tanggal kedaluwarsa & sisa penggunaan; **Promosi** punya tanggal kedaluwarsa; checkout menerima & memvalidasi kode diskon; efek diskon tampak di ringkasan; subtotal, diskon, ongkir, **PPN 12%**, total tetap terlihat.
**Aturan:** voucher/promo kedaluwarsa atau habis tidak dapat dipakai; aturan kombinasi voucher+promo harus jelas & konsisten; Voucher vs Promo dibedakan jelas; **posisi perhitungan diskon relatif terhadap PPN 12% harus konsisten & terdokumentasi**.

### Penjual Memproses Pesanan (4 poin)
Aksi penjual memproses pesanan masuk; pindahkan status **Sedang Dikemas → Menunggu Pengirim**; simpan perubahan di riwayat status + stempel waktu; tampilkan timeline/pelacak status di halaman Pembeli & Penjual.
**Aturan:** hanya penjual pemilik pesanan yang boleh memproses; pesanan tidak tersedia bagi Pengemudi sebelum diproses; status utama tetap terlihat di UI.

### Laporan Pembeli & Penjual (5 poin)
Laporan pengeluaran pembeli; laporan pendapatan penjual; tampilkan riwayat pesanan, detail, & riwayat status berstempel waktu; tampilkan pesanan masuk/diproses & ringkasan pendapatan ke penjual; diskon, ongkir, PPN 12%, total terlihat di detail transaksi.

---

## Level 5 — Alur Kerja Pengiriman dan Pengemudi (10 poin)

### Pekerjaan Pengiriman untuk Pengemudi (4 poin)
Resource pengiriman/pekerjaan; endpoint & UI Pengemudi untuk menemukan pekerjaan tersedia; endpoint & UI detail pekerjaan; hanya tampilkan pekerjaan siap diambil.
**Aturan:** pengemudi hanya boleh mengambil pekerjaan berstatus **Menunggu Pengirim**; tidak boleh melihat/menerima pesanan yang masih **Sedang Dikemas**; tugas pengiriman terkait pesanan tertentu.

### Pengambilan Tugas & Penyelesaian Pengiriman (4 poin)
Aksi ambil pekerjaan; ubah status menjadi **Sedang Dikirim** saat diterima; aksi konfirmasi penyelesaian; ubah status menjadi **Pesanan Selesai** saat selesai; simpan setiap perubahan + stempel waktu; Pembeli & Penjual dapat melacak.
**Aturan:** satu pesanan hanya satu Pengemudi aktif; pengemudi tidak boleh mengambil pekerjaan yang sudah diambil; status melalui siklus hidup valid; pelacakan jelas.

### Pendapatan Pengemudi & Riwayat Pekerjaan (2 poin)
Dashboard pengemudi (pekerjaan aktif, riwayat, penghasilan); tetapkan rumus penghasilan dari biaya pengiriman/aturan lain yang **didokumentasikan**; tampilkan hasil pendapatan untuk pekerjaan selesai.

---

## Level 6 — Pemantauan Administratif dan Penanganan Tunggakan (10 poin)

### Dashboard Pemantauan Admin (3 poin)
Tampilkan data pemantauan untuk: pengguna, toko, produk, pesanan, voucher & promosi, pekerjaan pengiriman, dan **pesanan terlambat**.
**Aturan:** halaman admin hanya untuk peran Admin; data cukup bermakna untuk demonstrasi.

### UI Manajemen Voucher & Promo Lengkap (2 poin)
UI admin untuk membuat voucher & promosi; UI admin untuk melihat daftar & detail voucher/promo; tampilkan tanggal kedaluwarsa & info penggunaan.

### Pengembalian/Penggantian Otomatis Jika Terlambat (5 poin)
Tetapkan **SLA pengiriman** untuk Instan, Hari Berikutnya, Reguler; terapkan pengembalian dana/barang otomatis untuk pesanan terlambat; pindahkan pesanan jatuh tempo ke status akhir jelas, minimal **Dikembalikan**; terapkan perubahan finansial & stok terkait; simpan perubahan status + stempel waktu; tampilkan hasil di UI; sediakan cara **mensimulasikan hari berikutnya / memajukan waktu**.
**Aturan:** penanganan keterlambatan mempertimbangkan metode pengiriman & dapat diverifikasi via UI/API/riwayat status; refund hanya untuk pesanan yang sudah diproses & dibayar; jumlah refund kembali ke dompet Pembeli & tercatat di riwayat transaksi; pesanan dikembalikan/dibatalkan **tidak dihitung sebagai pendapatan Penjual** (buat transaksi pembatalan / sesuaikan laporan); stok dipulihkan sesuai jumlah dikembalikan (kecuali aturan berbeda didokumentasikan); cegah **refund ganda, pembatalan pendapatan ganda, pemulihan stok ganda**; jangan ubah pesanan diam-diam tanpa jejak; hasil akhir tercermin jelas di status pesanan.

---

## Level 7 — Penguatan dan Penyelesaian Keamanan (10 poin)

### Input, Pertanyaan, & Komentar Publik yang Aman (4 poin)
Cegah **SQL Injection** (query berparameter / API ORM aman); cegah **XSS** (escaping/sanitasi konten buatan pengguna sebelum ditampilkan, termasuk komentar ulasan); validasi field wajib (email, telepon, peringkat, kuantitas, harga, stok, diskon); tolak input tidak valid/berbahaya dengan pesan jelas; pastikan komentar publik tidak menjalankan skrip/merusak tata letak.
**Kasus uji disarankan:** sisipkan tag skrip ke komentar ulasan & pastikan aman/ditolak; sisipkan payload mirip SQL ke form login/pencarian/ulasan/pembayaran & pastikan tidak memengaruhi struktur/perilaku DB.

### Memperkuat Sesi & Kontrol Akses Berbasis Peran (3 poin)
Logout membatalkan/menghapus sesi/token; endpoint terlindungi tidak bisa diakses dengan mengubah rute frontend; **peran aktif diverifikasi di sisi server** untuk semua peran; cegah akses/modifikasi sumber daya milik pengguna lain; gunakan kedaluwarsa token/sesi yang wajar & terdokumentasi.
**Aturan:** backend tidak boleh percaya info peran hanya karena muncul di UI; pengguna multi-peran hanya boleh aksi yang diizinkan **peran aktif**; endpoint/halaman admin tidak boleh diakses non-admin.

### Dokumentasi Akhir & Data Demo (3 poin)
Dokumentasi API (Swagger/OpenAPI/Postman); data awal/akun demo untuk semua peran; dokumentasikan: perilaku pembayaran satu toko, aturan kombinasi diskon & perhitungan **PPN 12%**, aturan penghasilan pengemudi, SLA terlambat & cara simulasi waktu, langkah keamanan (SQLi, XSS, validasi, sesi, RBAC); panduan pengujian alur demo end-to-end.

---

## Daftar Periksa Demo Akhir (ringkas)

- **Tamu/Ulasan/Auth:** tamu menelusuri katalog & detail; tamu/pengguna kirim ulasan aplikasi (rating + komentar) tanpa checkout; ulasan tampil aman; daftar & login; pengguna multi-peran memilih peran aktif; dashboard dilindungi per peran aktif.
- **Penjual:** buat toko nama unik; CRUD produk; produk tampil di katalog; proses pesanan **Sedang Dikemas → Menunggu Pengirim**.
- **Pembeli:** top-up virtual; atur alamat & keranjang; checkout dengan metode pengiriman + voucher/promo opsional; ringkasan menampilkan subtotal, diskon, ongkir, **PPN 12%**, total; lihat riwayat & timeline status.
- **Pengemudi:** temukan, ambil, konfirmasi pekerjaan; lihat riwayat & penghasilan.
- **Admin/Tunggakan/Keamanan:** pantau pengguna/toko/produk/pesanan/diskon/pengiriman/pesanan terlambat; kelola voucher & promo; simulasi hari berikutnya; minimal satu skenario refund/return otomatis; demonstrasi penanganan aman SQLi & XSS; RBAC bekerja di backend (bukan hanya UI).

## Komponen Penilaian

1. Kelengkapan kriteria tiap level.
2. Ketepatan aturan bisnis & perilaku berbasis peran.
3. Kode bersih & struktur proyek mudah dipelihara.
4. Desain API backend bersih & pemisahan tanggung jawab jelas.
5. Tata letak responsif & antarmuka mudah digunakan di berbagai layar.
6. Ketepatan keamanan (otentikasi, penanganan input, kontrol akses).
7. README & dokumentasi API jelas.
8. Kualitas alur demo end-to-end.

## Poin Bonus (25 poin)

1. UI yang baik, kreatif, intuitif (10).
2. Implementasi bebas metode; aplikasi dapat diakses & diuji evaluator (15).

## Pengiriman

1. Berfungsi di mesin apa pun (bukan hanya mesin Anda).
2. Hosting repositori publik (GitHub/GitLab).
3. **README** detail (cara setup & jalankan, env vars, cara membuat akun admin).
4. Dokumentasi API (Swagger/OpenAPI/Postman/format jelas lain).
5. Catatan keamanan (SQLi, XSS, validasi input, perilaku sesi, RBAC).
6. **Riwayat commit Git langkah demi langkah** (jangan satu commit besar).
7. Tautan deployment (opsional).
8. Kesalahan penilaian akibat instruksi tidak jelas di luar tanggung jawab panitia.

## Catatan Tambahan

- Bebas memilih framework web/mobile apa pun; tidak ada batasan teknologi.
- Backend harus berbasis API.
- Bersikap kreatif; persyaratan adalah cetak biru, tetapi implementasi harus jelas, konsisten, & terdokumentasi.

## Contoh Referensi & Kontak

Inspirasi UI: Tokopedia, Shopee, Lazada, Amazon (hanya inspirasi; tetap ikuti persyaratan SEAPEDIA).
Kontak: David Mesakh (Dave) — WA 085156248172, ID Line `dream4dave`; Nurul Fikriyati Bena (Bena) — WA 082283541425, ID Line `nurulbena`.

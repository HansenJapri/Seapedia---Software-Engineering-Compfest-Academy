/**
 * Katalog produk DUMMY untuk Level 1.
 * PDF mengizinkan data produk statis bila backend produk belum terintegrasi.
 * Disusun lintas beberapa toko untuk menegaskan bahwa SEAPEDIA adalah marketplace
 * MULTI-PENJUAL (bukan katalog toko tunggal).
 *
 * Di Level 2, sumber data ini akan diganti oleh tabel `products` di database tanpa
 * mengubah kontrak endpoint publik (prinsip Open/Closed).
 */
const dummyProducts = [
  { id: 1, name: 'Kemeja Flanel Lengan Panjang', price: 159000, stock: 42, store: { id: 1, name: 'Distro Nusantara' }, description: 'Kemeja flanel bahan katun premium, nyaman dipakai harian.', imageColor: '#1f6feb' },
  { id: 2, name: 'Sepatu Sneakers Putih', price: 349000, stock: 18, store: { id: 1, name: 'Distro Nusantara' }, description: 'Sneakers kasual warna putih, cocok untuk berbagai gaya.', imageColor: '#0ea5a4' },
  { id: 3, name: 'Tas Ransel Anti Air 25L', price: 275000, stock: 30, store: { id: 2, name: 'Gadget Corner' }, description: 'Ransel tahan air dengan kompartemen laptop 15 inci.', imageColor: '#8957e5' },
  { id: 4, name: 'Earbuds Bluetooth TWS', price: 199000, stock: 64, store: { id: 2, name: 'Gadget Corner' }, description: 'Earbuds nirkabel dengan noise isolation dan case pengisi daya.', imageColor: '#e3b341' },
  { id: 5, name: 'Kopi Arabika Gayo 250g', price: 89000, stock: 120, store: { id: 3, name: 'Dapur Rempah' }, description: 'Biji kopi arabika single origin dari dataran tinggi Gayo.', imageColor: '#db6d28' },
  { id: 6, name: 'Madu Hutan Murni 500ml', price: 125000, stock: 75, store: { id: 3, name: 'Dapur Rempah' }, description: 'Madu hutan asli tanpa campuran, dipanen secara lestari.', imageColor: '#f0883e' },
  { id: 7, name: 'Matras Yoga Anti Slip', price: 145000, stock: 25, store: { id: 4, name: 'Sport Aktif' }, description: 'Matras yoga tebal 6mm, permukaan anti selip.', imageColor: '#2da44e' },
  { id: 8, name: 'Botol Minum Stainless 1L', price: 99000, stock: 88, store: { id: 4, name: 'Sport Aktif' }, description: 'Botol minum stainless steel menjaga suhu hingga 12 jam.', imageColor: '#bf3989' },
];

module.exports = { dummyProducts };

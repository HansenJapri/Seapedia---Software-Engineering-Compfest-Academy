import DashboardShell from './DashboardShell.jsx';
import { Cart } from '../../components/ui/Icons.jsx';

export default function BuyerDashboard() {
  return (
    <DashboardShell
      role="Pembeli"
      tone="brand"
      icon={Cart}
      intro="Pusat belanja Anda: dompet, alamat, keranjang, checkout, dan riwayat pesanan."
      features={[
        { title: 'Dompet & top-up', desc: 'Saldo virtual, simulasi top-up, dan riwayat transaksi.', level: 'Level 3' },
        { title: 'Manajemen alamat', desc: 'Simpan & kelola alamat pengiriman.', level: 'Level 3' },
        { title: 'Keranjang satu toko', desc: 'Satu keranjang hanya berisi produk dari satu toko.', level: 'Level 3' },
        { title: 'Checkout & PPN 12%', desc: 'Subtotal, ongkir per metode, PPN 12%, total akhir.', level: 'Level 3' },
        { title: 'Voucher & promosi', desc: 'Terapkan kode diskon saat checkout.', level: 'Level 4' },
        { title: 'Riwayat & timeline pesanan', desc: 'Lacak status pesanan beserta stempel waktu.', level: 'Level 3–5' },
      ]}
    />
  );
}

import DashboardShell from './DashboardShell.jsx';
import { Store } from '../../components/ui/Icons.jsx';

export default function SellerDashboard() {
  return (
    <DashboardShell
      role="Penjual"
      tone="green"
      icon={Store}
      intro="Kelola toko Anda: identitas toko, katalog produk, pesanan masuk, dan pendapatan."
      features={[
        { title: 'Toko dengan nama unik', desc: 'Buat & perbarui toko; nama wajib unik.', level: 'Level 2' },
        { title: 'CRUD produk', desc: 'Tambah, ubah, hapus produk milik toko Anda.', level: 'Level 2' },
        { title: 'Pesanan masuk', desc: 'Lihat & proses pesanan: Sedang Dikemas → Menunggu Pengirim.', level: 'Level 3–4' },
        { title: 'Laporan pendapatan', desc: 'Ringkasan pendapatan dari pesanan selesai.', level: 'Level 4' },
      ]}
    />
  );
}

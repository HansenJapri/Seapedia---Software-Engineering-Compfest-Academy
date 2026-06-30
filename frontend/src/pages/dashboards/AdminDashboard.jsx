import DashboardShell from './DashboardShell.jsx';
import { Shield } from '../../components/ui/Icons.jsx';

export default function AdminDashboard() {
  return (
    <DashboardShell
      role="Admin"
      tone="rose"
      icon={Shield}
      intro="Akun Admin terpisah dari multi-peran. Pantau pasar, kelola diskon, dan picu aksi operasional."
      features={[
        { title: 'Monitoring pasar', desc: 'Pengguna, toko, produk, pesanan, pengiriman, & pesanan terlambat.', level: 'Level 6' },
        { title: 'Manajemen voucher & promo', desc: 'Buat & kelola voucher/promosi beserta kedaluwarsa.', level: 'Level 4 & 6' },
        { title: 'Penanganan tunggakan', desc: 'Refund/return otomatis pesanan terlambat sesuai SLA.', level: 'Level 6' },
        { title: 'Simulasi waktu', desc: 'Picu "hari berikutnya" untuk menguji keterlambatan.', level: 'Level 6' },
      ]}
    />
  );
}

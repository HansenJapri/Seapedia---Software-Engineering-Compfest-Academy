import DashboardShell from './DashboardShell.jsx';
import { Truck } from '../../components/ui/Icons.jsx';

export default function DriverDashboard() {
  return (
    <DashboardShell
      role="Pengemudi"
      tone="amber"
      icon={Truck}
      intro="Temukan pekerjaan pengiriman, antar pesanan, dan kelola penghasilan Anda."
      features={[
        { title: 'Cari pekerjaan', desc: 'Hanya pesanan berstatus Menunggu Pengirim yang tampil.', level: 'Level 5' },
        { title: 'Ambil & antar', desc: 'Ambil job → Sedang Dikirim, lalu konfirmasi Pesanan Selesai.', level: 'Level 5' },
        { title: 'Riwayat & penghasilan', desc: 'Pekerjaan aktif, riwayat, dan rumus penghasilan.', level: 'Level 5' },
      ]}
    />
  );
}

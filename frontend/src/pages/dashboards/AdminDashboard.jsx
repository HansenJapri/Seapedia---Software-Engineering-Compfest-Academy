import { Link } from 'react-router-dom';
import DashboardShell from './DashboardShell.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { Shield, Sparkles } from '../../components/ui/Icons.jsx';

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
    >
      {/* Aktif di Level 4: manajemen diskon */}
      <Card className="mt-6 flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Sparkles className="h-6 w-6" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900">Voucher & Promosi</h3>
              <Badge tone="green">aktif</Badge>
            </div>
            <p className="text-sm text-slate-500">Buat dan lihat kode diskon yang berlaku di checkout.</p>
          </div>
        </div>
        <Button to="/dashboard/admin/diskon">Kelola diskon</Button>
      </Card>
    </DashboardShell>
  );
}

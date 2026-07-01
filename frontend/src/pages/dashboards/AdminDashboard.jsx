import { Link } from 'react-router-dom';
import DashboardShell from './DashboardShell.jsx';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import { Shield, Sparkles, Box } from '../../components/ui/Icons.jsx';

export default function AdminDashboard() {
  return (
    <DashboardShell
      role="Admin"
      tone="rose"
      icon={Shield}
      intro="Akun Admin terpisah dari multi-peran. Pantau pasar, kelola diskon, dan picu aksi operasional."
      features={[
        { title: 'Penanganan tunggakan', desc: 'Refund/return otomatis pesanan terlambat sesuai SLA.', level: 'Level 6' },
        { title: 'Kontrol akses & keamanan', desc: 'Audit SQLi/XSS, sesi, RBAC, dokumentasi final.', level: 'Level 7' },
      ]}
    >
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {/* Aktif Level 6: pemantauan + simulasi */}
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Box className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900">Pemantauan pasar</h3>
                <Badge tone="green">aktif</Badge>
              </div>
              <p className="text-sm text-slate-500">
                Pengguna, toko, produk, pesanan, pengiriman, pesanan terlambat + simulasi waktu & refund otomatis.
              </p>
            </div>
          </div>
          <Button to="/dashboard/admin/monitoring" className="mt-4">Buka pemantauan</Button>
        </Card>

        {/* Aktif Level 4 & 6: manajemen diskon */}
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Sparkles className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900">Voucher & Promosi</h3>
                <Badge tone="green">aktif</Badge>
              </div>
              <p className="text-sm text-slate-500">Buat, aktif/nonaktif, hapus, & lihat kode diskon beserta pemakaian.</p>
            </div>
          </div>
          <Button to="/dashboard/admin/diskon" className="mt-4">Kelola diskon</Button>
        </Card>
      </div>
    </DashboardShell>
  );
}

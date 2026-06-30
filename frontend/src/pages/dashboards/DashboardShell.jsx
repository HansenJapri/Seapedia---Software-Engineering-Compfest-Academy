import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { Check } from '../../components/ui/Icons.jsx';

/**
 * Kerangka dashboard peran (placeholder Level 1). Menampilkan header peran, deskripsi,
 * dan daftar fitur yang akan datang per level — agar struktur sudah jelas sejak awal.
 */
export default function DashboardShell({ role, tone, icon: Icon, intro, features, children }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="mb-5 text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">
          Dashboard
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">{role}</span>
      </nav>

      <div className="flex items-start gap-4">
        <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-brand-600 text-white">
          <Icon className="h-7 w-7" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dashboard {role}</h1>
            <Badge tone={tone}>peran aktif: {role}</Badge>
          </div>
          <p className="mt-1.5 max-w-2xl text-slate-500">{intro}</p>
        </div>
      </div>

      <Card className="mt-8 p-6">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-slate-900">Rencana fitur</h2>
          <Badge tone="slate">placeholder Level 1</Badge>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Kerangka ini akan diisi bertahap pada level berikutnya sesuai spesifikasi SEAPEDIA.
        </p>
        <ul className="mt-5 space-y-3">
          {features.map((f) => (
            <li key={f.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <p className="font-medium text-slate-800">
                  {f.title} <span className="ml-1 text-xs font-normal text-slate-400">· {f.level}</span>
                </p>
                <p className="text-sm text-slate-500">{f.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      {children}
    </div>
  );
}

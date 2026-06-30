import { cn } from '../../lib/cn.js';

const TONES = {
  error: 'border-rose-200 bg-rose-50 text-rose-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-brand-200 bg-brand-50 text-brand-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
};

/** Kotak pesan ringkas untuk error/sukses/info. Tidak ditampilkan bila tanpa anak/teks. */
export default function Alert({ tone = 'info', title, children, className }) {
  if (!children && !title) return null;
  return (
    <div role="alert" className={cn('rounded-lg border px-4 py-3 text-sm', TONES[tone], className)}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={cn(title && 'mt-0.5')}>{children}</div>}
    </div>
  );
}

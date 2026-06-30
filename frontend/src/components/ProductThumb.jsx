import { cn } from '../lib/cn.js';

/**
 * Placeholder visual produk berbasis warna (`imageColor` dari katalog dummy L1).
 * Menghindari dependensi gambar eksternal; tetap rapi & konsisten.
 */
export default function ProductThumb({ product, className, rounded = 'rounded-t-xl' }) {
  const color = product?.imageColor || '#2563eb';
  const initials = (product?.name || '?')
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <div
      className={cn('relative flex items-center justify-center overflow-hidden', rounded, className)}
      style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
      aria-hidden="true"
    >
      <span className="text-3xl font-black tracking-wide text-white/90 drop-shadow-sm">{initials}</span>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)]" />
    </div>
  );
}

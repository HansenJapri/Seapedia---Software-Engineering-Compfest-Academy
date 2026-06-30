import { cn } from '../../lib/cn.js';

/** Indikator memuat. `fullPage` memusatkan spinner di area konten. */
export default function Spinner({ className, label = 'Memuat…', fullPage = false }) {
  const svg = (
    <svg
      className={cn('h-6 w-6 animate-spin text-brand-600', className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
    </svg>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-500">
        {svg}
        <span className="text-sm">{label}</span>
      </div>
    );
  }
  return svg;
}

import { cn } from '../../lib/cn.js';

/** Kontainer kartu netral-modern. `hover` mengaktifkan efek angkat halus. */
export default function Card({ children, className, hover = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-200 bg-white shadow-sm',
        hover && 'transition-shadow hover:shadow-md',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

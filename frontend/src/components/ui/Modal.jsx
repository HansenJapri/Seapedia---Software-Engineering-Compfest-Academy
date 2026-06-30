import { useEffect } from 'react';
import { cn } from '../../lib/cn.js';

/**
 * Dialog modal beraksesibilitas. `dismissable=false` membuatnya tidak bisa ditutup
 * lewat backdrop / tombol Esc (dipakai pada pemilihan peran wajib).
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  dismissable = true,
  className,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && dismissable) onClose?.();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, dismissable, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={dismissable ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl',
          className,
        )}
      >
        {title && <h2 className="text-lg font-bold text-slate-900">{title}</h2>}
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        <div className={cn(title && 'mt-4')}>{children}</div>
      </div>
    </div>
  );
}

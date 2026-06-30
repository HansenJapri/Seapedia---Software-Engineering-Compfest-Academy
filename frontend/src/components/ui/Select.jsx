import { useId } from 'react';
import { cn } from '../../lib/cn.js';

/** Dropdown native berlabel. `options` = [{ value, label }] atau children <option>. */
export default function Select({ label, error, hint, id, className, children, options, required, ...props }) {
  const autoId = useId();
  const selectId = id || autoId;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-rose-600">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900',
          'transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500/40',
          error ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-brand-500',
          className,
        )}
        {...props}
      >
        {options
          ? options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))
          : children}
      </select>
      {error && <p className="mt-1.5 text-sm text-rose-600">{error}</p>}
      {!error && hint && <p className="mt-1.5 text-sm text-slate-500">{hint}</p>}
    </div>
  );
}

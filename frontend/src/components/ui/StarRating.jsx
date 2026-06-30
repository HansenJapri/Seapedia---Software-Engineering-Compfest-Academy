import { useState } from 'react';
import { cn } from '../../lib/cn.js';

function Star({ filled, className }) {
  return (
    <svg viewBox="0 0 20 20" className={cn('h-5 w-5', className)} aria-hidden="true">
      <path
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.5"
        d="M10 1.5l2.6 5.27 5.82.85-4.21 4.1.99 5.8L10 14.9l-5.2 2.62.99-5.8-4.21-4.1 5.82-.85L10 1.5z"
      />
    </svg>
  );
}

/**
 * Peringkat bintang. Mode tampil (readOnly) atau interaktif (onChange) untuk formulir.
 */
export default function StarRating({ value = 0, onChange, readOnly = false, size = 'md' }) {
  const [hover, setHover] = useState(0);
  const display = hover || value;
  const wrapper = size === 'sm' ? 'gap-0.5' : 'gap-1';

  if (readOnly) {
    return (
      <div className={cn('inline-flex text-amber-400', wrapper)} aria-label={`Peringkat ${value} dari 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} filled={n <= value} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('inline-flex text-amber-400', wrapper)} role="radiogroup" aria-label="Peringkat">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} bintang`}
          className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange?.(n)}
        >
          <Star filled={n <= display} className={n <= display ? '' : 'text-slate-300'} />
        </button>
      ))}
    </div>
  );
}

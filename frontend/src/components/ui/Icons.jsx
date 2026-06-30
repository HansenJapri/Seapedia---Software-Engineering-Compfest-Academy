/** Ikon SVG inline (tanpa dependensi eksternal). Mewarisi `currentColor`. */
const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const Logo = ({ className = 'h-7 w-7' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="28" height="28" rx="8" fill="currentColor" />
    <path d="M10 20c1.6 1.2 3.6 1.8 6 1.8 3.6 0 5.6-1.4 5.6-3.6 0-4.6-10.4-2.2-10.4-7 0-2 1.8-3.4 5-3.4 2 0 3.8.5 5.2 1.4"
      stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

export const Menu = ({ className = 'h-6 w-6' }) => (
  <svg className={className} {...base}><path d="M4 6h16M4 12h16M4 18h16" /></svg>
);
export const Close = ({ className = 'h-6 w-6' }) => (
  <svg className={className} {...base}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const Cart = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><path d="M3 3h2l2.4 12.3a2 2 0 002 1.7h7.7a2 2 0 002-1.6L22 7H6" /><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /></svg>
);
export const Store = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><path d="M4 9V6a2 2 0 012-2h12a2 2 0 012 2v3M4 9l-1 2a3 3 0 005.6 1.5A3 3 0 0012 14a3 3 0 003.4-1.5A3 3 0 0021 11l-1-2M4 9h16M5 13v7h14v-7" /></svg>
);
export const Truck = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z" /><circle cx="7" cy="18" r="1.6" /><circle cx="17.5" cy="18" r="1.6" /></svg>
);
export const Shield = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></svg>
);
export const User = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0114 0" /></svg>
);
export const Logout = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" /></svg>
);
export const ChevronDown = ({ className = 'h-4 w-4' }) => (
  <svg className={className} {...base}><path d="M6 9l6 6 6-6" /></svg>
);
export const Check = ({ className = 'h-4 w-4' }) => (
  <svg className={className} {...base}><path d="M5 12l5 5L20 7" /></svg>
);
export const Box = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8" /></svg>
);
export const Sparkles = ({ className = 'h-5 w-5' }) => (
  <svg className={className} {...base}><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3zM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14z" /></svg>
);

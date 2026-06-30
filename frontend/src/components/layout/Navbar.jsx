import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { ROLE_META } from '../../lib/roles.js';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import { Logo, Menu, Close, User, Logout, ChevronDown, Check, Cart } from '../ui/Icons.jsx';
import { cn } from '../../lib/cn.js';

/** Tombol keranjang dengan badge jumlah — hanya tampil saat peran aktif Pembeli. */
function CartButton({ mobile = false }) {
  const { isBuyer, count } = useCart();
  if (!isBuyer) return null;
  return (
    <Link
      to="/keranjang"
      className={cn(
        'relative inline-flex items-center gap-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        mobile ? 'px-3 py-2.5 text-sm font-medium' : 'h-10 w-10 justify-center',
      )}
      aria-label={`Keranjang (${count} item)`}
    >
      <Cart className="h-5 w-5" />
      {mobile && <span>Keranjang</span>}
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}

const NAV_LINKS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/produk', label: 'Produk' },
  { to: '/#ulasan', label: 'Ulasan' },
];

export default function Navbar() {
  const { isAuthenticated, needsRoleSelection } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Tutup menu mobile setiap kali pindah halaman.
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 text-brand-700">
          <Logo className="h-8 w-8" />
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            SEA<span className="text-brand-600">PEDIA</span>
          </span>
          <span className="ml-1 hidden text-[11px] font-medium text-slate-400 sm:inline">
            Marketplace
          </span>
        </Link>

        {/* Nav tengah (desktop) */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((l) => (
            <NavItem key={l.to} {...l} />
          ))}
        </nav>

        {/* Aksi kanan (desktop) */}
        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated ? (
            <>
              <CartButton />
              {!needsRoleSelection && (
                <Button to="/dashboard" variant="ghost" size="sm">
                  Dashboard
                </Button>
              )}
              <ProfileMenu />
            </>
          ) : (
            <>
              <Button to="/masuk" variant="ghost" size="sm">
                Masuk
              </Button>
              <Button to="/daftar" size="sm">
                Daftar
              </Button>
            </>
          )}
        </div>

        {/* Tombol mobile */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <Close /> : <Menu />}
        </button>
      </div>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
            {NAV_LINKS.map((l) => (
              <NavItem key={l.to} {...l} mobile />
            ))}
            <div className="my-2 border-t border-slate-100" />
            {isAuthenticated ? (
              <MobileAccount />
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Button to="/masuk" variant="outline" fullWidth>
                  Masuk
                </Button>
                <Button to="/daftar" fullWidth>
                  Daftar
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function NavItem({ to, label, end, mobile }) {
  // Tautan ber-hash (mis. /#ulasan) memakai <a> agar lompat ke anchor.
  const isHash = to.includes('#');
  const base = mobile
    ? 'rounded-lg px-3 py-2.5 text-sm font-medium'
    : 'rounded-lg px-3 py-2 text-sm font-medium';

  if (isHash) {
    return (
      <a href={to} className={cn(base, 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')}>
        {label}
      </a>
    );
  }
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          base,
          isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        )
      }
    >
      {label}
    </NavLink>
  );
}

/** Badge peran aktif — selalu terlihat agar pengguna tahu kapasitas yang sedang dipakai. */
function ActiveRoleBadge({ role }) {
  if (!role) return <Badge tone="amber">Belum pilih peran</Badge>;
  return <Badge tone={ROLE_META[role]?.tone || 'brand'}>Peran: {role}</Badge>;
}

/** Menu profil desktop: identitas, peran aktif, pengalih peran (multi-peran), logout. */
function ProfileMenu() {
  const { user, isAdmin, activeRole, ownedRoles, selectRole, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const canSwitch = !isAdmin && ownedRoles.length > 1;

  async function switchTo(role) {
    if (role === activeRole) return;
    await selectRole(role);
    setOpen(false);
    navigate(ROLE_META[role]?.path || '/dashboard');
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1.5 pl-2 pr-2.5 text-sm hover:bg-slate-50"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-brand-700">
          <User className="h-4 w-4" />
        </span>
        <span className="max-w-[10rem] truncate font-medium text-slate-700">{user.username}</span>
        <ChevronDown />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-lg" role="menu">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
            <p className="truncate text-xs text-slate-500">@{user.username}</p>
            <div className="mt-2">
              <ActiveRoleBadge role={isAdmin ? 'Admin' : activeRole} />
            </div>
          </div>

          {canSwitch && (
            <>
              <div className="my-1 border-t border-slate-100" />
              <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Ganti peran aktif
              </p>
              {ownedRoles.map((role) => (
                <button
                  key={role}
                  type="button"
                  role="menuitem"
                  onClick={() => switchTo(role)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  {role}
                  {role === activeRole && <Check className="h-4 w-4 text-brand-600" />}
                </button>
              ))}
            </>
          )}

          <div className="my-1 border-t border-slate-100" />
          <Link
            to="/dashboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Dashboard saya
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
          >
            <Logout className="h-4 w-4" />
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}

/** Blok akun untuk drawer mobile. */
function MobileAccount() {
  const { user, isAdmin, activeRole, ownedRoles, selectRole, logout, needsRoleSelection } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-2 pt-1">
      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
          <p className="truncate text-xs text-slate-500">@{user.username}</p>
        </div>
        <ActiveRoleBadge role={isAdmin ? 'Admin' : activeRole} />
      </div>

      {!isAdmin && ownedRoles.length > 1 && (
        <div className="rounded-lg border border-slate-200 p-2">
          <p className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Ganti peran aktif
          </p>
          <div className="flex flex-wrap gap-2">
            {ownedRoles.map((role) => (
              <button
                key={role}
                type="button"
                onClick={async () => {
                  await selectRole(role);
                  navigate(ROLE_META[role]?.path || '/dashboard');
                }}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-sm',
                  role === activeRole
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600',
                )}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      )}

      <CartButton mobile />
      {!needsRoleSelection && (
        <Button to="/dashboard" variant="outline" fullWidth>
          Dashboard saya
        </Button>
      )}
      <Button variant="danger" fullWidth onClick={logout}>
        Keluar
      </Button>
    </div>
  );
}

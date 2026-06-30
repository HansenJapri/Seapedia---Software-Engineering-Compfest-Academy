import { Link } from 'react-router-dom';
import { Logo } from '../ui/Icons.jsx';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-brand-700">
              <Logo className="h-7 w-7" />
              <span className="text-base font-extrabold text-slate-900">
                SEA<span className="text-brand-600">PEDIA</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-slate-500">
              Marketplace yang menghubungkan penjual, pembeli, dan pengemudi pengiriman dalam satu
              pengalaman pasar. Dibangun untuk COMPFEST 18 Software Engineering Academy.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Jelajahi</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/" className="hover:text-brand-600">
                  Beranda
                </Link>
              </li>
              <li>
                <Link to="/produk" className="hover:text-brand-600">
                  Produk
                </Link>
              </li>
              <li>
                <a href="/#ulasan" className="hover:text-brand-600">
                  Ulasan
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Akun</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/masuk" className="hover:text-brand-600">
                  Masuk
                </Link>
              </li>
              <li>
                <Link to="/daftar" className="hover:text-brand-600">
                  Daftar
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-400">
          © {year} SEAPEDIA. Proyek edukasi — bukan platform komersial.
        </div>
      </div>
    </footer>
  );
}

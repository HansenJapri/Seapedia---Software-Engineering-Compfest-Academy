import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import RoleSelectionModal from '../RoleSelectionModal.jsx';

/** Kerangka halaman: navbar + konten (Outlet) + footer, plus modal pemilihan peran global. */
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {/* Modal wajib pemilihan peran — muncul global setelah login multi-peran. */}
      <RoleSelectionModal />
    </div>
  );
}

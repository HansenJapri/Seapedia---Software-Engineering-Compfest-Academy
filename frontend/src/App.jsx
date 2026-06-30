import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ScrollManager from './components/ScrollManager.jsx';

import HomePage from './pages/HomePage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import StorePage from './pages/StorePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardHome from './pages/DashboardHome.jsx';
import BuyerDashboard from './pages/dashboards/BuyerDashboard.jsx';
import SellerDashboard from './pages/dashboards/SellerDashboard.jsx';
import DriverDashboard from './pages/dashboards/DriverDashboard.jsx';
import AdminDashboard from './pages/dashboards/AdminDashboard.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<Layout />}>
          {/* Publik (tamu) */}
          <Route path="/" element={<HomePage />} />
          <Route path="/produk" element={<ProductsPage />} />
          <Route path="/produk/:id" element={<ProductDetailPage />} />
          <Route path="/toko/:id" element={<StorePage />} />
          <Route path="/masuk" element={<LoginPage />} />
          <Route path="/daftar" element={<RegisterPage />} />

          {/* Privat — dijaga berdasarkan PERAN AKTIF (verifikasi sebenarnya di backend) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pembeli"
            element={
              <ProtectedRoute allow="Pembeli">
                <BuyerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/penjual"
            element={
              <ProtectedRoute allow="Penjual">
                <SellerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pengemudi"
            element={
              <ProtectedRoute allow="Pengemudi">
                <DriverDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute admin>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

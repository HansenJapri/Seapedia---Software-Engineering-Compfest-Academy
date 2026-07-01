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
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import DashboardHome from './pages/DashboardHome.jsx';
import BuyerDashboard from './pages/dashboards/BuyerDashboard.jsx';
import WalletPage from './pages/dashboards/buyer/WalletPage.jsx';
import AddressPage from './pages/dashboards/buyer/AddressPage.jsx';
import OrdersPage from './pages/dashboards/buyer/OrdersPage.jsx';
import OrderDetailPage from './pages/dashboards/buyer/OrderDetailPage.jsx';
import SellerDashboard from './pages/dashboards/SellerDashboard.jsx';
import SellerOrdersPage from './pages/dashboards/seller/SellerOrdersPage.jsx';
import SellerOrderDetailPage from './pages/dashboards/seller/SellerOrderDetailPage.jsx';
import DriverDashboard from './pages/dashboards/DriverDashboard.jsx';
import DriverJobsPage from './pages/dashboards/driver/DriverJobsPage.jsx';
import DriverJobDetailPage from './pages/dashboards/driver/DriverJobDetailPage.jsx';
import DriverHistoryPage from './pages/dashboards/driver/DriverHistoryPage.jsx';
import AdminDashboard from './pages/dashboards/AdminDashboard.jsx';
import AdminDiscountsPage from './pages/dashboards/admin/AdminDiscountsPage.jsx';
import AdminMonitoringPage from './pages/dashboards/admin/AdminMonitoringPage.jsx';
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

          {/* Belanja (peran aktif Pembeli) */}
          <Route
            path="/keranjang"
            element={
              <ProtectedRoute allow="Pembeli">
                <CartPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute allow="Pembeli">
                <CheckoutPage />
              </ProtectedRoute>
            }
          />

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
            path="/dashboard/pembeli/dompet"
            element={
              <ProtectedRoute allow="Pembeli">
                <WalletPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pembeli/alamat"
            element={
              <ProtectedRoute allow="Pembeli">
                <AddressPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pembeli/pesanan"
            element={
              <ProtectedRoute allow="Pembeli">
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pembeli/pesanan/:id"
            element={
              <ProtectedRoute allow="Pembeli">
                <OrderDetailPage />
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
            path="/dashboard/penjual/pesanan"
            element={
              <ProtectedRoute allow="Penjual">
                <SellerOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/penjual/pesanan/:id"
            element={
              <ProtectedRoute allow="Penjual">
                <SellerOrderDetailPage />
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
            path="/dashboard/pengemudi/cari"
            element={
              <ProtectedRoute allow="Pengemudi">
                <DriverJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pengemudi/pekerjaan/:id"
            element={
              <ProtectedRoute allow="Pengemudi">
                <DriverJobDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/pengemudi/riwayat"
            element={
              <ProtectedRoute allow="Pengemudi">
                <DriverHistoryPage />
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
          <Route
            path="/dashboard/admin/diskon"
            element={
              <ProtectedRoute admin>
                <AdminDiscountsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/monitoring"
            element={
              <ProtectedRoute admin>
                <AdminMonitoringPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

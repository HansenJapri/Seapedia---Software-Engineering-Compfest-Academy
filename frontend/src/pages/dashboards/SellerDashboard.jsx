import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import Alert from '../../components/ui/Alert.jsx';
import StoreForm from '../../components/seller/StoreForm.jsx';
import ProductManager from '../../components/seller/ProductManager.jsx';
import { Store } from '../../components/ui/Icons.jsx';
import { formatDate, formatRupiah } from '../../lib/format.js';

/**
 * Dashboard Penjual (Level 2) — fungsional.
 * Alur: jika belum punya toko -> form buat toko. Jika sudah -> info toko (+edit)
 * dan pengelola produk (CRUD). Semua data di-scope ke penjual via sesi server.
 */
export default function SellerDashboard() {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingStore, setEditingStore] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api.get('/seller/products'); // mengembalikan { store, products }
      setStore(res.data.store);
      setProducts(res.data.products || []);
      if (res.data.store) {
        try {
          const rep = await api.get('/seller/report');
          setReport(rep.data);
        } catch {
          /* abaikan; laporan opsional */
        }
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat data toko.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Spinner fullPage label="Memuat toko…" />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="mb-5 text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">
          Dashboard
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Penjual</span>
      </nav>

      <div className="flex items-start gap-4">
        <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-brand-600 text-white">
          <Store className="h-7 w-7" />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Dashboard Penjual</h1>
            <Badge tone="green">peran aktif: Penjual</Badge>
          </div>
          <p className="mt-1.5 text-slate-500">Kelola toko dan katalog produk Anda.</p>
        </div>
      </div>

      {error && (
        <Alert tone="error" className="mt-6">
          {error}
        </Alert>
      )}

      {/* Belum punya toko */}
      {!store ? (
        <Card className="mt-8 p-6">
          <h2 className="text-lg font-bold text-slate-900">Buat toko Anda</h2>
          <p className="mt-1 text-sm text-slate-500">
            Anda belum memiliki toko. Buat toko terlebih dahulu untuk mulai menambahkan produk.
          </p>
          <div className="mt-5 max-w-lg">
            <StoreForm onSaved={() => load()} />
          </div>
        </Card>
      ) : (
        <>
          {/* Info toko */}
          <Card className="mt-8 p-6">
            {!editingStore ? (
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{store.name}</h2>
                    <Badge tone="brand">toko saya</Badge>
                  </div>
                  <p className="mt-1 max-w-2xl text-sm text-slate-600">
                    {store.description || <span className="text-slate-400">Belum ada deskripsi.</span>}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Dibuat {formatDate(store.createdAt)} · {products.length} produk
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" to="/dashboard/penjual/pesanan">
                    Pesanan masuk
                  </Button>
                  <Button variant="outline" size="sm" to={`/toko/${store.id}`}>
                    Lihat publik
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setEditingStore(true)}>
                    Edit toko
                  </Button>
                </div>
              </div>
            ) : (
              <div className="max-w-lg">
                <h2 className="mb-4 text-lg font-bold text-slate-900">Edit toko</h2>
                <StoreForm
                  store={store}
                  onSaved={() => {
                    setEditingStore(false);
                    load();
                  }}
                  onCancel={() => setEditingStore(false)}
                />
              </div>
            )}
          </Card>

          {/* Laporan pendapatan */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-sm text-slate-500">Pendapatan</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                {formatRupiah(report?.totalRevenue ?? 0)}
              </p>
              <p className="mt-1 text-xs text-slate-400">subtotal − diskon, di luar ongkir & PPN</p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-slate-500">Pesanan</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{report?.orderCount ?? 0}</p>
              <p className="mt-1 text-xs text-slate-400">tidak termasuk yang dikembalikan</p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-slate-500">Penjualan kotor</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{formatRupiah(report?.grossSales ?? 0)}</p>
              <p className="mt-1 text-xs text-slate-400">diskon {formatRupiah(report?.totalDiscount ?? 0)}</p>
            </Card>
          </div>

          {/* Pengelola produk */}
          <ProductManager products={products} onChanged={load} />
        </>
      )}
    </div>
  );
}

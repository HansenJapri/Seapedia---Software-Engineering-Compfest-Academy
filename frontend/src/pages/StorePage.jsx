import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { Store } from '../components/ui/Icons.jsx';

/** Halaman detail toko publik (read-only): info toko + daftar produknya. */
export default function StorePage() {
  const { id } = useParams();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setNotFound(false);
    api
      .get(`/stores/${id}`)
      .then((res) => active && setStore(res.data))
      .catch((e) => {
        if (!active) return;
        if (e instanceof ApiError && e.status === 404) setNotFound(true);
        else setError(e.message);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Spinner fullPage label="Memuat toko…" />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Toko tidak ditemukan</h1>
        <Button to="/produk" className="mt-6">
          Kembali ke katalog
        </Button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Alert tone="error">{error}</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <nav className="mb-5 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-600">
          Beranda
        </Link>
        <span className="mx-1.5">/</span>
        <Link to="/produk" className="hover:text-brand-600">
          Produk
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">{store.name}</span>
      </nav>

      {/* Header toko */}
      <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-brand-50 to-white p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Store className="h-7 w-7" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{store.name}</h1>
              <Badge tone="brand">Toko di SEAPEDIA</Badge>
            </div>
            {store.description && <p className="mt-1 max-w-2xl text-slate-600">{store.description}</p>}
          </div>
        </div>
      </div>

      {/* Produk toko */}
      <div className="mt-8 flex items-end justify-between">
        <h2 className="text-xl font-bold text-slate-900">Produk toko</h2>
        <Badge tone="slate">{store.products.length} produk</Badge>
      </div>

      {store.products.length === 0 ? (
        <Alert tone="info" className="mt-6">
          Toko ini belum memiliki produk.
        </Alert>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {store.products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

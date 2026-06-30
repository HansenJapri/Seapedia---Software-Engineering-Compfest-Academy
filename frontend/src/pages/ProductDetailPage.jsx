import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import ProductThumb from '../components/ProductThumb.jsx';
import { Store } from '../components/ui/Icons.jsx';
import { formatRupiah } from '../lib/format.js';

/** Detail produk read-only. Tamu boleh melihat; aksi beli baru di level berikutnya. */
export default function ProductDetailPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setNotFound(false);
    api
      .get(`/products/${id}`)
      .then((res) => active && setProduct(res.data))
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

  if (loading) return <Spinner fullPage label="Memuat produk…" />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Produk tidak ditemukan</h1>
        <p className="mt-2 text-slate-500">Produk yang Anda cari mungkin sudah tidak tersedia.</p>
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

  const out = product.stock <= 0;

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
        <span className="text-slate-700">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <ProductThumb product={product} className="aspect-square w-full rounded-2xl" rounded="rounded-2xl" />

        <div className="flex flex-col">
          <Link
            to={product.store ? `/toko/${product.store.id}` : '/produk'}
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700 hover:bg-brand-100"
          >
            <Store className="h-4 w-4" />
            {product.store?.name}
          </Link>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">{product.name}</h1>
          <p className="mt-3 text-3xl font-bold text-brand-700">{formatRupiah(product.price)}</p>

          <div className="mt-3">
            {out ? (
              <Badge tone="rose">Stok habis</Badge>
            ) : (
              <Badge tone="green">Stok tersedia: {product.stock}</Badge>
            )}
          </div>

          <div className="mt-6">
            <h2 className="text-sm font-semibold text-slate-900">Deskripsi</h2>
            <p className="mt-2 leading-relaxed text-slate-600">{product.description}</p>
          </div>

          {/* Aksi beli dicadangkan untuk Level 3 (keranjang & checkout). */}
          <div className="mt-8">
            {isAuthenticated ? (
              <Alert tone="info">
                Keranjang & checkout akan tersedia pada tahap berikutnya. Untuk sekarang, katalog
                bersifat telusuri saja.
              </Alert>
            ) : (
              <Card className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600">Masuk untuk fitur belanja penuh.</p>
                <div className="flex gap-2">
                  <Button to="/masuk" variant="outline" size="sm">
                    Masuk
                  </Button>
                  <Button to="/daftar" size="sm">
                    Daftar
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Info toko */}
          <Card className="mt-6 p-5">
            <h2 className="text-sm font-semibold text-slate-900">Tentang toko</h2>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Store className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{product.store?.name}</p>
                  <p className="text-sm text-slate-500">Penjual di marketplace SEAPEDIA</p>
                </div>
              </div>
              {product.store && (
                <Button to={`/toko/${product.store.id}`} variant="outline" size="sm">
                  Kunjungi toko
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Badge from '../components/ui/Badge.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ReviewForm from '../components/reviews/ReviewForm.jsx';
import ReviewList from '../components/reviews/ReviewList.jsx';
import { Store, Cart, Truck, Shield, Sparkles, Box } from '../components/ui/Icons.jsx';

const ROLE_PILLARS = [
  { icon: Store, title: 'Penjual', desc: 'Buka toko, kelola produk & stok, dan proses pesanan masuk.', tone: 'green' },
  { icon: Cart, title: 'Pembeli', desc: 'Telusuri banyak toko, isi dompet, dan checkout dalam satu alur.', tone: 'brand' },
  { icon: Truck, title: 'Pengemudi', desc: 'Ambil pekerjaan pengiriman dan kumpulkan penghasilan.', tone: 'amber' },
];

const STEPS = [
  { n: 1, title: 'Jelajahi pasar', desc: 'Lihat produk dari berbagai toko tanpa perlu mendaftar.' },
  { n: 2, title: 'Masuk & pilih peran', desc: 'Satu akun bisa punya banyak peran; pilih peran aktif Anda.' },
  { n: 3, title: 'Transaksi & kirim', desc: 'Pembeli checkout, penjual memproses, pengemudi mengantar.' },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/products')
      .then((res) => active && setProducts(res.data || []))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoadingProducts(false));
    return () => {
      active = false;
    };
  }, []);

  const loadReviews = useCallback(() => {
    setLoadingReviews(true);
    api
      .get('/reviews')
      .then((res) => setReviews(res.data || []))
      .catch(() => {})
      .finally(() => setLoadingReviews(false));
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-700 via-brand-700 to-brand-800 text-white">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(40rem_30rem_at_80%_-10%,white,transparent)]" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <Badge tone="brand" className="bg-white/15 text-white ring-white/25">
            <Sparkles className="h-3.5 w-3.5" /> Marketplace multi-penjual
          </Badge>
          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Satu pasar untuk penjual, pembeli, dan pengemudi.
          </h1>
          <p className="mt-4 max-w-xl text-base text-brand-100 sm:text-lg">
            SEAPEDIA mempertemukan banyak toko dalam satu pengalaman belanja. Telusuri katalog dari
            beragam penjual, lalu masuk untuk mulai bertransaksi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/produk" size="lg" variant="secondary">
              Telusuri produk
            </Button>
            {!isAuthenticated && (
              <Button
                to="/daftar"
                size="lg"
                className="border border-white/40 bg-transparent text-white hover:bg-white/10"
              >
                Buat akun
              </Button>
            )}
          </div>
          <p className="mt-6 flex items-center gap-2 text-sm text-brand-100">
            <Shield className="h-4 w-4" /> Tamu bebas menelusuri katalog & ulasan tanpa login.
          </p>
        </div>
      </section>

      {/* Pilar peran */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Tiga peran, satu platform</h2>
          <p className="mx-auto mt-2 max-w-2xl text-slate-500">
            SEAPEDIA bukan toko tunggal. Setiap pengguna bisa berperan sebagai penjual, pembeli,
            atau pengemudi — bahkan sekaligus.
          </p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {ROLE_PILLARS.map(({ icon: Icon, title, desc, tone }) => (
            <Card key={title} hover className="p-6">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-6 w-6" />
              </span>
              <div className="mt-4 flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <Badge tone={tone}>peran</Badge>
              </div>
              <p className="mt-1.5 text-sm text-slate-500">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Produk unggulan */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Produk dari berbagai toko</h2>
              <p className="mt-2 text-slate-500">Sebagian katalog dari penjual yang berbeda.</p>
            </div>
            <Button to="/produk" variant="outline" size="sm" className="hidden sm:inline-flex">
              Lihat semua
            </Button>
          </div>

          {error && (
            <Alert tone="error" className="mt-6">
              {error}
            </Alert>
          )}

          {loadingProducts ? (
            <Spinner fullPage label="Memuat produk…" />
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.slice(0, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          <div className="mt-8 sm:hidden">
            <Button to="/produk" variant="outline" fullWidth>
              Lihat semua produk
            </Button>
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Cara kerja</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <Card key={s.n} className="p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-base font-bold text-white">
                {s.n}
              </span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{s.title}</h3>
              <p className="mt-1.5 text-sm text-slate-500">{s.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Ulasan publik */}
      <section id="ulasan" className="scroll-mt-20 border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex items-center gap-2">
            <Box className="h-6 w-6 text-brand-600" />
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Ulasan pengguna</h2>
          </div>
          <p className="mt-2 max-w-2xl text-slate-500">
            Pendapat tentang pengalaman memakai aplikasi SEAPEDIA. Siapa pun boleh memberi ulasan —
            termasuk tamu, tanpa harus bertransaksi.
          </p>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            <ReviewForm onCreated={loadReviews} />
            <ReviewList reviews={reviews} loading={loadingReviews} />
          </div>
        </div>
      </section>
    </div>
  );
}

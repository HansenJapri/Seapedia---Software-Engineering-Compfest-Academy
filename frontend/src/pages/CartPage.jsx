import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useCart } from '../context/CartContext.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import Alert from '../components/ui/Alert.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { Store, Cart } from '../components/ui/Icons.jsx';
import { formatRupiah } from '../lib/format.js';

export default function CartPage() {
  const { refresh: refreshBadge } = useCart();
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/buyer/cart');
      setCart(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function mutate(fn) {
    setBusy(true);
    setError('');
    try {
      const res = await fn();
      setCart(res.data);
      await refreshBadge();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const setQty = (productId, quantity) =>
    mutate(() => api.patch(`/buyer/cart/items/${productId}`, { quantity }));
  const removeItem = (productId) => mutate(() => api.del(`/buyer/cart/items/${productId}`));
  const clear = () => mutate(() => api.del('/buyer/cart'));

  if (loading) return <Spinner fullPage label="Memuat keranjang…" />;

  const empty = !cart || cart.items.length === 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Keranjang</h1>

      {error && (
        <Alert tone="error" className="mt-4">
          {error}
        </Alert>
      )}

      {empty ? (
        <Card className="mt-8 flex flex-col items-center gap-3 p-12 text-center">
          <Cart className="h-10 w-10 text-slate-300" />
          <p className="text-slate-500">Keranjang Anda masih kosong.</p>
          <Button to="/produk" className="mt-2">
            Telusuri produk
          </Button>
        </Card>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            {/* Catatan satu toko */}
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm text-brand-800">
              <Store className="h-4 w-4 flex-none" />
              <span>
                Keranjang berisi produk dari <strong>{cart.store?.name}</strong>. SEAPEDIA menerapkan{' '}
                <strong>pembayaran satu toko</strong>.
              </span>
            </div>

            <Card className="divide-y divide-slate-100">
              {cart.items.map((it) => (
                <div key={it.productId} className="flex items-center gap-4 p-4">
                  <span
                    className="h-14 w-14 flex-none rounded-lg"
                    style={{ background: it.imageColor || '#2563eb' }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/produk/${it.productId}`}
                      className="font-medium text-slate-900 hover:text-brand-700"
                    >
                      {it.name}
                    </Link>
                    <p className="text-sm text-brand-700">{formatRupiah(it.price)}</p>
                    {it.exceedsStock && (
                      <Badge tone="rose" className="mt-1">
                        Melebihi stok (sisa {it.stock})
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="inline-flex items-center rounded-lg border border-slate-300">
                      <button
                        className="h-8 w-8 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        onClick={() => setQty(it.productId, it.quantity - 1)}
                        disabled={busy || it.quantity <= 1}
                        aria-label="Kurangi"
                      >
                        −
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">{it.quantity}</span>
                      <button
                        className="h-8 w-8 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        onClick={() => setQty(it.productId, it.quantity + 1)}
                        disabled={busy || it.quantity >= it.stock}
                        aria-label="Tambah"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-slate-800">
                      {formatRupiah(it.lineTotal)}
                    </span>
                    <button
                      onClick={() => removeItem(it.productId)}
                      disabled={busy}
                      className="text-xs text-rose-600 hover:underline disabled:opacity-40"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </Card>

            <button
              onClick={clear}
              disabled={busy}
              className="mt-3 text-sm text-slate-500 hover:text-rose-600 disabled:opacity-40"
            >
              Kosongkan keranjang
            </button>
          </div>

          {/* Ringkasan */}
          <div>
            <Card className="p-5">
              <h2 className="text-lg font-bold text-slate-900">Ringkasan</h2>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-slate-500">Subtotal ({cart.itemCount} item)</span>
                <span className="font-semibold text-slate-900">{formatRupiah(cart.subtotal)}</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Ongkir & PPN 12% dihitung di halaman checkout.
              </p>
              <Button
                fullWidth
                className="mt-5"
                onClick={() => navigate('/checkout')}
                disabled={busy || cart.items.some((i) => i.exceedsStock)}
              >
                Lanjut ke checkout
              </Button>
              {cart.items.some((i) => i.exceedsStock) && (
                <p className="mt-2 text-xs text-rose-600">
                  Sesuaikan jumlah yang melebihi stok sebelum checkout.
                </p>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

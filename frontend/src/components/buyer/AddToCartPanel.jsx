import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import Modal from '../ui/Modal.jsx';
import Card from '../ui/Card.jsx';

/**
 * Panel "tambah ke keranjang" pada detail produk.
 * - Hanya peran aktif Pembeli yang bisa menambah (sesuai aturan otorisasi peran aktif).
 * - Menangani konflik SATU TOKO (409): tawarkan kosongkan keranjang lalu tambah ulang.
 */
export default function AddToCartPanel({ product }) {
  const { activeRole } = useAuth();
  const { refresh } = useCart();
  const navigate = useNavigate();

  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);

  const out = product.stock <= 0;
  const max = Math.max(1, product.stock);

  if (activeRole !== 'Pembeli') {
    return (
      <Alert tone="info">
        Anda masuk dengan peran <strong>{activeRole}</strong>. Beralih ke peran <strong>Pembeli</strong>{' '}
        (menu profil) untuk berbelanja.
      </Alert>
    );
  }

  async function add(forceClear = false) {
    setError('');
    setSuccess('');
    setAdding(true);
    try {
      if (forceClear) await api.del('/buyer/cart');
      await api.post('/buyer/cart/items', { productId: product.id, quantity: qty });
      await refresh();
      setSuccess(`${qty} item ditambahkan ke keranjang.`);
      setConflict(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setConflict(true);
      } else {
        setError(err.message || 'Gagal menambah ke keranjang.');
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <Card className="p-4">
      {error && <Alert tone="error" className="mb-3">{error}</Alert>}
      {success && (
        <Alert tone="success" className="mb-3">
          {success}{' '}
          <button onClick={() => navigate('/keranjang')} className="font-semibold underline">
            Lihat keranjang
          </button>
        </Alert>
      )}

      {out ? (
        <Alert tone="warning">Stok produk ini sedang habis.</Alert>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-lg border border-slate-300">
            <button
              type="button"
              className="h-10 w-10 text-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="Kurangi"
            >
              −
            </button>
            <span className="w-12 text-center font-semibold text-slate-900">{qty}</span>
            <button
              type="button"
              className="h-10 w-10 text-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              onClick={() => setQty((q) => Math.min(max, q + 1))}
              disabled={qty >= max}
              aria-label="Tambah"
            >
              +
            </button>
          </div>
          <Button onClick={() => add(false)} loading={adding} disabled={adding}>
            Tambah ke keranjang
          </Button>
          <span className="text-xs text-slate-400">Maks. {max}</span>
        </div>
      )}

      <Modal
        open={conflict}
        onClose={() => setConflict(false)}
        title="Keranjang berisi produk toko lain"
        description="Pembayaran di SEAPEDIA hanya untuk satu toko. Kosongkan keranjang saat ini untuk menambah produk dari toko ini?"
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setConflict(false)}>
            Batal
          </Button>
          <Button variant="danger" onClick={() => add(true)} loading={adding} disabled={adding}>
            Kosongkan & tambah
          </Button>
        </div>
      </Modal>
    </Card>
  );
}

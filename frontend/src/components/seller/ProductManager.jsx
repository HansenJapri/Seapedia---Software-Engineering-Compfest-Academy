import { useState } from 'react';
import { api } from '../../lib/api.js';
import Card from '../ui/Card.jsx';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import Modal from '../ui/Modal.jsx';
import ProductFormModal from './ProductFormModal.jsx';
import { formatRupiah } from '../../lib/format.js';

/**
 * Pengelola produk milik penjual: daftar + tambah/edit/hapus.
 * Menerima `products` dari induk dan memanggil `onChanged` untuk memuat ulang.
 */
export default function ProductManager({ products, onChanged }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null); // produk yang akan dihapus
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState('');

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }
  function openEdit(p) {
    setEditing(p);
    setFormOpen(true);
  }
  function handleSaved() {
    setFormOpen(false);
    setEditing(null);
    onChanged?.();
  }
  async function confirmDelete() {
    if (!deleting) return;
    setRemoving(true);
    setError('');
    try {
      await api.del(`/seller/products/${deleting.id}`);
      setDeleting(null);
      onChanged?.();
    } catch (err) {
      setError(err.message || 'Gagal menghapus produk.');
    } finally {
      setRemoving(false);
    }
  }

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          Produk saya <span className="text-slate-400">({products.length})</span>
        </h2>
        <Button size="sm" onClick={openCreate}>
          + Tambah produk
        </Button>
      </div>

      {error && (
        <Alert tone="error" className="mt-4">
          {error}
        </Alert>
      )}

      {products.length === 0 ? (
        <Card className="mt-4 p-8 text-center text-sm text-slate-500">
          Belum ada produk. Klik <strong>Tambah produk</strong> untuk mulai mengisi katalog toko Anda.
        </Card>
      ) : (
        <Card className="mt-4 overflow-hidden">
          {/* Tabel (desktop) */}
          <table className="hidden w-full text-sm sm:table">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 font-semibold">Harga</th>
                <th className="px-4 py-3 font-semibold">Stok</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="h-9 w-9 flex-none rounded-lg"
                        style={{ background: p.imageColor || '#2563eb' }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">{p.name}</p>
                        {p.description && (
                          <p className="truncate text-xs text-slate-400">{p.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-brand-700">{formatRupiah(p.price)}</td>
                  <td className="px-4 py-3">
                    {p.stock <= 0 ? (
                      <Badge tone="rose">Habis</Badge>
                    ) : p.stock <= 5 ? (
                      <Badge tone="amber">{p.stock}</Badge>
                    ) : (
                      <Badge tone="green">{p.stock}</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => setDeleting(p)}>
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Kartu (mobile) */}
          <ul className="divide-y divide-slate-100 sm:hidden">
            {products.map((p) => (
              <li key={p.id} className="p-4">
                <div className="flex items-start gap-3">
                  <span
                    className="h-10 w-10 flex-none rounded-lg"
                    style={{ background: p.imageColor || '#2563eb' }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{p.name}</p>
                    <p className="mt-0.5 text-sm font-semibold text-brand-700">{formatRupiah(p.price)}</p>
                    <p className="text-xs text-slate-500">Stok: {p.stock}</p>
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                        Edit
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => setDeleting(p)}>
                        Hapus
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {formOpen && (
        <ProductFormModal
          open={formOpen}
          product={editing}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      )}

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus produk?"
        description={deleting ? `"${deleting.name}" akan dihapus permanen dari toko Anda.` : ''}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleting(null)} disabled={removing}>
            Batal
          </Button>
          <Button variant="danger" onClick={confirmDelete} loading={removing} disabled={removing}>
            Hapus
          </Button>
        </div>
      </Modal>
    </section>
  );
}

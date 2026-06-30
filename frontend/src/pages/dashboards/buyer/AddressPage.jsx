import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api.js';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import AddressForm from '../../../components/buyer/AddressForm.jsx';

export default function AddressPage() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [removing, setRemoving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/buyer/addresses');
      setAddresses(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function onSaved() {
    setFormOpen(false);
    setEditing(null);
    load();
  }
  async function confirmDelete() {
    setRemoving(true);
    try {
      await api.del(`/buyer/addresses/${deleting.id}`);
      setDeleting(null);
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setRemoving(false);
    }
  }

  if (loading) return <Spinner fullPage label="Memuat alamat…" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <Link to="/dashboard/pembeli" className="hover:text-brand-600">Pembeli</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Alamat</span>
      </nav>

      <div className="mt-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Alamat pengiriman</h1>
        <Button
          size="sm"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          + Tambah
        </Button>
      </div>

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      {addresses.length === 0 ? (
        <Card className="mt-6 p-8 text-center text-sm text-slate-500">
          Belum ada alamat. Tambahkan alamat untuk checkout.
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <Card key={a.id} className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{a.label}</span>
                  {a.isDefault && <Badge tone="brand">Utama</Badge>}
                </div>
              </div>
              <p className="mt-2 text-sm font-medium text-slate-800">
                {a.recipientName} · {a.phone}
              </p>
              <p className="text-sm text-slate-600">
                {a.fullAddress}, {a.city} {a.postalCode}
              </p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => { setEditing(a); setFormOpen(true); }}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDeleting(a)}>
                  Hapus
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit alamat' : 'Tambah alamat'}
        className="max-w-lg"
      >
        <AddressForm address={editing} onSaved={onSaved} onCancel={() => setFormOpen(false)} />
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus alamat?"
        description={deleting ? `"${deleting.label}" akan dihapus.` : ''}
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
    </div>
  );
}

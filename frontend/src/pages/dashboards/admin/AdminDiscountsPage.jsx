import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../../lib/api.js';
import Card from '../../../components/ui/Card.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Button from '../../../components/ui/Button.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import DiscountForm from '../../../components/admin/DiscountForm.jsx';
import { formatRupiah, formatDate } from '../../../lib/format.js';

export default function AdminDiscountsPage() {
  const [vouchers, setVouchers] = useState([]);
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(null); // 'voucher' | 'promo' | null

  const load = useCallback(async () => {
    try {
      const [v, p] = await Promise.all([api.get('/admin/vouchers'), api.get('/admin/promos')]);
      setVouchers(v.data);
      setPromos(p.data);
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
    setCreating(null);
    load();
  }

  async function toggleActive(kind, id, active) {
    setError('');
    try {
      await api.patch(`/admin/${kind === 'voucher' ? 'vouchers' : 'promos'}/${id}`, { active });
      load();
    } catch (e) {
      setError(e.message);
    }
  }
  async function remove(kind, id) {
    setError('');
    try {
      await api.del(`/admin/${kind === 'voucher' ? 'vouchers' : 'promos'}/${id}`);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  if (loading) return <Spinner fullPage label="Memuat diskon…" />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
        <span className="mx-1.5">/</span>
        <Link to="/dashboard/admin" className="hover:text-brand-600">Admin</Link>
        <span className="mx-1.5">/</span>
        <span className="text-slate-700">Voucher & Promo</span>
      </nav>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Voucher & Promosi</h1>
      <p className="mt-1 text-sm text-slate-500">
        Kelola kode diskon. Voucher punya kuota pemakaian; Promo hanya kedaluwarsa.
      </p>

      {error && <Alert tone="error" className="mt-4">{error}</Alert>}

      {/* Voucher */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Voucher ({vouchers.length})</h2>
          <Button size="sm" onClick={() => setCreating('voucher')}>+ Voucher</Button>
        </div>
        <DiscountTable rows={vouchers} kind="voucher" onToggle={toggleActive} onDelete={remove} />
      </section>

      {/* Promo */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Promo ({promos.length})</h2>
          <Button size="sm" onClick={() => setCreating('promo')}>+ Promo</Button>
        </div>
        <DiscountTable rows={promos} kind="promo" onToggle={toggleActive} onDelete={remove} />
      </section>

      <Modal
        open={Boolean(creating)}
        onClose={() => setCreating(null)}
        title={creating === 'voucher' ? 'Buat voucher' : 'Buat promo'}
        className="max-w-lg"
      >
        {creating && <DiscountForm kind={creating} onSaved={onSaved} />}
      </Modal>
    </div>
  );
}

function DiscountTable({ rows, kind, onToggle, onDelete }) {
  if (rows.length === 0) {
    return <Card className="mt-3 p-6 text-center text-sm text-slate-500">Belum ada {kind}.</Card>;
  }
  return (
    <Card className="mt-3 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3">Kode</th>
            <th className="px-4 py-3">Diskon</th>
            <th className="px-4 py-3">Min. belanja</th>
            <th className="px-4 py-3">Kedaluwarsa</th>
            {kind === 'voucher' && <th className="px-4 py-3">Pemakaian</th>}
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((d) => {
            const expired = new Date(d.expiresAt).getTime() < Date.now();
            const usedUp = kind === 'voucher' && d.remaining <= 0;
            return (
              <tr key={d.id}>
                <td className="px-4 py-3">
                  <span className="font-semibold text-slate-900">{d.code}</span>
                  {d.description && <p className="text-xs text-slate-400">{d.description}</p>}
                </td>
                <td className="px-4 py-3">
                  {d.discountType === 'PERCENT' ? `${d.discountValue}%` : formatRupiah(d.discountValue)}
                  {d.maxDiscount ? <span className="text-xs text-slate-400"> (maks {formatRupiah(d.maxDiscount)})</span> : null}
                </td>
                <td className="px-4 py-3 text-slate-600">{d.minSpend ? formatRupiah(d.minSpend) : '—'}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(d.expiresAt)}</td>
                {kind === 'voucher' && (
                  <td className="px-4 py-3 text-slate-600">
                    {d.usedCount}/{d.maxUses} <span className="text-xs text-slate-400">(sisa {d.remaining})</span>
                  </td>
                )}
                <td className="px-4 py-3">
                  {expired ? (
                    <Badge tone="rose">Kedaluwarsa</Badge>
                  ) : usedUp ? (
                    <Badge tone="amber">Habis</Badge>
                  ) : d.active ? (
                    <Badge tone="green">Aktif</Badge>
                  ) : (
                    <Badge tone="slate">Nonaktif</Badge>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => onToggle(kind, d.id, !d.active)}
                      className="text-xs font-medium text-brand-700 hover:underline"
                    >
                      {d.active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button
                      onClick={() => onDelete(kind, d.id)}
                      className="text-xs font-medium text-rose-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

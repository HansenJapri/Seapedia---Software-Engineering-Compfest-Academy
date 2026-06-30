import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../../../lib/api.js';
import { useAuth } from '../../../context/AuthContext.jsx';
import Card from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Badge from '../../../components/ui/Badge.jsx';
import Input from '../../../components/ui/Input.jsx';
import Alert from '../../../components/ui/Alert.jsx';
import Spinner from '../../../components/ui/Spinner.jsx';
import { formatRupiah, formatDateTime } from '../../../lib/format.js';

const PRESETS = [50000, 100000, 250000, 500000];

const TX_LABELS = { TOPUP: 'Top-up', PURCHASE: 'Pembayaran', REFUND: 'Pengembalian dana' };

export default function WalletPage() {
  const { refresh: refreshAuth } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get('/buyer/wallet');
      setWallet(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function topUp(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await api.post('/buyer/wallet/topup', { amount: Number(amount) });
      setAmount('');
      setSuccess('Top-up berhasil.');
      await load();
      await refreshAuth(); // sinkron ringkasan finansial dashboard
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal top-up.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner fullPage label="Memuat dompet…" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Breadcrumb />
      <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Dompet</h1>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_1.2fr]">
        {/* Saldo + top-up */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white">
            <p className="text-sm text-brand-100">Saldo dompet</p>
            <p className="mt-1 text-3xl font-extrabold">{formatRupiah(wallet.balance)}</p>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold text-slate-900">Top-up saldo (simulasi)</h2>
            {error && <Alert tone="error" className="mt-3">{error}</Alert>}
            {success && <Alert tone="success" className="mt-3">{success}</Alert>}
            <form className="mt-3 space-y-3" onSubmit={topUp} noValidate>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmount(String(p))}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:border-brand-400 hover:bg-brand-50"
                  >
                    {formatRupiah(p)}
                  </button>
                ))}
              </div>
              <Input
                type="number"
                min="1000"
                step="1000"
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Nominal lain (min Rp1.000)"
                aria-label="Nominal top-up"
              />
              <Button type="submit" fullWidth loading={submitting} disabled={submitting || !amount}>
                Top-up
              </Button>
            </form>
          </Card>
        </div>

        {/* Riwayat transaksi */}
        <Card className="p-5">
          <h2 className="text-sm font-semibold text-slate-900">Riwayat transaksi</h2>
          {wallet.transactions.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">Belum ada transaksi.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {wallet.transactions.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge tone={t.amount >= 0 ? 'green' : 'slate'}>{TX_LABELS[t.type] || t.type}</Badge>
                      {t.orderId && (
                        <Link to={`/dashboard/pembeli/pesanan/${t.orderId}`} className="text-xs text-brand-600 hover:underline">
                          #{t.orderId}
                        </Link>
                      )}
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-400">{formatDateTime(t.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className={'font-semibold ' + (t.amount >= 0 ? 'text-emerald-600' : 'text-slate-800')}>
                      {t.amount >= 0 ? '+' : '−'}
                      {formatRupiah(Math.abs(t.amount))}
                    </p>
                    <p className="text-xs text-slate-400">Saldo {formatRupiah(t.balanceAfter)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function Breadcrumb() {
  return (
    <nav className="text-sm text-slate-500">
      <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
      <span className="mx-1.5">/</span>
      <Link to="/dashboard/pembeli" className="hover:text-brand-600">Pembeli</Link>
      <span className="mx-1.5">/</span>
      <span className="text-slate-700">Dompet</span>
    </nav>
  );
}

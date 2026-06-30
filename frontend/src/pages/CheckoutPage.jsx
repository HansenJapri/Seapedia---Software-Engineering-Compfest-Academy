import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useCart } from '../context/CartContext.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Badge from '../components/ui/Badge.jsx';
import Alert from '../components/ui/Alert.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import CostBreakdown from '../components/orders/CostBreakdown.jsx';
import { formatRupiah } from '../lib/format.js';
import { cn } from '../lib/cn.js';

export default function CheckoutPage() {
  const { refresh: refreshBadge } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [methods, setMethods] = useState([]);
  const [available, setAvailable] = useState({ vouchers: [], promos: [] });
  const [addressId, setAddressId] = useState(null);
  const [shippingMethod, setShippingMethod] = useState(null);
  // Kode diskon yang sedang diterapkan.
  const [voucher, setVoucher] = useState('');
  const [promo, setPromo] = useState('');
  const [voucherInput, setVoucherInput] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [applying, setApplying] = useState(false);

  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewing, setPreviewing] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [addrRes, shipRes, cartRes, discRes] = await Promise.all([
          api.get('/buyer/addresses'),
          api.get('/shipping-methods'),
          api.get('/buyer/cart'),
          api.get('/discounts'),
        ]);
        if (!active) return;
        if (!cartRes.data || cartRes.data.items.length === 0) {
          navigate('/keranjang', { replace: true });
          return;
        }
        setAddresses(addrRes.data);
        setMethods(shipRes.data.methods);
        setAvailable(discRes.data);
        const def = addrRes.data.find((a) => a.isDefault) || addrRes.data[0];
        setAddressId(def?.id ?? null);
        setShippingMethod(shipRes.data.methods[2]?.code || shipRes.data.methods[0]?.code);
      } catch (e) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [navigate]);

  // Ringkasan server-side; menyertakan kode diskon yang sedang aktif.
  const loadPreview = useCallback(async () => {
    if (!addressId || !shippingMethod) return;
    setPreviewing(true);
    setError('');
    try {
      const res = await api.post('/buyer/checkout/preview', {
        addressId,
        shippingMethod,
        voucherCode: voucher || undefined,
        promoCode: promo || undefined,
      });
      setPreview(res.data);
    } catch (e) {
      setError(e.message);
      setPreview(null);
    } finally {
      setPreviewing(false);
    }
  }, [addressId, shippingMethod, voucher, promo]);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  // Terapkan satu kode: validasi via preview; simpan hanya bila valid.
  async function applyCode(kind, code) {
    const value = (code || '').trim().toUpperCase();
    if (!value) return;
    setApplying(true);
    setCodeError('');
    try {
      const res = await api.post('/buyer/checkout/preview', {
        addressId,
        shippingMethod,
        voucherCode: kind === 'voucher' ? value : voucher || undefined,
        promoCode: kind === 'promo' ? value : promo || undefined,
      });
      setPreview(res.data);
      if (kind === 'voucher') {
        setVoucher(value);
        setVoucherInput('');
      } else {
        setPromo(value);
        setPromoInput('');
      }
    } catch (e) {
      setCodeError(e.message);
    } finally {
      setApplying(false);
    }
  }

  function removeCode(kind) {
    if (kind === 'voucher') setVoucher('');
    else setPromo('');
    setCodeError('');
  }

  async function placeOrder() {
    setPlacing(true);
    setError('');
    try {
      const res = await api.post('/buyer/orders', {
        addressId,
        shippingMethod,
        voucherCode: voucher || undefined,
        promoCode: promo || undefined,
      });
      await refreshBadge();
      navigate(`/dashboard/pembeli/pesanan/${res.data.id}`, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setPlacing(false);
    }
  }

  if (loading) return <Spinner fullPage label="Menyiapkan checkout…" />;

  const noAddress = addresses.length === 0;
  const insufficient = preview && !preview.sufficientBalance;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Checkout</h1>

      {error && (
        <Alert tone="error" className="mt-4">
          {error}
        </Alert>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          {/* Alamat */}
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Alamat pengiriman</h2>
              <Link to="/dashboard/pembeli/alamat" className="text-sm text-brand-700 hover:underline">
                Kelola alamat
              </Link>
            </div>
            {noAddress ? (
              <Alert tone="warning" className="mt-3">
                Belum ada alamat. <Link to="/dashboard/pembeli/alamat" className="font-semibold underline">Tambah alamat</Link> dulu.
              </Alert>
            ) : (
              <div className="mt-3 space-y-2">
                {addresses.map((a) => (
                  <label
                    key={a.id}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-lg border p-3',
                      addressId === a.id ? 'border-brand-500 bg-brand-50' : 'border-slate-200',
                    )}
                  >
                    <input type="radio" name="address" className="mt-1" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                    <span className="text-sm">
                      <span className="font-medium text-slate-900">{a.label} · {a.recipientName}</span>
                      <span className="block text-slate-500">{a.phone} — {a.fullAddress}, {a.city} {a.postalCode}</span>
                    </span>
                  </label>
                ))}
              </div>
            )}
          </Card>

          {/* Metode pengiriman */}
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-slate-900">Metode pengiriman</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {methods.map((m) => (
                <label
                  key={m.code}
                  className={cn(
                    'cursor-pointer rounded-lg border p-3 text-sm',
                    shippingMethod === m.code ? 'border-brand-500 bg-brand-50' : 'border-slate-200',
                  )}
                >
                  <input type="radio" name="ship" className="sr-only" checked={shippingMethod === m.code} onChange={() => setShippingMethod(m.code)} />
                  <span className="font-semibold text-slate-900">{m.label}</span>
                  <span className="block text-brand-700">{formatRupiah(m.cost)}</span>
                  <span className="block text-xs text-slate-400">{m.etaText}</span>
                </label>
              ))}
            </div>
          </Card>

          {/* Diskon */}
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-slate-900">Voucher & Promo</h2>
            <p className="mt-1 text-xs text-slate-500">
              Boleh memakai 1 voucher + 1 promo. Diskon dipotong dari subtotal sebelum PPN.
            </p>
            {codeError && <Alert tone="error" className="mt-3">{codeError}</Alert>}

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <CodeField
                label="Voucher"
                applied={voucher}
                value={voucherInput}
                onChange={setVoucherInput}
                onApply={() => applyCode('voucher', voucherInput)}
                onRemove={() => removeCode('voucher')}
                disabled={applying}
              />
              <CodeField
                label="Promo"
                applied={promo}
                value={promoInput}
                onChange={setPromoInput}
                onApply={() => applyCode('promo', promoInput)}
                onRemove={() => removeCode('promo')}
                disabled={applying}
              />
            </div>

            {(available.vouchers.length > 0 || available.promos.length > 0) && (
              <div className="mt-4">
                <p className="text-xs font-medium text-slate-500">Tersedia:</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {available.vouchers.map((v) => (
                    <button
                      key={v.code}
                      type="button"
                      onClick={() => applyCode('voucher', v.code)}
                      title={v.description || ''}
                      className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 hover:bg-brand-100"
                    >
                      {v.code}
                    </button>
                  ))}
                  {available.promos.map((p) => (
                    <button
                      key={p.code}
                      type="button"
                      onClick={() => applyCode('promo', p.code)}
                      title={p.description || ''}
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                    >
                      {p.code}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Ringkasan pembayaran */}
        <div>
          <Card className="p-5">
            <h2 className="text-lg font-bold text-slate-900">Ringkasan pembayaran</h2>
            {preview?.store && <p className="mt-1 text-sm text-slate-500">Toko: {preview.store.name}</p>}

            <div className="relative mt-4">
              {previewing && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60">
                  <Spinner />
                </div>
              )}
              {preview ? (
                <CostBreakdown
                  subtotal={preview.subtotal}
                  discount={preview.discount}
                  shippingCost={preview.shippingCost}
                  tax={preview.tax}
                  total={preview.total}
                  shippingMethod={preview.shippingMethod}
                  appliedDiscounts={preview.appliedDiscounts}
                />
              ) : (
                <p className="text-sm text-slate-400">Pilih alamat & metode untuk melihat ringkasan.</p>
              )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Saldo dompet</span>
                <span className="font-medium text-slate-800">{formatRupiah(preview?.walletBalance ?? 0)}</span>
              </div>
            </div>

            {insufficient && (
              <Alert tone="error" className="mt-4">
                Saldo tidak cukup.{' '}
                <Link to="/dashboard/pembeli/dompet" className="font-semibold underline">Top-up dulu</Link>.
              </Alert>
            )}

            <Button
              fullWidth
              className="mt-5"
              onClick={placeOrder}
              loading={placing}
              disabled={placing || previewing || noAddress || !preview || insufficient}
            >
              Konfirmasi & bayar
            </Button>
            <p className="mt-2 text-center text-xs text-slate-400">
              Pesanan dibuat dengan status awal “Sedang Dikemas”.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CodeField({ label, applied, value, onChange, onApply, onRemove, disabled }) {
  if (applied) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
        <p className="text-xs text-slate-500">{label}</p>
        <div className="mt-1 flex items-center justify-between">
          <Badge tone="green">{applied}</Badge>
          <button type="button" onClick={onRemove} className="text-xs text-rose-600 hover:underline">
            Hapus
          </button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="flex gap-2">
        <Input
          label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Kode"
          className="uppercase"
        />
      </div>
      <Button type="button" size="sm" variant="outline" className="mt-2" onClick={onApply} disabled={disabled || !value}>
        Terapkan
      </Button>
    </div>
  );
}

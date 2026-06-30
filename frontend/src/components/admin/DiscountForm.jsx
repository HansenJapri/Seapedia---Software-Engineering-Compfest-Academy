import { useState } from 'react';
import { api, ApiError } from '../../lib/api.js';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';

/**
 * Form buat Voucher / Promo (Admin, Level 4).
 * `kind='voucher'` menambah field kuota pemakaian (maxUses); `kind='promo'` tanpa kuota.
 */
export default function DiscountForm({ kind, onSaved }) {
  const isVoucher = kind === 'voucher';
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'PERCENT',
    discountValue: '',
    minSpend: '',
    maxDiscount: '',
    expiresAt: '',
    maxUses: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const payload = {
        code: form.code,
        description: form.description || undefined,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minSpend: form.minSpend ? Number(form.minSpend) : undefined,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : undefined,
        expiresAt: form.expiresAt,
        ...(isVoucher ? { maxUses: Number(form.maxUses) } : {}),
      };
      await api.post(isVoucher ? '/admin/vouchers' : '/admin/promos', payload);
      onSaved?.();
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) setFieldErrors(err.fieldErrors());
      else setFormError(err.message || 'Gagal menyimpan.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {formError && <Alert tone="error">{formError}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Kode" required value={form.code} onChange={(e) => set('code', e.target.value.toUpperCase())} error={fieldErrors.code} placeholder="HEMAT10" className="uppercase" />
        <Select label="Tipe" value={form.discountType} onChange={(e) => set('discountType', e.target.value)} options={[{ value: 'PERCENT', label: 'Persen (%)' }, { value: 'FIXED', label: 'Nominal (Rp)' }]} />
      </div>
      <Input label="Deskripsi" value={form.description} onChange={(e) => set('description', e.target.value)} error={fieldErrors.description} placeholder="Opsional" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={form.discountType === 'PERCENT' ? 'Nilai (%)' : 'Nilai (Rp)'} required type="number" min="1" value={form.discountValue} onChange={(e) => set('discountValue', e.target.value)} error={fieldErrors.discountValue} />
        <Input label="Min. belanja (Rp)" type="number" min="0" value={form.minSpend} onChange={(e) => set('minSpend', e.target.value)} error={fieldErrors.minSpend} placeholder="0" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {form.discountType === 'PERCENT' && (
          <Input label="Maks. diskon (Rp)" type="number" min="1" value={form.maxDiscount} onChange={(e) => set('maxDiscount', e.target.value)} error={fieldErrors.maxDiscount} placeholder="Opsional" />
        )}
        <Input label="Kedaluwarsa" required type="date" value={form.expiresAt} onChange={(e) => set('expiresAt', e.target.value)} error={fieldErrors.expiresAt} />
        {isVoucher && (
          <Input label="Kuota pemakaian" required type="number" min="1" value={form.maxUses} onChange={(e) => set('maxUses', e.target.value)} error={fieldErrors.maxUses} />
        )}
      </div>
      <Button type="submit" loading={submitting} disabled={submitting}>
        Buat {isVoucher ? 'voucher' : 'promo'}
      </Button>
    </form>
  );
}

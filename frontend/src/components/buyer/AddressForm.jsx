import { useState } from 'react';
import { api, ApiError } from '../../lib/api.js';
import Input from '../ui/Input.jsx';
import Textarea from '../ui/Textarea.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';

/** Form buat/edit alamat pengiriman. `address=null` -> buat (POST), else edit (PATCH). */
export default function AddressForm({ address = null, onSaved, onCancel }) {
  const editing = Boolean(address);
  const [form, setForm] = useState({
    label: address?.label || '',
    recipientName: address?.recipientName || '',
    phone: address?.phone || '',
    fullAddress: address?.fullAddress || '',
    city: address?.city || '',
    postalCode: address?.postalCode || '',
    isDefault: address?.isDefault || false,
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
      const res = editing
        ? await api.patch(`/buyer/addresses/${address.id}`, form)
        : await api.post('/buyer/addresses', form);
      onSaved?.(res.data);
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) setFieldErrors(err.fieldErrors());
      else setFormError(err.message || 'Gagal menyimpan alamat.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {formError && <Alert tone="error">{formError}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Label" required value={form.label} onChange={(e) => set('label', e.target.value)} error={fieldErrors.label} placeholder="Rumah / Kantor" />
        <Input label="Nama penerima" required value={form.recipientName} onChange={(e) => set('recipientName', e.target.value)} error={fieldErrors.recipientName} />
      </div>
      <Input label="Nomor telepon" required value={form.phone} onChange={(e) => set('phone', e.target.value)} error={fieldErrors.phone} placeholder="08xxxxxxxxxx" />
      <Textarea label="Alamat lengkap" required rows={2} value={form.fullAddress} onChange={(e) => set('fullAddress', e.target.value)} error={fieldErrors.fullAddress} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Kota" required value={form.city} onChange={(e) => set('city', e.target.value)} error={fieldErrors.city} />
        <Input label="Kode pos" value={form.postalCode} onChange={(e) => set('postalCode', e.target.value)} error={fieldErrors.postalCode} placeholder="Opsional" />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={form.isDefault} onChange={(e) => set('isDefault', e.target.checked)} />
        Jadikan alamat utama
      </label>
      <div className="flex gap-2">
        <Button type="submit" loading={submitting} disabled={submitting}>
          {editing ? 'Simpan' : 'Tambah alamat'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Batal
          </Button>
        )}
      </div>
    </form>
  );
}

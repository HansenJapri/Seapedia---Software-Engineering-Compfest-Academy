import { useState } from 'react';
import { api, ApiError } from '../../lib/api.js';
import Input from '../ui/Input.jsx';
import Textarea from '../ui/Textarea.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';

/**
 * Formulir buat/perbarui toko penjual.
 * `store=null` -> mode buat (POST). `store` ada -> mode edit (PATCH).
 */
export default function StoreForm({ store = null, onSaved, onCancel }) {
  const editing = Boolean(store);
  const [name, setName] = useState(store?.name || '');
  const [description, setDescription] = useState(store?.description || '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const body = { name, description };
      const res = editing ? await api.patch('/seller/store', body) : await api.post('/seller/store', body);
      onSaved?.(res.data);
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) setFieldErrors(err.fieldErrors());
      else setFormError(err.message || 'Gagal menyimpan toko.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {formError && <Alert tone="error">{formError}</Alert>}
      <Input
        label="Nama toko"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={fieldErrors.name}
        hint="3–60 karakter. Harus unik di seluruh marketplace."
        placeholder="cth. Distro Nusantara"
      />
      <Textarea
        label="Deskripsi (opsional)"
        rows={3}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={fieldErrors.description}
        placeholder="Ceritakan singkat tentang toko Anda…"
        maxLength={500}
      />
      <div className="flex gap-2">
        <Button type="submit" loading={submitting} disabled={submitting}>
          {editing ? 'Simpan perubahan' : 'Buat toko'}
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

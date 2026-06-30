import { useState } from 'react';
import { api, ApiError } from '../../lib/api.js';
import Modal from '../ui/Modal.jsx';
import Input from '../ui/Input.jsx';
import Textarea from '../ui/Textarea.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { formatRupiah } from '../../lib/format.js';

const COLORS = ['#2563eb', '#0ea5a4', '#8957e5', '#e3b341', '#db6d28', '#2da44e', '#bf3989', '#f0883e'];

/**
 * Modal buat/edit produk. `product=null` -> buat (POST). `product` ada -> edit (PATCH).
 * Harga & stok = integer; dikirim sebagai angka, divalidasi ulang di server.
 */
export default function ProductFormModal({ open, product = null, onClose, onSaved }) {
  const editing = Boolean(product);
  const [name, setName] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price ?? '');
  const [stock, setStock] = useState(product?.stock ?? '');
  const [imageColor, setImageColor] = useState(product?.imageColor || COLORS[0]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const body = {
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        imageColor,
      };
      const res = editing
        ? await api.patch(`/seller/products/${product.id}`, body)
        : await api.post('/seller/products', body);
      onSaved?.(res.data);
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) setFieldErrors(err.fieldErrors());
      else setFormError(err.message || 'Gagal menyimpan produk.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? 'Edit produk' : 'Tambah produk'}
      className="max-w-lg"
    >
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}
        <Input
          label="Nama produk"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
          placeholder="cth. Kemeja Flanel"
        />
        <Textarea
          label="Deskripsi (opsional)"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={fieldErrors.description}
          maxLength={1000}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Harga (Rp)"
            required
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            error={fieldErrors.price}
            hint={price !== '' && Number(price) >= 0 ? formatRupiah(price) : 'Integer Rupiah'}
          />
          <Input
            label="Stok"
            required
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            error={fieldErrors.stock}
          />
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Warna label</span>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Pilih warna ${c}`}
                onClick={() => setImageColor(c)}
                className={
                  'h-8 w-8 rounded-full ring-2 ring-offset-2 transition ' +
                  (imageColor === c ? 'ring-slate-900' : 'ring-transparent')
                }
                style={{ background: c }}
              />
            ))}
          </div>
          {fieldErrors.imageColor && (
            <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.imageColor}</p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Batal
          </Button>
          <Button type="submit" loading={submitting} disabled={submitting}>
            {editing ? 'Simpan' : 'Tambah produk'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

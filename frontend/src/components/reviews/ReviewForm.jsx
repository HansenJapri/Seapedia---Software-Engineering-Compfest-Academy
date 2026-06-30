import { useState } from 'react';
import { api, ApiError } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Card from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Textarea from '../ui/Textarea.jsx';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import StarRating from '../ui/StarRating.jsx';

/**
 * Formulir ulasan APLIKASI publik (nama, rating 1–5, komentar).
 * Bisa dikirim tamu maupun pengguna login — TANPA transaksi/checkout.
 */
export default function ReviewForm({ onCreated }) {
  const { user } = useAuth();
  const [reviewerName, setReviewerName] = useState(user?.fullName || '');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSuccess('');

    // Validasi sisi klien ringan (server tetap sumber kebenaran).
    if (rating < 1) {
      setFieldErrors({ rating: 'Pilih peringkat 1–5.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/reviews', { reviewerName, rating, comment });
      setSuccess('Ulasan terkirim. Terima kasih atas masukannya!');
      setComment('');
      setRating(0);
      if (!user) setReviewerName('');
      onCreated?.(res.data);
    } catch (err) {
      if (err instanceof ApiError && err.errors?.length) {
        setFieldErrors(err.fieldErrors());
      } else {
        setFormError(err.message || 'Gagal mengirim ulasan.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <h3 className="text-lg font-bold text-slate-900">Bagikan pengalaman Anda</h3>
      <p className="mt-1 text-sm text-slate-500">
        Ulasan tentang pengalaman memakai aplikasi SEAPEDIA. Tidak perlu transaksi.
      </p>

      <form className="mt-4 space-y-4" onSubmit={handleSubmit} noValidate>
        {formError && <Alert tone="error">{formError}</Alert>}
        {success && <Alert tone="success">{success}</Alert>}

        <Input
          label="Nama"
          required
          value={reviewerName}
          onChange={(e) => setReviewerName(e.target.value)}
          placeholder="Nama tampilan Anda"
          maxLength={60}
          error={fieldErrors.reviewerName}
        />

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">
            Peringkat <span className="text-rose-600">*</span>
          </span>
          <StarRating value={rating} onChange={setRating} />
          {fieldErrors.rating && <p className="mt-1.5 text-sm text-rose-600">{fieldErrors.rating}</p>}
        </div>

        <Textarea
          label="Komentar"
          required
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Ceritakan kesan Anda terhadap tampilan & kemudahan aplikasi…"
          maxLength={500}
          error={fieldErrors.comment}
          hint={`${comment.length}/500 karakter`}
        />

        <Button type="submit" loading={submitting} disabled={submitting}>
          {submitting ? 'Mengirim…' : 'Kirim ulasan'}
        </Button>
      </form>
    </Card>
  );
}

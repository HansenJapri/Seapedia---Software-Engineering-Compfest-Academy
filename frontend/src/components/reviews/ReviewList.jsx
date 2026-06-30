import Card from '../ui/Card.jsx';
import StarRating from '../ui/StarRating.jsx';
import Spinner from '../ui/Spinner.jsx';
import { decodeBasicEntities, formatDate } from '../../lib/format.js';

/**
 * Daftar ulasan publik. Komentar & nama dari backend SUDAH ter-escape; kita dekode
 * lalu render via React sebagai TEKS BIASA (React menjamin tidak dieksekusi) sehingga
 * tampil benar tanpa escape ganda dan tetap aman terhadap XSS.
 */
export default function ReviewList({ reviews, loading }) {
  if (loading) {
    return (
      <div className="py-8">
        <Spinner fullPage label="Memuat ulasan…" />
      </div>
    );
  }

  if (!reviews?.length) {
    return (
      <Card className="p-8 text-center text-sm text-slate-500">
        Belum ada ulasan. Jadilah yang pertama memberi masukan!
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {reviews.map((r) => (
        <Card key={r.id} className="flex flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-slate-900">{decodeBasicEntities(r.reviewerName)}</p>
            <StarRating value={r.rating} readOnly size="sm" />
          </div>
          <p className="mt-2 flex-1 whitespace-pre-wrap break-words text-sm text-slate-600">
            {decodeBasicEntities(r.comment)}
          </p>
          {r.createdAt && (
            <p className="mt-3 text-xs text-slate-400">{formatDate(r.createdAt)}</p>
          )}
        </Card>
      ))}
    </div>
  );
}

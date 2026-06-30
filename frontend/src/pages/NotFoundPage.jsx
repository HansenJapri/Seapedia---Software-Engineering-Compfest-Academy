import Button from '../components/ui/Button.jsx';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center sm:px-6">
      <p className="text-6xl font-black text-brand-600">404</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-slate-500">
        Maaf, halaman yang Anda cari tidak tersedia atau sudah dipindahkan.
      </p>
      <div className="mt-6 flex gap-3">
        <Button to="/">Ke beranda</Button>
        <Button to="/produk" variant="outline">
          Lihat produk
        </Button>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import Alert from '../components/ui/Alert.jsx';
import Badge from '../components/ui/Badge.jsx';
import ProductCard from '../components/ProductCard.jsx';

/** Halaman katalog publik (read-only untuk tamu). Filter pencarian & toko di sisi klien. */
export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');

  useEffect(() => {
    let active = true;
    api
      .get('/products')
      .then((res) => active && setProducts(res.data || []))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const stores = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (p.store) map.set(p.store.id, p.store.name);
    }
    return [...map.entries()].map(([id, name]) => ({ id: String(id), name }));
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.store?.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q);
      const matchStore = storeFilter === 'all' || String(p.store?.id) === storeFilter;
      return matchQuery && matchStore;
    });
  }, [products, query, storeFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Katalog produk</h1>
          <p className="mt-1 text-slate-500">
            Produk dari berbagai toko di SEAPEDIA.
            <span className="ml-1 text-slate-400">Mode telusuri — checkout tersedia setelah masuk.</span>
          </p>
        </div>
        <Badge tone="brand">{products.length} produk</Badge>
      </div>

      {/* Filter */}
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <Input
          placeholder="Cari produk, toko, atau deskripsi…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Cari produk"
        />
        <Select
          aria-label="Filter toko"
          value={storeFilter}
          onChange={(e) => setStoreFilter(e.target.value)}
        >
          <option value="all">Semua toko</option>
          {stores.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </div>

      {error && (
        <Alert tone="error" className="mt-6">
          {error}
        </Alert>
      )}

      {loading ? (
        <Spinner fullPage label="Memuat produk…" />
      ) : filtered.length === 0 ? (
        <Alert tone="info" className="mt-8">
          Tidak ada produk yang cocok dengan pencarian Anda.
        </Alert>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

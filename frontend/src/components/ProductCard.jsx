import { Link } from 'react-router-dom';
import Card from './ui/Card.jsx';
import Badge from './ui/Badge.jsx';
import ProductThumb from './ProductThumb.jsx';
import { Store } from './ui/Icons.jsx';
import { formatRupiah } from '../lib/format.js';

/** Kartu produk untuk katalog. Menonjolkan TOKO untuk menegaskan sifat multi-penjual. */
export default function ProductCard({ product }) {
  const lowStock = product.stock > 0 && product.stock <= 5;
  const out = product.stock <= 0;

  return (
    <Card hover className="group flex flex-col overflow-hidden">
      <Link to={`/produk/${product.id}`} className="block">
        <ProductThumb product={product} className="aspect-[4/3] w-full" />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Store className="h-3.5 w-3.5 text-brand-500" />
          <span className="truncate">{product.store?.name}</span>
        </div>
        <Link
          to={`/produk/${product.id}`}
          className="mt-1 line-clamp-2 font-semibold text-slate-900 hover:text-brand-700"
        >
          {product.name}
        </Link>
        <div className="mt-auto pt-3">
          <p className="text-lg font-bold text-brand-700">{formatRupiah(product.price)}</p>
          <div className="mt-1.5">
            {out ? (
              <Badge tone="rose">Stok habis</Badge>
            ) : lowStock ? (
              <Badge tone="amber">Sisa {product.stock}</Badge>
            ) : (
              <Badge tone="green">Stok {product.stock}</Badge>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

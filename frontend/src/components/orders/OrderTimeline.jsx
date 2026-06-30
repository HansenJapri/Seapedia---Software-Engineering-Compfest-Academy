import { formatDateTime } from '../../lib/format.js';
import { ORDER_FLOW } from '../../lib/orders.js';

/**
 * Timeline status pesanan + stempel waktu. Menampilkan riwayat aktual (statusHistory)
 * bila ada; bila status "Dikembalikan", ditandai khusus.
 */
export default function OrderTimeline({ statusHistory = [], currentStatus }) {
  const returned = currentStatus === 'Dikembalikan';

  // Peta status -> stempel waktu pertama dari riwayat.
  const reached = new Map();
  for (const h of statusHistory) {
    if (!reached.has(h.status)) reached.set(h.status, h.createdAt);
  }

  const steps = returned ? [...ORDER_FLOW.slice(0, 1), 'Dikembalikan'] : ORDER_FLOW;

  return (
    <ol className="relative space-y-5 pl-6">
      {steps.map((status, i) => {
        const done = reached.has(status);
        const isCurrent = status === currentStatus;
        return (
          <li key={status} className="relative">
            <span
              className={
                'absolute -left-6 top-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ' +
                (done ? (status === 'Dikembalikan' ? 'bg-rose-500' : 'bg-brand-600') : 'bg-slate-300')
              }
            />
            {i < steps.length - 1 && (
              <span
                className={
                  'absolute -left-[18px] top-4 h-full w-0.5 ' + (done ? 'bg-brand-200' : 'bg-slate-200')
                }
              />
            )}
            <p className={'text-sm font-medium ' + (isCurrent ? 'text-brand-700' : 'text-slate-700')}>
              {status}
              {isCurrent && <span className="ml-2 text-xs text-brand-500">• saat ini</span>}
            </p>
            <p className="text-xs text-slate-400">
              {done ? formatDateTime(reached.get(status)) : 'Menunggu'}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

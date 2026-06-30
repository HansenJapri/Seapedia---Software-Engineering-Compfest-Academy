import Badge from '../ui/Badge.jsx';
import { statusTone } from '../../lib/orders.js';

/** Badge status pesanan dengan warna sesuai tahap siklus hidup. */
export default function OrderStatusBadge({ status }) {
  return <Badge tone={statusTone(status)}>{status}</Badge>;
}

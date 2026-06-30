/** Penggabung className ringan (filter nilai falsy). Pengganti clsx untuk kebutuhan sederhana. */
export function cn(...parts) {
  return parts.filter(Boolean).join(' ');
}

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Mengatur posisi scroll saat navigasi: ke atas pada perubahan path,
 * atau ke elemen #anchor bila ada hash (mis. /#ulasan).
 */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

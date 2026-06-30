/**
 * Klien API terpusat untuk backend SEAPEDIA.
 *
 * Keputusan penting:
 *  - `credentials: 'include'` di SEMUA request agar cookie sesi httpOnly terkirim
 *    (otorisasi mengikuti peran aktif yang tersimpan di sesi server).
 *  - Semua respons memakai amplop `{ success, message?, data?, errors? }`.
 *    Jika `success === false` atau HTTP non-2xx, kita lempar `ApiError` yang membawa
 *    `errors` per-field untuk ditampilkan di formulir.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export class ApiError extends Error {
  constructor(message, { status = 0, errors = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors; // [{ field, reason }]
  }

  /** Ubah daftar error per-field menjadi map { field: reason } untuk formulir. */
  fieldErrors() {
    const map = {};
    for (const e of this.errors || []) {
      if (e && e.field) map[e.field] = e.reason;
    }
    return map;
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError(
      'Tidak dapat terhubung ke server. Pastikan backend berjalan di http://localhost:4000.',
      { status: 0 },
    );
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok || (payload && payload.success === false)) {
    throw new ApiError(payload?.message || `Permintaan gagal (${res.status}).`, {
      status: res.status,
      errors: payload?.errors,
    });
  }

  return payload;
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
};

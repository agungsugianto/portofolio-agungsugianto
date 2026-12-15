/**
 * Fungsi keamanan untuk data dari admin. SEMUA nilai dinamis yang masuk ke HTML
 * harus lewat `esc()`, dan semua URL lewat `mediaUrl()` / `httpsUrl()`.
 */

const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape teks agar aman disisipkan ke HTML. */
export const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => HTML_ENTITIES[ch]);

/** Pastikan nilai berupa array (data admin bisa kosong/salah tipe). */
export const asArray = value => (Array.isArray(value) ? value : []);

/** Path media yang diizinkan hanya `uploads/...`; selain itu dikosongkan. */
export function mediaUrl(path) {
  const p = String(path || '');
  return /^uploads\/[^"'<>\\]+$/.test(p) && !p.includes('..') ? encodeURI(p) : '';
}

/** Hanya tautan https:// yang diizinkan. */
export const httpsUrl = url => (/^https:\/\/\S+$/.test(String(url || '')) ? String(url) : '');

export const digitsOnly = value => String(value || '').replace(/\D/g, '');

/** Ganti {nama} di dalam teks dengan nilai dari `values`. */
export const fillTemplate = (text, values) => String(text).replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '');

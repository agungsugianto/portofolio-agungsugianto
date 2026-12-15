/**
 * Logo & tautan perusahaan, dikelola di admin (bagian "Logo perusahaan").
 * Sebuah perusahaan dikenali bila namanya mengandung salah satu kata kunci merek.
 */
import { esc, mediaUrl, asArray } from './safe.js';

/** Cari merek yang cocok dengan nama perusahaan; null bila tidak ada. */
export function findBrand(companyName, brands) {
  const name = String(companyName || '').toLowerCase();
  return (
    asArray(brands?.items).find(brand =>
      String(brand.keywords || brand.name || '')
        .toLowerCase()
        .split(',')
        .map(word => word.trim())
        .filter(Boolean)
        .some(word => name.includes(word)),
    ) || null
  );
}

/** Huruf awal nama perusahaan (tanpa awalan "PT") untuk logo cadangan. */
const initial = name => String(name || '?').replace(/^PT\s+/i, '').charAt(0);

/** Logo ukuran besar untuk kartu pengalaman. Memakai huruf awal bila belum ada logo. */
export function logoBadge(company, brand, ownLogo) {
  const src = mediaUrl(ownLogo) || mediaUrl(brand?.logo);
  if (!src) return `<span class="lg ini" aria-hidden="true">${esc(initial(company))}</span>`;
  return `<span class="lg"><img src="${esc(src)}" alt="" width="60" height="60"></span>`;
}

/** Logo mini untuk chip "Diterapkan di"; kosong bila merek tidak punya logo. */
export function logoMini(brand) {
  const src = mediaUrl(brand?.logo);
  return src ? `<span class="ml"><img src="${esc(src)}" alt="" width="18" height="18"></span>` : '';
}

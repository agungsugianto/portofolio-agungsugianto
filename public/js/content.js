/**
 * Memuat isi situs.
 *  - Normal      : data/content.json (dibuat dari panel admin).
 *  - Pratinjau   : /?preview=1 membaca draf dari sessionStorage (dikirim panel admin, belum disimpan).
 */
const isPreview = () => new URLSearchParams(location.search).get('preview') === '1';

export async function loadContent() {
  if (isPreview()) {
    const draft = JSON.parse(sessionStorage.getItem('draft'));
    if (!draft) throw new Error('Draf pratinjau tidak ditemukan');
    return draft;
  }
  const response = await fetch('data/content.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`Gagal memuat konten (${response.status})`);
  return response.json();
}

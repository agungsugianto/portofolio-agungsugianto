/** Status bersama panel admin. */
export const state = {
  content: null, // isi situs yang sedang diedit
  section: 'site', // menu yang aktif
  dirty: false, // ada perubahan yang belum disimpan
  openItems: {}, // item daftar yang sedang terbuka (agar tetap terbuka saat digambar ulang)
  redraw: () => {}, // diisi oleh app.js
};

export function refreshStatus() {
  const badge = document.getElementById('st');
  if (!badge) return;
  badge.textContent = state.dirty ? '● Belum disimpan' : '✓ Semua tersimpan';
  badge.className = state.dirty ? 'st dirty' : 'st';
}

export function markDirty() {
  state.dirty = true;
  refreshStatus();
}

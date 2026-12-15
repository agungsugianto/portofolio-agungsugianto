/**
 * Teks tetap yang BUKAN konten (label aksesibilitas pembaca layar dan pesan sebelum konten termuat).
 * Semua teks yang tampil di halaman dan bisa diganti ada di admin: bagian "Label & teks tombol".
 */
export const STRINGS = {
  loading: 'Memuat…',
  loadError: 'Konten gagal dimuat. Coba muat ulang halaman.',
  noScript: 'Aktifkan JavaScript untuk melihat portofolio ini.',
  themeAria: 'Ganti tema terang atau gelap',
  showPhotoAria: n => `Tampilkan foto ${n}`,
  photoAlt: 'Foto',
  openPhotoAria: alt => `Buka foto: ${alt}`,
  pageAria: n => `Halaman ${n}`,
  lightboxAria: 'Pratinjau foto',
  closeAria: 'Tutup',
  prevPhotoAria: 'Foto sebelumnya',
  nextPhotoAria: 'Foto berikutnya',
  galleryFallbackCategory: 'Lainnya',
  galleryFallbackAlt: (category, n) => `${category} – foto ${n}`,
};

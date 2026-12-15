/**
 * Kamus tampilan admin: judul menu, label kolom, dan template item baru.
 * Formulir dibuat otomatis dari struktur content.json; di sini hanya teks bantuannya.
 * Menambah kolom baru di content.json cukup menambahkan labelnya di FIELD_LABELS.
 */

/** Urutan menu: [kunci di content.json, ikon, judul, penjelasan]. */
export const SECTIONS = [
  ['site', '🪪', 'Situs & foto profil', 'Nama, deskripsi SEO, ikon tab, dan 3 foto kolase di header (foto 1 = foto profil Anda).'],
  ['hero', '🚀', 'Header (beranda)', 'Teks yang tampil paling atas di halaman.'],
  ['about', '👤', 'Tentang saya', 'Statistik, kartu spesialisasi, dan teks "Tentang saya".'],
  ['portfolio', '💼', 'Portfolio', 'Kartu portfolio beserta foto sampulnya.'],
  ['gallery', '🖼️', 'Galeri foto', 'Foto galeri (10 per halaman). Pakai "Unggah banyak file" untuk menambah cepat.'],
  ['docs', '📎', 'Dokumen & lampiran', 'Sertifikat, CV, dan berkas lain. Section "Dokumen" muncul otomatis bila diisi.'],
  ['education', '🎓', 'Pendidikan', 'Pendidikan dan sertifikasi.'],
  ['experience', '🏢', 'Pengalaman kerja', 'Riwayat pekerjaan, urut dari terbaru. Logo dan tautan perusahaan diambil dari menu "Logo perusahaan".'],
  ['brands', '🏷️', 'Logo perusahaan', 'Logo & situs web perusahaan. Dipakai otomatis di Pengalaman kerja dan kartu spesialisasi bila nama perusahaannya mengandung kata kunci.'],
  ['contact', '✉️', 'Kontak', 'Email, LinkedIn, dan WhatsApp untuk ikon kontak.'],
  ['footer', '🧾', 'Footer', 'Teks di bagian paling bawah halaman.'],
  ['ui', '🔤', 'Label & teks tombol', 'Teks tetap di halaman: nama menu, tombol tema, label galeri, footer, dll.'],
];

export const FIELD_LABELS = {
  // site
  name: 'Nama',
  favicon: 'Ikon tab browser (1 emoji)',
  photo: 'Foto 1 — foto profil Anda (file)',
  photo2: 'Foto 2 (file)',
  photo2_label: 'Label foto 2',
  photo3: 'Foto 3 (file)',
  photo3_label: 'Label foto 3',
  badge1: 'Badge 1 (di foto 1)',
  badge2: 'Badge 2 (di foto 1)',
  description: 'Deskripsi SEO',
  // umum
  visible: 'Tampilkan section ini',
  title: 'Judul',
  lead: 'Pengantar',
  desc: 'Deskripsi',
  text: 'Teks',
  icon: 'Ikon (emoji)',
  tag: 'Tag',
  items: 'Daftar',
  // hero
  status: 'Status',
  hi: 'Sapaan',
  first: 'Nama depan',
  last: 'Nama belakang',
  role: 'Peran',
  company: 'Perusahaan',
  sub: 'Deskripsi singkat',
  cta1: 'Tombol 1',
  cta2: 'Tombol 2',
  // about
  stats: 'Statistik',
  value: 'Angka (mis. 6+)',
  label: 'Keterangan',
  spec_title: 'Judul spesialisasi',
  spec_lead: 'Pengantar spesialisasi',
  specs: 'Kartu spesialisasi',
  big: 'Sorotan',
  big_label: 'Keterangan sorotan',
  color: 'Warna (blue/green/amber/violet)',
  chips: 'Keahlian',
  at: 'Diterapkan di (nama perusahaan)',
  contrib_title: 'Judul kontribusi',
  contrib: 'Teks kontribusi',
  connect_title: 'Judul "Mari terkoneksi"',
  // portfolio, galeri, dokumen
  img: 'Foto sampul (file)',
  src: 'Foto (file)',
  cat: 'Kategori',
  file: 'File lampiran (foto/PDF)',
  // pengalaman
  jobs: 'Pekerjaan',
  period: 'Periode',
  current: 'Pekerjaan saat ini',
  points: 'Poin tugas',
  url: 'Situs web (https://...)',
  logo: 'Logo (file, opsional bila sudah ada di "Logo perusahaan")',
  extra_icon: 'Ikon tambahan',
  extra_title: 'Judul pengalaman tambahan',
  extra_text: 'Teks pengalaman tambahan',
  // logo perusahaan
  keywords: 'Kata kunci pencocok (pisahkan dengan koma, mis. wz, wz technology)',
  // kontak & footer
  email: 'Email',
  linkedin: 'URL LinkedIn (https://...)',
  whatsapp: 'Nomor WhatsApp (628...)',
  location: 'Lokasi',
  owner: 'Nama di hak cipta',
  // label & teks tombol (ui)
  nav_home: 'Menu: Beranda',
  nav_about: 'Menu: Tentang saya',
  nav_portfolio: 'Menu: Portfolio',
  nav_gallery: 'Menu: Galeri',
  nav_docs: 'Menu: Dokumen',
  nav_education: 'Menu: Pendidikan',
  nav_experience: 'Menu: Pengalaman',
  nav_contact: 'Menu: Kontak',
  theme_button: 'Tombol ganti tema',
  photos_hint: 'Petunjuk di bawah foto hero',
  applied_at: 'Judul "Diterapkan di" (kartu spesialisasi)',
  badge_current: 'Lencana pekerjaan terbaru',
  doc_view_image: 'Tautan dokumen berupa foto',
  doc_view_file: 'Tautan dokumen berupa PDF/berkas',
  gallery_all: 'Galeri: filter "Semua"',
  gallery_prev: 'Galeri: tombol sebelumnya',
  gallery_next: 'Galeri: tombol lanjut',
  gallery_showing: 'Galeri: info halaman (pakai {from} {to} {total})',
  footer_links: 'Footer: judul kolom tautan',
  footer_contact: 'Footer: judul kolom kontak',
  footer_top: 'Footer: tautan kembali ke atas',
  footer_rights: 'Footer: kalimat hak cipta',
};

/** Template untuk tombol "+ Tambah". Kuncinya "<section>.<daftar>". */
export const ITEM_TEMPLATES = {
  'about.stats': { value: '', label: '' },
  'about.specs': { icon: '✨', title: '', desc: '', big: '', big_label: '', color: 'blue', chips: [], at: [] },
  'portfolio.items': { icon: '📁', title: '', desc: '', tag: '', img: '' },
  'gallery.items': { src: '', cat: '', title: '' },
  'docs.items': { title: '', desc: '', file: '' },
  'education.items': { icon: '🎓', title: '', desc: '' },
  'experience.jobs': { title: '', company: '', period: '', current: false, url: '', logo: '', points: [] },
  'brands.items': { name: '', keywords: '', logo: '', url: '' },
};

/** Daftar yang menyediakan "Unggah banyak file sekaligus". */
export const BULK_UPLOAD_LISTS = new Set(['gallery.items', 'docs.items']);

/** Kolom yang berisi path file -> tampil tombol unggah. */
export const FILE_FIELD = /(photo\d?|img|src|file|logo)$/;
export const IMAGE_PATH = /\.(jpe?g|png|webp|gif)$/i;

/** Teks yang menjadi judul ringkas sebuah item di daftar. */
export const itemTitle = item => item.title || item.name || item.value || item.src || item.file || '(kosong)';

# Website portofolio

Website portofolio dengan panel admin kecil. Node.js murni, **tanpa dependensi** (tidak perlu `npm install`).

**Semua yang tampil di halaman diisi dari panel admin** — teks, foto, logo perusahaan, nama menu, label tombol, sampai ikon tab. Tidak ada file JSON yang perlu diedit manual.

## Menjalankan

```
npm start
```

| Alamat | Fungsi |
| --- | --- |
| http://localhost:5500 | Website |
| http://localhost:5500/admin | Panel admin (pertama kali: buat password min. 10 karakter) |

Butuh Node.js 18 atau lebih baru. Mengganti port: `PORT=8080 npm start`.

## Memakai admin

1. Pilih bagian di menu kiri, ubah isinya, unggah foto/PDF lewat tombol **Unggah**.
2. Tekan **Preview** untuk melihat hasilnya (Desktop / HP) **sebelum** disimpan.
3. Tekan **Simpan** (atau Ctrl+S). Situs langsung ikut berubah.

Menu admin:

| Menu | Isi |
| --- | --- |
| Situs & foto profil | Nama, deskripsi SEO, ikon tab, 3 foto kolase hero |
| Header, Tentang saya, Portfolio, Galeri, Dokumen, Pendidikan, Pengalaman, Kontak, Footer | Isi tiap bagian halaman |
| **Logo perusahaan** | Logo + situs web tiap perusahaan. Dipakai otomatis di *Pengalaman kerja* dan kartu *Diterapkan di* bila nama perusahaannya mengandung **kata kunci** merek (mis. kata kunci `wz` cocok dengan "WZ Technology") |
| **Label & teks tombol** | Nama menu, tombol tema, label galeri, judul footer, kalimat hak cipta, dll. |

Tiap bagian (Portfolio, Galeri, Dokumen, Pendidikan, Pengalaman) punya kotak **Tampilkan section ini** untuk menyembunyikannya dari halaman dan menu. Galeri dan Dokumen juga otomatis hilang bila kosong.

## Struktur folder

```
server/      backend (config, auth, api, upload, static, content)
public/      situs publik: index.html, css/, js/ (ES module, satu file satu tugas)
admin/       panel admin (hanya dibuka dari komputer ini)
data/        default-content.json  → template NETRAL (aman di GitHub)
scripts/     build.js, check-repo.js, share-online.ps1
storage/     ⚠ DATA PRIBADI — otomatis dibuat, di-ignore git, jangan di-push
```

Isi `storage/`:

```
content.json   seluruh isi situs
uploads/       semua foto, logo, dan dokumen (nama acak)
admin.json     hash password admin
backups/       15 cadangan content.json terakhir (dibuat tiap simpan)
```

## Aman push ke GitHub

Semua data pribadi dan media ada di `storage/`, yang sudah ada di `.gitignore`. Repo hanya berisi kode dan template netral. `.gitignore` juga mengabaikan semua `*.jpg`, `*.png`, `*.pdf`, `*.zip`, `*.exe` sebagai jaring pengaman bila ada file yang salah tempat.

Sebelum push, jalankan:

```
git init
git add -A
npm run check:push
```

Perintah ini menampilkan daftar file yang akan ikut ter-commit dan **gagal** bila ada foto, dokumen, password, atau data pribadi. Setelah itu baru `git commit` dan `git push`.

> **Jangan upload folder lewat drag-and-drop di web GitHub** — cara itu mengabaikan `.gitignore`. Pakai `git`, GitHub Desktop, atau VS Code.

**Cadangkan `storage/` sendiri** (salin folder atau zip ke tempat aman). Karena tidak ada di GitHub, folder ini satu-satunya salinan data Anda. Memindah ke komputer lain: salin folder `storage/` ke dalam project.

Keamanan unggahan: tipe file dicek dari isinya, maks. 10 MB, nama diacak, dan **metadata foto (lokasi GPS, nama kamera) otomatis dibuang** untuk JPG dan PNG. Orientasi foto HP tetap dipertahankan. (Metadata di PDF dan WebP tidak dibersihkan.)

## Keamanan admin

- Password di-hash (scrypt), sesi HttpOnly + SameSite=Strict, anti-CSRF, login dibatasi 5x gagal / 15 menit.
- Admin **hanya bisa dibuka dari komputer yang menjalankan server** (akses lewat tunnel/internet ditolak). Untuk admin remote: `ADMIN_REMOTE=1 npm start` (pastikan HTTPS).
- Hanya `public/`, `admin/`, `storage/uploads/`, dan `storage/content.json` yang bisa dibaca dari web. `server/`, `scripts/`, `admin.json`, dan `backups/` tidak pernah terbuka.

## Hosting statis (Cloudflare Pages)

```
npm run build     # membuat dist/ (situs + isi + hanya foto yang terpakai)
npm run deploy    # build lalu deploy dengan wrangler
```

`dist/` tidak memuat admin, password, maupun foto yang tidak dipakai. Karena `dist/` dibuat dari `storage/` di laptop Anda, deploy dilakukan dari laptop (bukan dari GitHub). Header keamanan (`_headers`) dibuat otomatis dari konfigurasi yang sama dengan server lokal.

## Bagikan sementara lewat tautan publik (Windows)

Klik dua kali `Bagikan-Online.bat` (memakai Cloudflare Quick Tunnel; tautan berubah tiap dijalankan).

## Memperbarui dari versi sebelumnya

Di versi lama, isi ada di `data/content.json`, password di `private/admin.json`, dan foto di `assets/` + `uploads/`. Di versi ini semuanya satu tempat: `storage/`. Pindahkan `content.json` dan `admin.json` ke `storage/` serta foto ke `storage/uploads/`; kunci baru dilengkapi otomatis saat `npm start` tanpa menimpa isi Anda (cadangan dibuat di `storage/backups/`). Versi ini hanya membaca media dari `uploads/`, jadi path lama `assets/...` perlu diganti dengan mengunggah ulang lewat admin.

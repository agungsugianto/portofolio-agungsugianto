'use strict';
/**
 * Penyimpanan isi situs (storage/content.json).
 *  - Pertama kali dijalankan: disalin dari data/default-content.json (template netral).
 *  - Setiap start: kunci baru dari template dilengkapi otomatis TANPA menimpa isi Anda.
 *  - Setiap simpan: cadangan bertanda waktu dibuat di storage/backups/.
 */
const fs = require('fs');
const path = require('path');
const { DIRS, FILES, MAX_BACKUPS } = require('./config');

const isPlainObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));

/** Merek yang dulu tertanam di kode; dipakai untuk memigrasi isi lama yang belum punya `brands`. */
const LEGACY_BRANDS = [
  { name: 'WZ Technology', keywords: 'wz', logo: '', url: 'https://wz-technology.id' },
  { name: 'Ethix', keywords: 'ethix', logo: '', url: 'https://ethix.id' },
  { name: 'SiCepat', keywords: 'sicepat', logo: '', url: 'https://sicepat.com' },
  { name: 'Gaido', keywords: 'gaido', logo: '', url: 'https://gaido.co.id/id' },
];

/** Nilai kosong bertipe sama (untuk melengkapi kolom baru pada item lama tanpa mengarang isi). */
function emptyLike(value) {
  if (Array.isArray(value)) return [];
  if (typeof value === 'boolean') return false;
  if (typeof value === 'number') return 0;
  return '';
}

/**
 * Tambahkan kunci yang belum ada dari `defaults` ke `target`. Mengembalikan true bila ada perubahan.
 *  - Objek     : kunci baru disalin dari template.
 *  - Daftar    : isi daftar tidak diubah, tetapi tiap item dilengkapi kolom baru yang KOSONG
 *                (mis. kolom `url` & `logo` pada pekerjaan lama).
 */
function fillMissing(target, defaults) {
  let changed = false;
  for (const key of Object.keys(defaults)) {
    const have = target[key];
    const want = defaults[key];
    if (!(key in target)) {
      target[key] = JSON.parse(JSON.stringify(want));
      changed = true;
    } else if (isPlainObject(have) && isPlainObject(want)) {
      changed = fillMissing(have, want) || changed;
    } else if (Array.isArray(have) && Array.isArray(want) && isPlainObject(want[0])) {
      for (const item of have.filter(isPlainObject)) {
        for (const field of Object.keys(want[0])) {
          if (!(field in item)) {
            item[field] = emptyLike(want[0][field]);
            changed = true;
          }
        }
      }
    }
  }
  return changed;
}

function ensureDirs() {
  for (const dir of [DIRS.data, DIRS.uploads, DIRS.backups]) fs.mkdirSync(dir, { recursive: true });
}

function backup() {
  if (!fs.existsSync(FILES.content)) return;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  fs.copyFileSync(FILES.content, path.join(DIRS.backups, `content-${stamp}.json`));
  const old = fs.readdirSync(DIRS.backups).filter(f => /^content-.*\.json$/.test(f)).sort();
  for (const file of old.slice(0, Math.max(0, old.length - MAX_BACKUPS))) fs.rmSync(path.join(DIRS.backups, file));
}

function write(content) {
  const tmp = FILES.content + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(content, null, 2));
  fs.renameSync(tmp, FILES.content);
}

/** Siapkan storage/: buat folder, salin template bila perlu, dan lengkapi kunci baru. */
function init() {
  ensureDirs();
  const defaults = readJson(FILES.defaultContent);
  if (!fs.existsSync(FILES.content)) {
    write(defaults);
    return;
  }
  const content = readJson(FILES.content);
  let changed = false;
  if (!('brands' in content)) {
    content.brands = { items: LEGACY_BRANDS };
    changed = true;
  }
  changed = fillMissing(content, defaults) || changed;
  if (changed) {
    backup();
    write(content);
  }
}

/** Simpan isi baru dari admin (setelah divalidasi bentuknya oleh pemanggil). */
function save(content) {
  backup();
  write(content);
}

module.exports = { init, save };

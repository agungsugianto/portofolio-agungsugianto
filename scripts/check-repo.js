'use strict';
/**
 * Pengecek keamanan sebelum push ke GitHub:
 * menampilkan file yang AKAN ikut ter-commit dan gagal bila ada foto, dokumen, password, atau data pribadi.
 *
 *   npm run check:push
 */
const { execFileSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const RISKY_FOLDERS = ['storage/', 'uploads/', 'private/', 'dist/', 'bin/', 'node_modules/'];
const RISKY_EXTENSIONS = /\.(png|jpe?g|gif|webp|bmp|tiff?|heic|pdf|zip|rar|7z|exe|bak)$/i;
const RISKY_NAMES = /(^|\/)(admin\.json|content\.json|\.env(\..*)?)$/;

function filesGitWouldCommit() {
  try {
    const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' });
    return out.split('\n').filter(Boolean);
  } catch {
    console.error('Perintah ini harus dijalankan di dalam repo git (jalankan "git init" dulu) dan git harus terpasang.');
    process.exit(2);
  }
}

const reasonFor = file => {
  if (RISKY_FOLDERS.some(folder => file.startsWith(folder))) return 'folder privat/hasil build';
  if (RISKY_NAMES.test(file)) return 'berisi data pribadi/password';
  if (RISKY_EXTENSIONS.test(file)) return 'foto/dokumen/arsip';
  return null;
};

const files = filesGitWouldCommit();
const problems = files.map(file => [file, reasonFor(file)]).filter(([, reason]) => reason);

if (problems.length) {
  console.error('JANGAN push dulu. File berikut akan ikut ter-commit:\n');
  problems.forEach(([file, reason]) => console.error(`  ✗ ${file}  (${reason})`));
  console.error('\nTambahkan ke .gitignore, lalu "git rm --cached <file>" bila sudah pernah di-commit.');
  process.exit(1);
}
console.log(`Aman: ${files.length} file akan ikut ter-commit, tidak ada foto/dokumen/password/data pribadi.`);

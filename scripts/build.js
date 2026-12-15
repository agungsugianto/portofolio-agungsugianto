'use strict';
/**
 * Membuat folder dist/ untuk hosting statis (Cloudflare Pages).
 * Hanya berisi file publik: situs + isi (content.json) + foto yang benar-benar dipakai.
 * Admin, password, server, dan foto yang tidak terpakai TIDAK ikut.
 *
 *   npm run build
 */
const fs = require('fs');
const path = require('path');
const { DIRS, FILES, CSP, SECURITY_HEADERS } = require('../server/config');

const OUT = path.join(DIRS.root, 'dist');
const UPLOAD_PATH = /^uploads\/[^"'<>\\/]+$/;

/** Kumpulkan semua path "uploads/..." yang disebut di isi situs. */
function referencedUploads(node, found = new Set()) {
  if (typeof node === 'string' && UPLOAD_PATH.test(node)) found.add(node);
  else if (node && typeof node === 'object') Object.values(node).forEach(child => referencedUploads(child, found));
  return found;
}

function headersFile() {
  const security = Object.entries(SECURITY_HEADERS).map(([k, v]) => `  ${k}: ${v}`).join('\n');
  const csp = `  Content-Security-Policy: ${CSP}`;
  return [
    '/*', security,
    '/', csp,
    '/index.html', csp,
    '/uploads/*', '  Cache-Control: public, max-age=31536000, immutable',
    '',
  ].join('\n');
}

function build() {
  if (!fs.existsSync(FILES.content)) {
    console.error('storage/content.json belum ada. Jalankan "npm start" sekali, lalu isi lewat /admin.');
    process.exit(1);
  }
  const content = JSON.parse(fs.readFileSync(FILES.content, 'utf8'));

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.cpSync(DIRS.public, OUT, { recursive: true });
  fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'uploads'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'data', 'content.json'), JSON.stringify(content));
  fs.writeFileSync(path.join(OUT, '_headers'), headersFile());

  let copied = 0;
  for (const file of referencedUploads(content)) {
    const source = path.join(DIRS.data, file);
    if (!fs.existsSync(source)) {
      console.warn(`Peringatan: ${file} dipakai di isi situs tetapi file-nya tidak ada.`);
      continue;
    }
    fs.copyFileSync(source, path.join(OUT, file));
    copied++;
  }
  console.log(`dist/ siap di-deploy (${copied} file media terpakai).`);
}

build();

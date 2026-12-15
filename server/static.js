'use strict';
/**
 * Melayani file statis dari daftar folder yang diizinkan saja:
 *   /admin/*               -> admin/            (hanya dari komputer ini)
 *   /uploads/*             -> storage/uploads/
 *   /data/content.json     -> storage/content.json
 *   selain itu             -> public/
 * Folder lain (server/, storage/backups/, admin.json, dst.) tidak pernah bisa dibuka dari web.
 */
const fs = require('fs');
const path = require('path');
const { DIRS, FILES, MIME } = require('./config');
const { send, notFound } = require('./http');
const { isAllowed } = require('./api');

const IMMUTABLE = 'public, max-age=31536000, immutable'; // nama file unggahan acak & tidak pernah berubah
const MEDIA = /\.(png|jpe?g|gif|webp|pdf)$/;

/** Ubah URL menjadi path file di disk, atau null bila di luar folder yang diizinkan. */
function resolveFile(pathname) {
  if (pathname === '/admin' || pathname === '/admin/') pathname = '/admin/index.html';
  if (pathname === '/') pathname = '/index.html';
  if (pathname === '/data/content.json') return { file: FILES.content };

  const mounts = [
    ['/admin/', DIRS.admin, true],
    ['/uploads/', DIRS.uploads, false],
    ['/', DIRS.public, false],
  ];
  const [prefix, dir, adminOnly] = mounts.find(([p]) => pathname.startsWith(p));
  const file = path.resolve(dir, '.' + pathname.slice(prefix.length - 1).replace(/^\/+/, '/'));
  const relative = path.relative(dir, file);
  const escapes = relative.startsWith('..') || path.isAbsolute(relative);
  const hidden = relative.split(path.sep).some(part => part.startsWith('.'));
  if (escapes || hidden || pathname.includes('\0')) return null;
  return { file, adminOnly };
}

function serveStatic(req, res, pathname) {
  const target = resolveFile(pathname);
  if (!target || (target.adminOnly && !isAllowed(req))) return notFound(res);

  fs.readFile(target.file, (err, data) => {
    if (err) return notFound(res);
    const ext = path.extname(target.file).toLowerCase();
    const cache = target.file.startsWith(DIRS.uploads) ? IMMUTABLE : MEDIA.test(ext) ? 'public, max-age=86400' : 'no-store';
    send(res, 200, data, MIME[ext] || 'application/octet-stream', { 'Cache-Control': cache });
  });
}

module.exports = { serveStatic };

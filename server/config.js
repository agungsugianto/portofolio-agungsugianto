'use strict';
/**
 * Konfigurasi terpusat: lokasi folder, port, dan header keamanan.
 *
 * Semua data pribadi (isi situs, foto, hash password) disimpan di DATA_DIR
 * (default: folder `storage/`, sudah di-ignore oleh git).
 */
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'storage');

const DIRS = {
  root: ROOT,
  public: path.join(ROOT, 'public'),
  admin: path.join(ROOT, 'admin'),
  data: DATA_DIR,
  uploads: path.join(DATA_DIR, 'uploads'),
  backups: path.join(DATA_DIR, 'backups'),
};

const FILES = {
  content: path.join(DATA_DIR, 'content.json'),
  credentials: path.join(DATA_DIR, 'admin.json'),
  defaultContent: path.join(ROOT, 'data', 'default-content.json'),
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

/** Header keamanan yang sama dipakai server lokal dan file `_headers` (Cloudflare Pages). */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

module.exports = {
  ROOT,
  DIRS,
  FILES,
  MIME,
  CSP,
  SECURITY_HEADERS,
  PORT: Number(process.env.PORT) || 5500,
  HOST: process.env.HOST || '0.0.0.0',
  /** Izinkan panel admin dibuka dari jaringan/internet (pastikan memakai HTTPS). */
  ADMIN_REMOTE: process.env.ADMIN_REMOTE === '1',
  MAX_UPLOAD_BYTES: 10 * 1024 * 1024,
  MAX_CONTENT_BYTES: 2 * 1024 * 1024,
  MAX_BACKUPS: 15,
  SESSION_MS: 12 * 60 * 60 * 1000,
};

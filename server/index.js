'use strict';
/**
 * Server portofolio + backend admin, tanpa dependensi.
 *   npm start  ->  http://localhost:5500   (admin: /admin)
 */
const http = require('http');
const { PORT, HOST, DIRS } = require('./config');
const { json } = require('./http');
const { handleApi } = require('./api');
const { serveStatic } = require('./static');
const auth = require('./auth');
const content = require('./content');

content.init();

const server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const decoded = decodeURIComponent(pathname);
    if (decoded.startsWith('/api/')) return await handleApi(req, res, decoded);
    serveStatic(req, res, decoded);
  } catch {
    if (!res.headersSent) json(res, 400, { error: 'Permintaan tidak valid' });
  }
});

server.listen(PORT, HOST, () => {
  const hint = auth.isSetUp() ? '' : '   <- buka sekarang untuk membuat password';
  console.log(`Website : http://localhost:${PORT}`);
  console.log(`Admin   : http://localhost:${PORT}/admin${hint}`);
  console.log(`Data    : ${DIRS.data}  (privat, tidak ikut di-push ke GitHub)`);
});

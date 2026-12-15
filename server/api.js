'use strict';
/** Endpoint /api/* untuk panel admin. Hanya bisa diakses dari komputer ini (kecuali ADMIN_REMOTE=1). */
const { ADMIN_REMOTE, MAX_CONTENT_BYTES, MAX_UPLOAD_BYTES } = require('./config');
const { json, readBody, readJson, isLocalRequest, clientKey } = require('./http');
const auth = require('./auth');
const content = require('./content');
const { saveUpload } = require('./uploads');

const isAllowed = req => isLocalRequest(req) || ADMIN_REMOTE;

/** Permintaan yang mengubah data harus membawa header X-Admin dan berasal dari origin yang sama (anti-CSRF). */
function passesCsrf(req) {
  if (req.method === 'GET') return true;
  const origin = req.headers.origin;
  const sameOrigin = !origin || new URL(origin).host === req.headers.host;
  return req.headers['x-admin'] === '1' && sameOrigin;
}

/* ---------- handler ---------- */

const status = (req, res) => json(res, 200, { auth: auth.isAuthenticated(req), setup: !auth.isSetUp() });

async function setup(req, res) {
  if (auth.isSetUp() || !isLocalRequest(req)) return json(res, 403, { error: 'Ditolak' });
  const { password } = await readJson(req);
  if (!auth.isValidPassword(password)) return json(res, 400, { error: `Password minimal ${auth.MIN_PASSWORD} karakter` });
  auth.setPassword(password);
  json(res, 200, { ok: 1 }, auth.startSession(req));
}

async function login(req, res) {
  const key = clientKey(req);
  if (auth.isThrottled(key)) return json(res, 429, { error: 'Terlalu banyak percobaan. Coba lagi 15 menit.' });
  const { password } = await readJson(req);
  if (auth.checkPassword(password)) {
    auth.clearFailures(key);
    return json(res, 200, { ok: 1 }, auth.startSession(req));
  }
  auth.recordFailure(key);
  json(res, 401, { error: 'Password salah' });
}

const logout = (req, res) => json(res, 200, { ok: 1 }, auth.endSession(req));

async function changePassword(req, res) {
  const { old, pw } = await readJson(req);
  if (!auth.checkPassword(old) || !auth.isValidPassword(pw)) {
    return json(res, 400, { error: `Password lama salah atau password baru kurang dari ${auth.MIN_PASSWORD} karakter` });
  }
  auth.setPassword(pw);
  auth.endAllSessions();
  json(res, 200, { ok: 1 });
}

async function saveContent(req, res) {
  let data;
  try {
    data = JSON.parse((await readBody(req, MAX_CONTENT_BYTES)).toString());
  } catch {
    return json(res, 400, { error: 'JSON tidak valid' });
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json(res, 400, { error: 'Format salah' });
  content.save(data);
  json(res, 200, { ok: 1 });
}

async function upload(req, res) {
  const path = saveUpload(await readBody(req, MAX_UPLOAD_BYTES));
  if (!path) return json(res, 400, { error: 'Format harus JPG, PNG, WebP, GIF, atau PDF' });
  json(res, 200, { path });
}

/* ---------- tabel rute: [metode, path] -> { handler, login } ---------- */

const ROUTES = {
  'GET /api/me': { handler: status },
  'POST /api/setup': { handler: setup },
  'POST /api/login': { handler: login },
  'POST /api/logout': { handler: logout, login: true },
  'POST /api/password': { handler: changePassword, login: true },
  'PUT /api/content': { handler: saveContent, login: true },
  'POST /api/upload': { handler: upload, login: true },
};

async function handleApi(req, res, pathname) {
  if (!isAllowed(req)) return json(res, 404, { error: 'Tidak ditemukan' });
  if (!passesCsrf(req)) return json(res, 403, { error: 'Ditolak' });
  const route = ROUTES[`${req.method} ${pathname}`];
  if (!route) return json(res, 404, { error: 'Tidak ditemukan' });
  if (route.login && !auth.isAuthenticated(req)) return json(res, 401, { error: 'Belum masuk' });
  await route.handler(req, res);
}

module.exports = { handleApi, isAllowed };

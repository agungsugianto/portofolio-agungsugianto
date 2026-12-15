'use strict';
/** Helper HTTP kecil: kirim respons, baca body, parse cookie, deteksi koneksi lokal. */
const { CSP, SECURITY_HEADERS } = require('./config');

function send(res, status, body, type = 'application/json; charset=utf-8', extraHeaders = {}) {
  const headers = { 'Content-Type': type, 'Cache-Control': 'no-store', ...SECURITY_HEADERS, ...extraHeaders };
  if (!type.startsWith('application/pdf')) headers['Content-Security-Policy'] = CSP;
  res.writeHead(status, headers);
  res.end(body);
}

const json = (res, status, data, extraHeaders) => send(res, status, JSON.stringify(data), undefined, extraHeaders);
const notFound = res => send(res, 404, 'Not found', 'text/plain; charset=utf-8');

/** Baca seluruh body sebagai Buffer; batalkan bila melebihi `max` byte. */
function readBody(req, max) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > max) {
        reject(new Error('Terlalu besar'));
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJson(req, max = 4096) {
  try {
    return JSON.parse((await readBody(req, max)).toString() || '{}');
  } catch {
    return {};
  }
}

function parseCookies(req) {
  const jar = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) jar[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return jar;
}

const PROXY_HEADERS = ['x-forwarded-for', 'cf-connecting-ip', 'x-real-ip', 'forwarded'];
const LOOPBACK = /^(::1|127\.0\.0\.1|::ffff:127\.0\.0\.1)$/;

/** True hanya bila permintaan datang langsung dari komputer ini (bukan lewat tunnel/proxy). */
const isLocalRequest = req => LOOPBACK.test(req.socket.remoteAddress) && !PROXY_HEADERS.some(h => req.headers[h]);

function clientKey(req) {
  const forwarded = req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'];
  return String(forwarded || req.socket.remoteAddress || '').split(',')[0].trim();
}

module.exports = { send, json, notFound, readBody, readJson, parseCookies, isLocalRequest, clientKey };

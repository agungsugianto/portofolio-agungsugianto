'use strict';
/** Password admin (scrypt), sesi login, dan pembatasan percobaan login. */
const crypto = require('crypto');
const fs = require('fs');
const { FILES, SESSION_MS } = require('./config');
const { parseCookies } = require('./http');

const MIN_PASSWORD = 10;
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
const GLOBAL_MAX_FAILS = 25;

const sessions = new Map(); // sid -> kedaluwarsa (ms)
const fails = new Map(); // kunci klien -> { count, last }
const globalFails = { count: 0, last: 0 };

const hashPassword = (password, salt) => crypto.scryptSync(password, salt, 64);

function readCredentials() {
  try {
    return JSON.parse(fs.readFileSync(FILES.credentials, 'utf8'));
  } catch {
    return null;
  }
}

const isSetUp = () => readCredentials() !== null;
const isValidPassword = pw => typeof pw === 'string' && pw.length >= MIN_PASSWORD;

function setPassword(password) {
  const salt = crypto.randomBytes(16);
  const data = { salt: salt.toString('hex'), hash: hashPassword(password, salt).toString('hex') };
  fs.writeFileSync(FILES.credentials, JSON.stringify(data), { mode: 0o600 });
}

function checkPassword(password) {
  const creds = readCredentials();
  if (!creds || typeof password !== 'string') return false;
  const actual = hashPassword(password, Buffer.from(creds.salt, 'hex'));
  return crypto.timingSafeEqual(actual, Buffer.from(creds.hash, 'hex'));
}

/* ---------- sesi ---------- */

function startSession(req) {
  const sid = crypto.randomBytes(32).toString('hex');
  sessions.set(sid, Date.now() + SESSION_MS);
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  const maxAge = Math.floor(SESSION_MS / 1000);
  return { 'Set-Cookie': `sid=${sid}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}` };
}

function isAuthenticated(req) {
  const sid = parseCookies(req).sid;
  const expires = sid && sessions.get(sid);
  if (expires && expires > Date.now()) return true;
  if (sid) sessions.delete(sid);
  return false;
}

function endSession(req) {
  sessions.delete(parseCookies(req).sid);
  return { 'Set-Cookie': 'sid=; Max-Age=0; Path=/' };
}

const endAllSessions = () => sessions.clear();

/* ---------- pembatasan percobaan login ---------- */

const isRecent = state => Date.now() - state.last < LOCK_MS;

function isThrottled(key) {
  const own = fails.get(key);
  if (own && own.count >= MAX_FAILS && isRecent(own)) return true;
  // Batas global: mencegah brute force dengan memalsukan alamat IP.
  return globalFails.count >= GLOBAL_MAX_FAILS && isRecent(globalFails);
}

function recordFailure(key) {
  const own = fails.get(key);
  fails.set(key, { count: own && isRecent(own) ? own.count + 1 : 1, last: Date.now() });
  if (!isRecent(globalFails)) globalFails.count = 0;
  globalFails.count += 1;
  globalFails.last = Date.now();
}

function clearFailures(key) {
  fails.delete(key);
}

module.exports = {
  MIN_PASSWORD,
  isSetUp,
  isValidPassword,
  setPassword,
  checkPassword,
  startSession,
  isAuthenticated,
  endSession,
  endAllSessions,
  isThrottled,
  recordFailure,
  clearFailures,
};

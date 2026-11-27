import crypto from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..');
export const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

export function isServerlessEnv() {
  return (
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.LAMBDA_TASK_ROOT) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    ROOT_DIR.startsWith('/var/task')
  );
}

export function getPaths() {
  const dataDir = process.env.LUZZY_DATA_DIR
    ? path.resolve(process.env.LUZZY_DATA_DIR)
    : isServerlessEnv()
      ? path.join(os.tmpdir(), 'luzzy-store-data')
      : path.join(ROOT_DIR, 'data');
  const uploadsDir = path.join(dataDir, 'uploads');
  const storeFile = path.join(dataDir, 'store.json');
  return { dataDir, uploadsDir, storeFile };
}

export function getKvConfig() {
  let url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
  let token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

  if (!url || !token) {
    for (const [key, val] of Object.entries(process.env)) {
      if (!val) continue;
      if (!url && (key.endsWith('_REST_API_URL') || key.endsWith('_REDIS_REST_URL'))) {
        url = val;
      }
      if (!token && (key.endsWith('_REST_API_TOKEN') || key.endsWith('_REDIS_TOKEN') || key.endsWith('_REDIS_REST_TOKEN'))) {
        token = val;
      }
    }
  }

  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}

export const PORT = Number(process.env.PORT) || 3457;
export const DEFAULT_ADMIN_PASSWORD = process.env.LUZZY_ADMIN_PASSWORD || 'luzzy123';
export const SESSION_COOKIE_NAME = 'luzzy_admin_session';
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(keyHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createSessionToken(secret) {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + SESSION_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token, secret) {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed?.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

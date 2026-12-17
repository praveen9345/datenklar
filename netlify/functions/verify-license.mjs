// Server-side license verification (Netlify Function).
//
// License keys are HMAC-SHA256 signed with LICENSE_SIGNING_SECRET, which
// exists ONLY as a Netlify environment variable (and in the owner's shell
// when running scripts/generate-license.mjs). It is never shipped to the
// browser, so keys cannot be forged from the client bundle.
//
// Key format: TK1.<tier>.<expiryUnixSeconds>.<nonce>.<base64url-hmac>
// The HMAC covers "TK1.<tier>.<expiryUnixSeconds>.<nonce>".
//
// Responses never reveal why a key failed (no oracle for probing):
//   valid   -> 200 { valid: true, tier, expiry }
//   invalid -> 200 { valid: false }
//   unconfigured server -> 503 { valid: false, error: "licensing_not_configured" }
import { createHmac, timingSafeEqual } from 'node:crypto';

const KEY_RE = /^TK1\.(pro|team)\.(\d{10})\.([A-Za-z0-9_-]{8,32})\.([A-Za-z0-9_-]{43})$/;
const MAX_BODY_BYTES = 2048;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

function getSecret() {
  const fromNetlify = globalThis.Netlify?.env?.get?.('LICENSE_SIGNING_SECRET');
  return fromNetlify || process.env.LICENSE_SIGNING_SECRET || '';
}

export default async function verifyLicense(req) {
  if (req.method !== 'POST') return json(405, { valid: false });

  const secret = getSecret();
  if (!secret || secret.length < 32) {
    return json(503, { valid: false, error: 'licensing_not_configured' });
  }

  let raw;
  try {
    raw = await req.text();
  } catch {
    return json(400, { valid: false });
  }
  if (raw.length > MAX_BODY_BYTES) return json(413, { valid: false });

  let key = '';
  try {
    key = String(JSON.parse(raw)?.key ?? '').trim();
  } catch {
    return json(400, { valid: false });
  }

  const match = KEY_RE.exec(key);
  if (!match) return json(200, { valid: false });
  const [, tier, expiryStr, nonce, signature] = match;
  const expiry = Number(expiryStr);

  const expected = createHmac('sha256', secret)
    .update(`TK1.${tier}.${expiryStr}.${nonce}`)
    .digest();
  let provided;
  try {
    provided = Buffer.from(signature, 'base64url');
  } catch {
    return json(200, { valid: false });
  }
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return json(200, { valid: false });
  }
  if (!Number.isFinite(expiry) || expiry * 1000 <= Date.now()) {
    return json(200, { valid: false });
  }

  return json(200, { valid: true, tier, expiry: new Date(expiry * 1000).toISOString() });
}

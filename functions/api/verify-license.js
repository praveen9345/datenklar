// Server-side license verification (Cloudflare Pages Function).
// Port of netlify/functions/verify-license.mjs — same key format and logic.
//
// Keys are HMAC-SHA256 signed with LICENSE_SIGNING_SECRET, set ONLY as a
// Cloudflare Pages environment variable (and in the owner's shell when
// running scripts/generate-license.mjs). Never shipped to the browser.
// Key format: TK1.<tier>.<expiryUnixSeconds>.<nonce>.<base64url-hmac>
// Responses never reveal why a key failed:
//   valid -> 200 { valid:true, tier, expiry }  invalid -> 200 { valid:false }
//   unconfigured -> 503 { valid:false, error:"licensing_not_configured" }

const KEY_RE = /^TK1\.(pro|team)\.(\d{10})\.([A-Za-z0-9_-]{8,32})\.([A-Za-z0-9_-]{43})$/;
const MAX_BODY_BYTES = 2048;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

function base64UrlToBytes(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// Constant-time comparison (Workers also expose crypto.subtle.timingSafeEqual
// on some runtimes; this portable version avoids depending on it).
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function onRequestPost(context) {
  const secret = context.env?.LICENSE_SIGNING_SECRET || '';
  if (!secret || secret.length < 32) {
    return json(503, { valid: false, error: 'licensing_not_configured' });
  }
  let raw;
  try { raw = await context.request.text(); } catch { return json(400, { valid: false }); }
  if (raw.length > MAX_BODY_BYTES) return json(413, { valid: false });
  let key = '';
  try { key = String(JSON.parse(raw)?.key ?? '').trim(); } catch { return json(400, { valid: false }); }

  const match = KEY_RE.exec(key);
  if (!match) return json(200, { valid: false });
  const [, tier, expiryStr, nonce, signature] = match;
  const expiry = Number(expiryStr);

  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const expected = new Uint8Array(
    await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(`TK1.${tier}.${expiryStr}.${nonce}`))
  );
  let provided;
  try { provided = base64UrlToBytes(signature); } catch { return json(200, { valid: false }); }
  if (!timingSafeEqual(provided, expected)) return json(200, { valid: false });
  if (!Number.isFinite(expiry) || expiry * 1000 <= Date.now()) return json(200, { valid: false });

  return json(200, { valid: true, tier, expiry: new Date(expiry * 1000).toISOString() });
}

export function onRequest(context) {
  if (context.request.method === 'POST') return onRequestPost(context);
  return json(405, { valid: false });
}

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

async function verifyLicensePost(context) {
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


// Assessment enquiry intake (Cloudflare Pages Function).
// Replaces Netlify Forms. Receives the urlencoded form POST from
// AssessmentWizardPage and forwards it as JSON { type:"assessment", ... }
// to the existing Google Apps Script endpoint (same one as feedback, see
// src/config/telemetry.ts — keep the URL in sync, or override with the
// APPS_SCRIPT_EXEC_URL Pages environment variable).
//
// The Apps Script Code.gs must include the "assessment" handler
// (scripts/google-apps-script/Code.gs in this repo) and be redeployed.
// Until then the script answers unknown_event_type and this function
// returns 501, so the client shows its mailto fallback instead of
// pretending the enquiry was delivered. Fail-closed, no silent loss.

const DEFAULT_APPS_SCRIPT_EXEC_URL =
  'https://script.google.com/macros/s/AKfycbzAVqLBL4JRhpgOmRKcCuPTmvWOVxKygh1w6keEgntUvEIw9UtV4ULHJo66re2jxkLT/exec';
const MAX_BODY_BYTES_A = 32768;
const FIELDS = [
  'projectReference', 'goal', 'frequency', 'fileType', 'complexity',
  'suitabilityScore', 'recommendedPackage', 'companyName', 'contactPerson',
  'businessEmail', 'telephone', 'city', 'country', 'preferredLanguage',
  'preferredContactMethod', 'projectNote', 'assessmentSummaryJson',
];

function jsonA(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

async function assessmentPost(context) {
  let raw;
  try { raw = await context.request.text(); } catch { return jsonA(400, { ok: false }); }
  if (raw.length > MAX_BODY_BYTES_A) return jsonA(413, { ok: false });
  const params = new URLSearchParams(raw);

  // Honeypot: bots filling bot-field get a silent success, nothing forwarded.
  if ((params.get('bot-field') || '').trim() !== '') return jsonA(200, { ok: true, ignored: true });

  const fields = {};
  for (const f of FIELDS) fields[f] = (params.get(f) || '').slice(0, 8000);
  if (!fields.companyName.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.businessEmail.trim())) {
    return jsonA(400, { ok: false, error: 'invalid_fields' });
  }

  const endpoint = context.env?.APPS_SCRIPT_EXEC_URL || DEFAULT_APPS_SCRIPT_EXEC_URL;
  let upstream;
  try {
    upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        type: 'assessment',
        origin: 'https://tabklar.com',
        website: '',
        timestampIso: new Date().toISOString(),
        ...fields,
      }),
      redirect: 'follow',
    });
  } catch {
    return jsonA(501, { ok: false, error: 'assessment_backend_unreachable' });
  }
  let data = null;
  try { data = await upstream.json(); } catch { /* non-JSON = not configured */ }
  if (upstream.ok && data?.ok === true && data?.kind === 'assessment') {
    return jsonA(200, { ok: true });
  }
  return jsonA(501, { ok: false, error: 'assessment_backend_not_configured' });
}


export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const context = { request, env };
    if (url.pathname === '/api/verify-license') {
      if (request.method !== 'POST') return json(405, { valid: false });
      return verifyLicensePost(context);
    }
    if (url.pathname === '/api/assessment') {
      if (request.method !== 'POST') return jsonA(405, { ok: false });
      return assessmentPost(context);
    }
    return json(404, { ok: false, error: 'not_found' });
  }
};

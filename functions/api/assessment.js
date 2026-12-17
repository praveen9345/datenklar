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
const MAX_BODY_BYTES = 32768;
const FIELDS = [
  'projectReference', 'goal', 'frequency', 'fileType', 'complexity',
  'suitabilityScore', 'recommendedPackage', 'companyName', 'contactPerson',
  'businessEmail', 'telephone', 'city', 'country', 'preferredLanguage',
  'preferredContactMethod', 'projectNote', 'assessmentSummaryJson',
];

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

export async function onRequestPost(context) {
  let raw;
  try { raw = await context.request.text(); } catch { return json(400, { ok: false }); }
  if (raw.length > MAX_BODY_BYTES) return json(413, { ok: false });
  const params = new URLSearchParams(raw);

  // Honeypot: bots filling bot-field get a silent success, nothing forwarded.
  if ((params.get('bot-field') || '').trim() !== '') return json(200, { ok: true, ignored: true });

  const fields = {};
  for (const f of FIELDS) fields[f] = (params.get(f) || '').slice(0, 8000);
  if (!fields.companyName.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.businessEmail.trim())) {
    return json(400, { ok: false, error: 'invalid_fields' });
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
    return json(501, { ok: false, error: 'assessment_backend_unreachable' });
  }
  let data = null;
  try { data = await upstream.json(); } catch { /* non-JSON = not configured */ }
  if (upstream.ok && data?.ok === true && data?.kind === 'assessment') {
    return json(200, { ok: true });
  }
  return json(501, { ok: false, error: 'assessment_backend_not_configured' });
}

export function onRequest(context) {
  if (context.request.method === 'POST') return onRequestPost(context);
  return json(405, { ok: false });
}

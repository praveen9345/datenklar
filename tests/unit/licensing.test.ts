import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-ignore - plain .js Cloudflare Pages Function, exercised directly
import { onRequest } from '../../functions/api/verify-license.js';
import {
  activateLicense,
  clearActiveLicense,
  readActiveLicense,
  verifyLicenseKeyFormat,
  verifyStoredLicense,
} from '../../src/config/licensing';

const TEST_SECRET = 'test-only-secret-for-unit-tests-0123456789';

function signKey(tier: 'pro' | 'team', expirySec: number, secret = TEST_SECRET): string {
  const payload = `TK1.${tier}.${expirySec}.testnonce1`;
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

const future = () => Math.floor(Date.now() / 1000) + 365 * 24 * 3600;

const verifyLicense = (req: Request) =>
  onRequest({ request: req, env: { LICENSE_SIGNING_SECRET: process.env.LICENSE_SIGNING_SECRET } });

function post(key: string) {
  return new Request('https://tabklar.example/api/verify-license', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key }),
  });
}

describe('verify-license Pages Function (HMAC, server-side)', () => {
  beforeEach(() => {
    process.env.LICENSE_SIGNING_SECRET = TEST_SECRET;
  });
  afterEach(() => {
    delete process.env.LICENSE_SIGNING_SECRET;
  });

  it('accepts a correctly signed, unexpired key', async () => {
    const res = await verifyLicense(post(signKey('pro', future())));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.valid).toBe(true);
    expect(body.tier).toBe('pro');
    expect(Date.parse(body.expiry)).toBeGreaterThan(Date.now());
  });

  it('rejects forged, tampered, wrong-secret and expired keys without revealing why', async () => {
    const good = signKey('team', future());
    const tampered = good.replace('team', 'pro'); // tier escalation attempt
    const wrongSecret = signKey('team', future(), 'attacker-guessed-secret-0123456789ab');
    const expired = signKey('pro', Math.floor(Date.now() / 1000) - 60);
    for (const key of [tampered, wrongSecret, expired, 'TKPRO-TEST-2026-ABCD', 'garbage']) {
      const res = await verifyLicense(post(key));
      expect(await res.json()).toEqual({ valid: false });
    }
  });

  it('fails closed when the secret is not configured', async () => {
    delete process.env.LICENSE_SIGNING_SECRET;
    const res = await verifyLicense(post(signKey('pro', future())));
    expect(res.status).toBe(503);
    expect((await res.json()).valid).toBe(false);
  });

  it('rejects non-POST requests', async () => {
    const res = await verifyLicense(new Request('https://tabklar.example/api/verify-license'));
    expect(res.status).toBe(405);
  });
});

describe('client licensing (localStorage alone never grants a tier)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearActiveLicense();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    clearActiveLicense();
    window.localStorage.clear();
  });

  it('shape check accepts well-formed keys and rejects old offline format', () => {
    expect(verifyLicenseKeyFormat(signKey('pro', future()))).toMatchObject({ valid: true, tier: 'pro' });
    expect(verifyLicenseKeyFormat('TKPRO-TEST-2026-ABCD').valid).toBe(false);
    expect(verifyLicenseKeyFormat(signKey('pro', Math.floor(Date.now() / 1000) - 60)).valid).toBe(false);
  });

  it('forged localStorage records (v1 and v2) grant nothing', async () => {
    window.localStorage.setItem(
      'tabklar_license_v1',
      JSON.stringify({ tier: 'team', keyMasked: 'TKTEAM-••••-9001-XXXX', activatedAtIso: new Date().toISOString() })
    );
    window.localStorage.setItem(
      'tabklar_license_v2',
      JSON.stringify({
        key: signKey('team', future(), 'attacker-guessed-secret-0123456789ab'),
        tier: 'team',
        keyMasked: 'TK1.team.••••.xxxx',
        activatedAtIso: new Date().toISOString(),
        expiryIso: new Date(Date.now() + 86400000).toISOString(),
        serverVerifiedAtIso: new Date().toISOString(),
      })
    );
    expect(readActiveLicense()).toBeNull();
    // Server says invalid -> still nothing, and the forged record is dropped.
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ valid: false }), { status: 200 })));
    expect(await verifyStoredLicense()).toBeNull();
    expect(readActiveLicense()).toBeNull();
    expect(window.localStorage.getItem('tabklar_license_v2')).toBeNull();
    expect(window.localStorage.getItem('tabklar_license_v1')).toBeNull();
  });

  it('grants tier only after server confirmation, then caches for re-verification', async () => {
    const key = signKey('pro', future());
    const expiryIso = new Date(future() * 1000).toISOString();
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ valid: true, tier: 'pro', expiry: expiryIso }), { status: 200 })
    );
    vi.stubGlobal('fetch', fetchMock);

    const res = await activateLicense(key);
    expect(res.ok).toBe(true);
    expect(readActiveLicense()).toMatchObject({ tier: 'pro' });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/verify-license',
      expect.objectContaining({ method: 'POST' })
    );

    // New session: in-memory grant is gone until the server re-confirms.
    clearActiveLicense();
    expect(readActiveLicense()).toBeNull();
  });

  it('does not grant when the verification endpoint is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    const res = await activateLicense(signKey('pro', future()));
    expect(res.ok).toBe(false);
    expect(readActiveLicense()).toBeNull();
  });
});

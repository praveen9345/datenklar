import type { PaidPlanId } from './pricing';

/**
 * Server-verified licensing.
 *
 * Keys are HMAC-SHA256 signed on the server (netlify/functions/verify-license.mjs)
 * with a secret that never reaches the browser, so they cannot be forged from
 * the client bundle. This module contains NO key generator and NO signing
 * material — only a shape check plus a POST to the verification function.
 *
 * Trust model: localStorage alone NEVER grants a tier. The stored record only
 * holds the key so it can be re-verified with the server on every page load;
 * `readActiveLicense()` returns a tier solely from an in-memory state that the
 * server confirmed during this session. Editing localStorage therefore cannot
 * unlock anything. While FREE_LAUNCH_PROMO_ACTIVE is on, promo behaviour in
 * useLicenseState is unchanged regardless of license state.
 */

export interface ActiveLicenseState {
  tier: PaidPlanId;
  keyMasked: string;
  activatedAtIso: string;
  expiryIso: string;
  serverVerifiedAtIso: string;
}

interface StoredLicenseRecord {
  key: string;
  tier: PaidPlanId;
  keyMasked: string;
  activatedAtIso: string;
  expiryIso: string;
  serverVerifiedAtIso: string;
}

const STORAGE_KEY = 'tabklar_license_v2';
// Pre-2026-12 offline keys were forgeable; any v1 record is discarded, never honoured.
const LEGACY_STORAGE_KEY = 'tabklar_license_v1';
const VERIFY_ENDPOINT = '/.netlify/functions/verify-license';
const KEY_SHAPE_RE = /^TK1\.(pro|team)\.(\d{10})\.([A-Za-z0-9_-]{8,32})\.([A-Za-z0-9_-]{43})$/;

let sessionVerified: ActiveLicenseState | null = null;

/**
 * Shape check ONLY (format + tier + expiry in the future). This does not prove
 * authenticity — only the server can do that. `valid` means "well-formed".
 */
export function verifyLicenseKeyFormat(rawKey: string): { valid: boolean; tier?: PaidPlanId; normalized?: string } {
  const normalized = rawKey.trim().replace(/\s+/g, '');
  const match = KEY_SHAPE_RE.exec(normalized);
  if (!match) return { valid: false };
  const [, tier, expiryStr] = match;
  if (Number(expiryStr) * 1000 <= Date.now()) return { valid: false };
  return { valid: true, tier: tier as PaidPlanId, normalized };
}

function maskKey(normalized: string): string {
  const parts = normalized.split('.');
  if (parts.length !== 5) return 'TK1.••••';
  return `TK1.${parts[1]}.••••.${parts[4].slice(-4)}`;
}

function readStoredRecord(): StoredLicenseRecord | null {
  try {
    if (typeof window === 'undefined') return null;
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLicenseRecord>;
    if (
      typeof parsed.key === 'string' &&
      (parsed.tier === 'pro' || parsed.tier === 'team') &&
      typeof parsed.expiryIso === 'string' &&
      Date.parse(parsed.expiryIso) > Date.now()
    ) {
      return parsed as StoredLicenseRecord;
    }
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  } catch {
    return null;
  }
}

type VerifyOutcome =
  | { status: 'valid'; tier: PaidPlanId; expiryIso: string }
  | { status: 'invalid' }
  | { status: 'unreachable' };

async function verifyKeyWithServer(key: string): Promise<VerifyOutcome> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(VERIFY_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return { status: 'unreachable' };
    const data = (await res.json()) as { valid?: boolean; tier?: string; expiry?: string };
    if (data.valid === true && (data.tier === 'pro' || data.tier === 'team') && typeof data.expiry === 'string') {
      return { status: 'valid', tier: data.tier, expiryIso: data.expiry };
    }
    return { status: 'invalid' };
  } catch {
    return { status: 'unreachable' };
  }
}

function toState(record: StoredLicenseRecord): ActiveLicenseState {
  return {
    tier: record.tier,
    keyMasked: record.keyMasked,
    activatedAtIso: record.activatedAtIso,
    expiryIso: record.expiryIso,
    serverVerifiedAtIso: record.serverVerifiedAtIso,
  };
}

/** Tier granted in this session only if the server confirmed it. Never reads tier from storage. */
export function readActiveLicense(): ActiveLicenseState | null {
  if (sessionVerified && Date.parse(sessionVerified.expiryIso) > Date.now()) {
    return sessionVerified;
  }
  sessionVerified = null;
  return null;
}

/** Re-verify the stored key with the server (call on page load). Grants nothing offline. */
export async function verifyStoredLicense(): Promise<ActiveLicenseState | null> {
  const stored = readStoredRecord();
  if (!stored) {
    sessionVerified = null;
    return null;
  }
  const outcome = await verifyKeyWithServer(stored.key);
  if (outcome.status === 'valid') {
    const record: StoredLicenseRecord = {
      ...stored,
      tier: outcome.tier,
      expiryIso: outcome.expiryIso,
      serverVerifiedAtIso: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // ignore storage quota errors
    }
    sessionVerified = toState(record);
    return sessionVerified;
  }
  sessionVerified = null;
  if (outcome.status === 'invalid') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return null;
}

export async function activateLicense(
  rawKey: string
): Promise<{ ok: true; state: ActiveLicenseState } | { ok: false }> {
  const shape = verifyLicenseKeyFormat(rawKey);
  if (!shape.valid || !shape.normalized) return { ok: false };
  const outcome = await verifyKeyWithServer(shape.normalized);
  if (outcome.status !== 'valid') return { ok: false };
  const now = new Date().toISOString();
  const record: StoredLicenseRecord = {
    key: shape.normalized,
    tier: outcome.tier,
    keyMasked: maskKey(shape.normalized),
    activatedAtIso: now,
    expiryIso: outcome.expiryIso,
    serverVerifiedAtIso: now,
  };
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    }
  } catch {
    // ignore storage quota errors
  }
  sessionVerified = toState(record);
  return { ok: true, state: sessionVerified };
}

/** @deprecated Renamed: verification is server-side now, not offline. */
export const activateOfflineLicense = activateLicense;

export function clearActiveLicense(): void {
  sessionVerified = null;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

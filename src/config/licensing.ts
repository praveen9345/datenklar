import type { PaidPlanId } from './pricing';

export interface ActiveLicenseState {
  tier: PaidPlanId;
  keyMasked: string;
  activatedAtIso: string;
}

const STORAGE_KEY = 'tabklar_license_v1';
const TAG_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function computeCheckTag(payload: string): string {
  // Deterministic 32-bit FNV-1a checksum encoded as 4 unambiguous Base32 chars
  let hash = 0x811c9dc5;
  const salted = payload.startsWith('DK') ? `DK-LOCAL-V1:${payload}` : `TK-LOCAL-V1:${payload}`;
  for (let i = 0; i < salted.length; i += 1) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const unsigned = hash >>> 0;
  let tag = '';
  let val = unsigned;
  for (let i = 0; i < 4; i += 1) {
    tag += TAG_ALPHABET[val % TAG_ALPHABET.length];
    val = Math.floor(val / TAG_ALPHABET.length);
  }
  return tag;
}

/**
 * Generates an offline-verifiable Pro or Team license key in format:
 *   TKPRO-XXXX-XXXX-CCCC  or  TKTEAM-XXXX-XXXX-CCCC
 */
export function createOfflineLicenseKey(tier: PaidPlanId, bodySegmentA: string, bodySegmentB: string): string {
  const prefix = tier === 'team' ? 'TKTEAM' : 'TKPRO';
  const segA = bodySegmentA.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4).padEnd(4, 'X');
  const segB = bodySegmentB.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4).padEnd(4, 'X');
  const payload = `${prefix}-${segA}-${segB}`;
  const check = computeCheckTag(payload);
  return `${payload}-${check}`;
}

export function verifyLicenseKeyFormat(rawKey: string): { valid: boolean; tier?: PaidPlanId; normalized?: string } {
  const normalized = rawKey.trim().toUpperCase().replace(/\s+/g, '');
  const match = /^(TKPRO|TKTEAM|DKPRO|DKTEAM)-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{4})$/.exec(normalized);
  if (!match) {
    return { valid: false };
  }
  const [, prefix, segA, segB, check] = match;
  const expected = computeCheckTag(`${prefix}-${segA}-${segB}`);
  if (check !== expected) {
    return { valid: false };
  }
  return {
    valid: true,
    tier: prefix === 'TKTEAM' || prefix === 'DKTEAM' ? 'team' : 'pro',
    normalized,
  };
}

function maskKey(normalized: string): string {
  const parts = normalized.split('-');
  if (parts.length !== 4) return normalized;
  return `${parts[0]}-••••-${parts[2]}-${parts[3]}`;
}

export function readActiveLicense(): ActiveLicenseState | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveLicenseState>;
    if ((parsed.tier === 'pro' || parsed.tier === 'team') && typeof parsed.keyMasked === 'string') {
      return {
        tier: parsed.tier,
        keyMasked: parsed.keyMasked,
        activatedAtIso: typeof parsed.activatedAtIso === 'string' ? parsed.activatedAtIso : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function activateOfflineLicense(rawKey: string): { ok: true; state: ActiveLicenseState } | { ok: false } {
  const verified = verifyLicenseKeyFormat(rawKey);
  if (!verified.valid || !verified.tier || !verified.normalized) {
    return { ok: false };
  }
  const state: ActiveLicenseState = {
    tier: verified.tier,
    keyMasked: maskKey(verified.normalized),
    activatedAtIso: new Date().toISOString(),
  };
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage quota errors
  }
  return { ok: true, state };
}

export function clearActiveLicense(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

import type { SupportedLocale } from '../config/business';
import { getFeatureFlags } from '../config/featureFlags';
import {
  APPS_SCRIPT_EXEC_URL,
  FEEDBACK_COOLDOWN_MS,
  FEEDBACK_LOCAL_BACKUP_KEY,
  FEEDBACK_STATE_STORAGE_KEY,
  isValidAppsScriptUrl,
  type FeedbackCategory,
  type FeedbackSubmissionPayload,
  type FeedbackTool,
  type UsageAction,
  type UsageTool,
  type UsageTrackingPayload,
} from '../config/telemetry';

let endpointOverrideForTests: string | null = null;

export function setTelemetryEndpointForTests(url: string | null): void {
  endpointOverrideForTests = url;
}

export function getActiveTelemetryEndpoint(): string {
  const candidate = endpointOverrideForTests !== null ? endpointOverrideForTests : APPS_SCRIPT_EXEC_URL;
  return isValidAppsScriptUrl(candidate) ? candidate.trim() : '';
}

function createId(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    }
  } catch {
    // ignore
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

function getSafeOrigin(): string {
  try {
    if (typeof window !== 'undefined' && window.location?.origin) {
      return window.location.origin.slice(0, 160);
    }
  } catch {
    // ignore
  }
  return 'https://tabklar.com';
}

function getSafePagePath(): string {
  try {
    if (typeof window !== 'undefined' && window.location?.pathname) {
      return window.location.pathname.slice(0, 160);
    }
  } catch {
    // ignore
  }
  return '/';
}

export function buildUsageTrackingPayload(params: {
  tool: UsageTool;
  action: UsageAction;
  locale: SupportedLocale;
  isSample: boolean;
  scaleBucket: string;
}): UsageTrackingPayload {
  return {
    type: 'usage',
    eventId: createId('USE'),
    timestampIso: new Date().toISOString(),
    tool: params.tool,
    action: params.action,
    locale: params.locale,
    isSample: Boolean(params.isSample),
    scaleBucket: params.scaleBucket.slice(0, 40),
    origin: getSafeOrigin(),
    website: '',
  };
}

/**
 * Records a strictly anonymized successful-use event (export or e-invoice
 * validation) to Google Apps Script. Sends when the ENABLE_ANALYTICS
 * feature flag is on (default: on; VITE_ENABLE_ANALYTICS=false disables).
 * Payload is tool/action/locale/coarse scale bucket/sample flag only — never
 * file contents, filenames or personal data. Explicitly submitted user feedback
 * (submitUserFeedback) is a separate, user-initiated submission and is not
 * gated by this flag; both are disclosed in the privacy policy.
 * Uses `Content-Type: text/plain;charset=utf-8` + `mode: 'no-cors'` + `keepalive: true`
 * so browsers send a simple POST with zero CORS preflight issues and never block downloads.
 */
export async function trackSuccessfulUse(params: {
  tool: UsageTool;
  action: UsageAction;
  locale: SupportedLocale;
  isSample: boolean;
  scaleBucket: string;
}): Promise<{ delivered: boolean; payload: UsageTrackingPayload }> {
  const payload = buildUsageTrackingPayload(params);
  if (!getFeatureFlags().ENABLE_ANALYTICS) {
    return { delivered: false, payload };
  }
  const endpoint = getActiveTelemetryEndpoint();
  if (!endpoint || typeof fetch !== 'function') {
    return { delivered: false, payload };
  }

  try {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    return { delivered: true, payload };
  } catch {
    return { delivered: false, payload };
  }
}

export interface FeedbackInput {
  rating: number;
  tool: FeedbackTool;
  category: FeedbackCategory;
  message: string;
  replyEmail?: string;
  locale: SupportedLocale;
  website?: string;
}

export interface FeedbackSubmitResult {
  ok: boolean;
  feedbackId: string;
  delivery: 'apps_script' | 'local_fallback';
  errorCode?: 'invalid_message' | 'invalid_rating' | 'invalid_email';
}

export async function submitUserFeedback(input: FeedbackInput): Promise<FeedbackSubmitResult> {
  const rating = Math.round(Number(input.rating));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, feedbackId: '', delivery: 'local_fallback', errorCode: 'invalid_rating' };
  }

  const message = input.message.trim().slice(0, 2000);
  if (message.length < 3) {
    return { ok: false, feedbackId: '', delivery: 'local_fallback', errorCode: 'invalid_message' };
  }

  const replyEmail = (input.replyEmail || '').trim().slice(0, 160);
  if (replyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyEmail)) {
    return { ok: false, feedbackId: '', delivery: 'local_fallback', errorCode: 'invalid_email' };
  }

  const feedbackId = createId('FB');
  const payload: FeedbackSubmissionPayload = {
    type: 'feedback',
    feedbackId,
    timestampIso: new Date().toISOString(),
    rating,
    tool: input.tool,
    category: input.category,
    message,
    replyEmail,
    locale: input.locale,
    pagePath: getSafePagePath(),
    origin: getSafeOrigin(),
    website: (input.website || '').trim().slice(0, 120),
  };

  // Persist local receipt & set cooldown so auto-prompt won't re-ask after submission
  markFeedbackPromptHandled('submitted');

  const endpoint = getActiveTelemetryEndpoint();
  if (endpoint && typeof fetch === 'function') {
    try {
      await fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });
      return { ok: true, feedbackId, delivery: 'apps_script' };
    } catch {
      // Fall through cleanly to local fallback receipt if offline/blocked
    }
  }

  saveLocalFeedbackReceipt(payload);
  return { ok: true, feedbackId, delivery: 'local_fallback' };
}

interface StoredPromptState {
  status: 'submitted' | 'dismissed' | 'never';
  updatedAtMs: number;
}

export function shouldAutoOpenFeedbackPrompt(nowMs = Date.now()): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const raw = window.localStorage.getItem(FEEDBACK_STATE_STORAGE_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as Partial<StoredPromptState>;
    if (parsed.status === 'never') return false;
    if (typeof parsed.updatedAtMs === 'number') {
      return nowMs - parsed.updatedAtMs >= FEEDBACK_COOLDOWN_MS;
    }
    return true;
  } catch {
    return false;
  }
}

export function markFeedbackPromptHandled(status: 'submitted' | 'dismissed' | 'never', nowMs = Date.now()): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const record: StoredPromptState = { status, updatedAtMs: nowMs };
    window.localStorage.setItem(FEEDBACK_STATE_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // ignore storage errors
  }
}

function saveLocalFeedbackReceipt(payload: FeedbackSubmissionPayload): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const existingRaw = window.localStorage.getItem(FEEDBACK_LOCAL_BACKUP_KEY);
    const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
    const safeList = Array.isArray(existing) ? existing.slice(-9) : [];
    safeList.push({
      feedbackId: payload.feedbackId,
      timestampIso: payload.timestampIso,
      rating: payload.rating,
      tool: payload.tool,
      category: payload.category,
      locale: payload.locale,
    });
    window.localStorage.setItem(FEEDBACK_LOCAL_BACKUP_KEY, JSON.stringify(safeList));
  } catch {
    // ignore
  }
}

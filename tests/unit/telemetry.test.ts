import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  APPS_SCRIPT_EXEC_URL,
  FEEDBACK_COOLDOWN_MS,
  getPagesScaleBucket,
  getRowsScaleBucket,
  isValidAppsScriptUrl,
} from '../../src/config/telemetry';
import {
  buildUsageTrackingPayload,
  markFeedbackPromptHandled,
  setTelemetryEndpointForTests,
  shouldAutoOpenFeedbackPrompt,
  submitUserFeedback,
  trackSuccessfulUse,
} from '../../src/utils/telemetryClient';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('Google Apps Script Telemetry & Feedback Configuration', () => {
  beforeEach(() => {
    setTelemetryEndpointForTests(null);
    vi.restoreAllMocks();
    const storage = createMemoryStorage();
    vi.stubGlobal('window', {
      localStorage: storage,
      location: { origin: 'https://tabklar.com', pathname: '/de/werkzeug' },
    });
  });

  afterEach(() => {
    delete process.env.ENABLE_ANALYTICS;
    setTelemetryEndpointForTests(null);
    vi.unstubAllGlobals();
  });

  it('stores Apps Script config in build config and never in .env.example', () => {
    const envExample = fs.readFileSync(path.join(process.cwd(), '.env.example'), 'utf-8');
    expect(envExample).not.toContain('APPS_SCRIPT');
    expect(typeof APPS_SCRIPT_EXEC_URL).toBe('string');
    expect(isValidAppsScriptUrl(APPS_SCRIPT_EXEC_URL)).toBe(true);

    const gsPath = path.join(process.cwd(), 'scripts/google-apps-script/Code.gs');
    expect(fs.existsSync(gsPath)).toBe(true);
    const gsCode = fs.readFileSync(gsPath, 'utf-8');
    expect(gsCode).toContain('escapeSheetFormula_');
    expect(gsCode).toContain('LockService.getScriptLock()');
    expect(gsCode).toContain('Usage_Events');
    expect(gsCode).toContain('Feedback');
    expect(gsCode).toContain('Dashboard');
    expect(gsCode).toContain('sendTestSampleData');
    expect(gsCode).toContain('getTargetSpreadsheet_');
    expect(gsCode).toContain('gratis.webseite26@gmail.com');
    expect(gsCode).toContain("'cleanup', 'pdf', 'report', 'einvoice'");
    expect(gsCode).toContain("'export_xlsx', 'export_csv', 'export_recipe', 'validate'");
  });

  it('validates Google Apps Script Web App URLs strictly', () => {
    expect(isValidAppsScriptUrl('')).toBe(false);
    expect(
      isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycbxTestDeployment123/exec')
    ).toBe(true);
    expect(
      isValidAppsScriptUrl('http://script.google.com/macros/s/AKfycbxTestDeployment123/exec')
    ).toBe(false);
    expect(
      isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycbxTestDeployment123/dev')
    ).toBe(false);
    expect(
      isValidAppsScriptUrl('https://evil.example.com/macros/s/AKfycbxTest/exec')
    ).toBe(false);
  });

  it('buckets row and page scales cleanly without exposing raw counts', () => {
    expect(getRowsScaleBucket(0)).toBe('0-rows');
    expect(getRowsScaleBucket(42)).toBe('1-100-rows');
    expect(getRowsScaleBucket(500)).toBe('101-1000-rows');
    expect(getRowsScaleBucket(2500)).toBe('1001-10000-rows');
    expect(getRowsScaleBucket(25000)).toBe('10000plus-rows');

    expect(getPagesScaleBucket(0)).toBe('0-pages');
    expect(getPagesScaleBucket(3)).toBe('1-5-pages');
    expect(getPagesScaleBucket(12)).toBe('6-50-pages');
    expect(getPagesScaleBucket(120)).toBe('51plus-pages');
  });

  it('builds strictly anonymized usage payloads with zero PII or filenames', () => {
    const payload = buildUsageTrackingPayload({
      tool: 'cleanup',
      action: 'export_xlsx',
      locale: 'de-DE',
      isSample: false,
      scaleBucket: getRowsScaleBucket(450),
    });

    expect(Object.keys(payload).sort()).toEqual([
      'action',
      'eventId',
      'isSample',
      'locale',
      'origin',
      'scaleBucket',
      'timestampIso',
      'tool',
      'type',
      'website',
    ]);
    expect(payload.type).toBe('usage');
    expect(payload.eventId).toMatch(/^USE-/);
    expect(payload.scaleBucket).toBe('101-1000-rows');
    expect(payload.isSample).toBe(false);
    expect(payload.website).toBe('');

    const einvoicePayload = buildUsageTrackingPayload({
      tool: 'einvoice',
      action: 'validate',
      locale: 'de-DE',
      isSample: true,
      scaleBucket: getRowsScaleBucket(12),
    });
    expect(einvoicePayload.tool).toBe('einvoice');
    expect(einvoicePayload.action).toBe('validate');
  });

  it('sends CORS-simple text/plain POST to Google Apps Script when configured and no-ops when unset', async () => {
    const fetchSpy = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchSpy);
    setTelemetryEndpointForTests('');

    const unsetResult = await trackSuccessfulUse({
      tool: 'pdf',
      action: 'export_xlsx',
      locale: 'en-GB',
      isSample: true,
      scaleBucket: '1-5-pages',
    });
    expect(unsetResult.delivered).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();

    const testUrl = 'https://script.google.com/macros/s/AKfycbxTestDeploy999/exec';
    setTelemetryEndpointForTests(testUrl);

    // ENABLE_ANALYTICS defaults to ON: anonymous usage counter sends.
    process.env.ENABLE_ANALYTICS = 'false';
    const gatedResult = await trackSuccessfulUse({
      tool: 'report',
      action: 'export_xlsx',
      locale: 'de-DE',
      isSample: false,
      scaleBucket: '1001-10000-rows',
    });
    expect(gatedResult.delivered).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();

    delete process.env.ENABLE_ANALYTICS;

    const sentResult = await trackSuccessfulUse({
      tool: 'report',
      action: 'export_xlsx',
      locale: 'de-DE',
      isSample: false,
      scaleBucket: '1001-10000-rows',
    });

    expect(sentResult.delivered).toBe(true);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = fetchSpy.mock.calls[0];
    expect(calledUrl).toBe(testUrl);
    expect(init.method).toBe('POST');
    expect(init.mode).toBe('no-cors');
    expect(init.keepalive).toBe(true);
    expect(init.headers['Content-Type']).toBe('text/plain;charset=utf-8');
    const bodyParsed = JSON.parse(init.body as string);
    expect(bodyParsed.type).toBe('usage');
    expect(bodyParsed.tool).toBe('report');
    expect(bodyParsed.isSample).toBe(false);
  });

  it('validates user feedback inputs and delivers to Apps Script or saves local receipt fallback', async () => {
    const badRating = await submitUserFeedback({
      rating: 0,
      tool: 'cleanup',
      category: 'praise',
      message: 'Great tool',
      locale: 'de-DE',
    });
    expect(badRating.ok).toBe(false);
    expect(badRating.errorCode).toBe('invalid_rating');

    const badMessage = await submitUserFeedback({
      rating: 5,
      tool: 'cleanup',
      category: 'praise',
      message: 'hi',
      locale: 'de-DE',
    });
    expect(badMessage.ok).toBe(false);
    expect(badMessage.errorCode).toBe('invalid_message');

    const badEmail = await submitUserFeedback({
      rating: 4,
      tool: 'pdf',
      category: 'bug_or_format',
      message: 'Please support Sparkasse CAMT PDF layout.',
      replyEmail: 'not-an-email',
      locale: 'de-DE',
    });
    expect(badEmail.ok).toBe(false);
    expect(badEmail.errorCode).toBe('invalid_email');

    const fetchSpy = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchSpy);
    setTelemetryEndpointForTests('');

    const localRes = await submitUserFeedback({
      rating: 5,
      tool: 'report',
      category: 'feature_request',
      message: 'DATEV SKR04 mapping option would be helpful.',
      replyEmail: 'kontakt@firma.de',
      locale: 'de-DE',
    });
    expect(localRes.ok).toBe(true);
    expect(localRes.feedbackId).toMatch(/^FB-/);
    expect(localRes.delivery).toBe('local_fallback');

    const testUrl = 'https://script.google.com/macros/s/AKfycbxFeedbackDeploy/exec';
    setTelemetryEndpointForTests(testUrl);

    const remoteRes = await submitUserFeedback({
      rating: 5,
      tool: 'cleanup',
      category: 'praise',
      message: 'Shopify CSV DE export cleaned cleanly.',
      replyEmail: 'anna@shop.de',
      locale: 'de-DE',
    });
    expect(remoteRes.ok).toBe(true);
    expect(remoteRes.delivery).toBe('apps_script');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const parsedBody = JSON.parse(fetchSpy.mock.calls[0][1].body as string);
    expect(parsedBody.type).toBe('feedback');
    expect(parsedBody.rating).toBe(5);
    expect(parsedBody.tool).toBe('cleanup');
    expect(parsedBody.replyEmail).toBe('anna@shop.de');
  });

  it('enforces 14-day cooldown and permanent dismissal for post-export prompts', () => {
    const now = 1_760_000_000_000;
    expect(shouldAutoOpenFeedbackPrompt(now)).toBe(true);

    markFeedbackPromptHandled('dismissed', now);
    expect(shouldAutoOpenFeedbackPrompt(now + 1000)).toBe(false);
    expect(shouldAutoOpenFeedbackPrompt(now + FEEDBACK_COOLDOWN_MS - 1)).toBe(false);
    expect(shouldAutoOpenFeedbackPrompt(now + FEEDBACK_COOLDOWN_MS)).toBe(true);

    markFeedbackPromptHandled('never', now);
    expect(shouldAutoOpenFeedbackPrompt(now + FEEDBACK_COOLDOWN_MS * 100)).toBe(false);
  });
});

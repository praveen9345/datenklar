import type { SupportedLocale } from './business';

/**
 * Build-time Google Apps Script Web App endpoint (/exec).
 * Stored directly in the application build configuration (not in .env).
 * Paste your deployed Web App URL from `Deploy -> New deployment -> Web app` here:
 * Example: 'https://script.google.com/macros/s/AKfycb.../exec'
 *
 * Security notes:
 * - Sheet ID, admin email (gratis.webseite26@gmail.com), and origin allowlists live solely
 *   on Google's servers inside `scripts/google-apps-script/Code.gs` / Script Properties.
 * - Never send file contents, customer names, emails, or spreadsheet rows to this endpoint.
 */
export const APPS_SCRIPT_EXEC_URL =
  'https://script.google.com/macros/s/AKfycbzAVqLBL4JRhpgOmRKcCuPTmvWOVxKygh1w6keEgntUvEIw9UtV4ULHJo66re2jxkLT/exec';

export type UsageTool = 'cleanup' | 'pdf' | 'report' | 'einvoice';
export type UsageAction = 'export_xlsx' | 'export_csv' | 'export_recipe' | 'validate';
export type FeedbackTool = UsageTool | 'general';
export type FeedbackCategory = 'praise' | 'bug_or_format' | 'feature_request';

export const FEEDBACK_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
export const FEEDBACK_STATE_STORAGE_KEY = 'tabklar_feedback_prompt_state_v1';
export const FEEDBACK_LOCAL_BACKUP_KEY = 'tabklar_feedback_local_submissions_v1';

export function isValidAppsScriptUrl(url: string): boolean {
  const clean = url.trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.includes('/macros/s/') &&
      parsed.pathname.endsWith('/exec')
    );
  } catch {
    return false;
  }
}

export function getRowsScaleBucket(rowCount: number): string {
  if (!Number.isFinite(rowCount) || rowCount <= 0) return '0-rows';
  if (rowCount <= 100) return '1-100-rows';
  if (rowCount <= 1000) return '101-1000-rows';
  if (rowCount <= 10000) return '1001-10000-rows';
  return '10000plus-rows';
}

export function getPagesScaleBucket(pageCount: number): string {
  if (!Number.isFinite(pageCount) || pageCount <= 0) return '0-pages';
  if (pageCount <= 5) return '1-5-pages';
  if (pageCount <= 50) return '6-50-pages';
  return '51plus-pages';
}

export interface UsageTrackingPayload {
  type: 'usage';
  eventId: string;
  timestampIso: string;
  tool: UsageTool;
  action: UsageAction;
  locale: SupportedLocale;
  isSample: boolean;
  scaleBucket: string;
  origin: string;
  website: '';
}

export interface FeedbackSubmissionPayload {
  type: 'feedback';
  feedbackId: string;
  timestampIso: string;
  rating: number;
  tool: FeedbackTool;
  category: FeedbackCategory;
  message: string;
  replyEmail: string;
  locale: SupportedLocale;
  pagePath: string;
  origin: string;
  website: string;
}

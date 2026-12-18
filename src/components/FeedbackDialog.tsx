import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, MessageSquare, Star, X } from 'lucide-react';
import { CONTACT_RECIPIENT_EMAIL, type SupportedLocale } from '../config/business';
import type { FeedbackCategory, FeedbackTool } from '../config/telemetry';
import { useFeedbackDialog } from '../context/FeedbackContext';
import { markFeedbackPromptHandled, submitUserFeedback } from '../utils/telemetryClient';

interface FeedbackDialogProps {
  locale: SupportedLocale;
}

const TOOLS: readonly FeedbackTool[] = ['cleanup', 'pdf', 'report', 'einvoice', 'general'];
const CATEGORIES: readonly FeedbackCategory[] = ['praise', 'bug_or_format', 'feature_request'];
const RATING_KEYS = {
  1: 'feedback.ratingText.1',
  2: 'feedback.ratingText.2',
  3: 'feedback.ratingText.3',
  4: 'feedback.ratingText.4',
  5: 'feedback.ratingText.5',
} as const;

export function FeedbackDialog({ locale }: FeedbackDialogProps) {
  const { t } = useTranslation('common');
  const { isOpen, defaultTool, defaultRating, triggeredByExport, closeFeedback } = useFeedbackDialog();

  const [rating, setRating] = useState<number>(defaultRating);
  const [tool, setTool] = useState<FeedbackTool>(defaultTool);
  const [category, setCategory] = useState<FeedbackCategory>('praise');
  const [message, setMessage] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [dontAskAgain, setDontAskAgain] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    feedbackId: string;
    delivery: 'apps_script' | 'local_fallback';
  } | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTool(defaultTool);
      setRating(defaultRating);
      setErrorMsg(null);
      setSubmittedReceipt(null);
      setDontAskAgain(false);
      setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 10);
    }
  }, [isOpen, defaultTool, defaultRating]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (triggeredByExport && !submittedReceipt) {
          markFeedbackPromptHandled(dontAskAgain ? 'never' : 'dismissed');
        }
        closeFeedback();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([tabindex="-1"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, triggeredByExport, dontAskAgain, submittedReceipt, closeFeedback]);

  if (!isOpen) {
    return null;
  }

  const handleDismiss = () => {
    if (triggeredByExport && !submittedReceipt) {
      markFeedbackPromptHandled(dontAskAgain ? 'never' : 'dismissed');
    }
    closeFeedback();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await submitUserFeedback({
        rating,
        tool,
        category,
        message,
        replyEmail,
        locale,
        website: honeypot,
      });
      if (!result.ok) {
        if (result.errorCode === 'invalid_message') {
          setErrorMsg(t('feedback.errors.messageRequired'));
        } else if (result.errorCode === 'invalid_email') {
          setErrorMsg(t('feedback.errors.invalidEmail'));
        } else {
          setErrorMsg(t('feedback.errors.ratingRequired'));
        }
        return;
      }
      setSubmittedReceipt({ feedbackId: result.feedbackId, delivery: result.delivery });
      setMessage('');
      setReplyEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tabklar-feedback-title"
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{triggeredByExport ? t('feedback.postExportKicker') : t('feedback.kicker')}</span>
            </div>
            <h2 id="tabklar-feedback-title" className="text-lg sm:text-xl font-bold text-slate-950 text-balance">
              {t('feedback.title')}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleDismiss}
            aria-label={t('feedback.closeLabel')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-950 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submittedReceipt ? (
          <div className="py-6 space-y-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-950">{t('feedback.successTitle')}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{t('feedback.successBody')}</p>
                <p className="text-xs font-mono tabular-nums text-slate-600 pt-1">
                  {t('feedback.referenceLabel')} {submittedReceipt.feedbackId}
                </p>
                {submittedReceipt.delivery === 'local_fallback' && (
                  <p className="text-xs text-slate-600 pt-1">
                    {t('feedback.localFallbackHint', { email: CONTACT_RECIPIENT_EMAIL })}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={closeFeedback}
                className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('feedback.doneBtn')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="pt-4 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">{t('feedback.subtitle')}</p>

            {/* Hidden spam honeypot */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="tabklar-fb-website">Website</label>
              <input
                id="tabklar-fb-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {/* Star Rating */}
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-slate-800">{t('feedback.ratingLabel')}</legend>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const selected = rating >= value;
                  const exact = rating === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={t('feedback.starAria', { count: value })}
                      aria-pressed={exact}
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-300 bg-amber-50 text-amber-600'
                          : 'border-slate-200 bg-white text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Star className={`h-5 w-5 ${selected ? 'fill-amber-400' : ''}`} aria-hidden="true" />
                    </button>
                  );
                })}
                <span className="text-xs font-medium text-slate-600 tabular-nums ml-1">
                  {rating}/5 · {t(RATING_KEYS[(rating as 1 | 2 | 3 | 4 | 5) || 5])}
                </span>
              </div>
            </fieldset>

            {/* Tool & Category selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="tabklar-fb-tool" className="block text-xs font-semibold text-slate-800">
                  {t('feedback.toolLabel')}
                </label>
                <select
                  id="tabklar-fb-tool"
                  value={tool}
                  onChange={(e) => setTool(e.target.value as FeedbackTool)}
                  className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {TOOLS.map((key) => (
                    <option key={key} value={key}>
                      {t(`feedback.tools.${key}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="tabklar-fb-category" className="block text-xs font-semibold text-slate-800">
                  {t('feedback.categoryLabel')}
                </label>
                <select
                  id="tabklar-fb-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                  className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {CATEGORIES.map((key) => (
                    <option key={key} value={key}>
                      {t(`feedback.categories.${key}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Message */}
            <div className="space-y-1">
              <label htmlFor="tabklar-fb-message" className="block text-xs font-semibold text-slate-800">
                {t('feedback.messageLabel')}
              </label>
              <textarea
                id="tabklar-fb-message"
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('feedback.messagePlaceholder')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
              />
              <p className="text-xs text-slate-500">{t('feedback.privacyHint')}</p>
            </div>

            {/* Optional Reply Email */}
            <div className="space-y-1">
              <label htmlFor="tabklar-fb-email" className="block text-xs font-semibold text-slate-800">
                {t('feedback.emailLabel')}
              </label>
              <input
                id="tabklar-fb-email"
                type="email"
                maxLength={160}
                value={replyEmail}
                onChange={(e) => setReplyEmail(e.target.value)}
                placeholder={t('feedback.emailPlaceholder')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>

            {triggeredByExport && (
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={dontAskAgain}
                  onChange={(e) => setDontAskAgain(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <span>{t('feedback.dontAskAgainLabel')}</span>
              </label>
            )}

            {errorMsg && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDismiss}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('feedback.cancelBtn')}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {submitting ? t('feedback.sendingBtn') : t('feedback.submitBtn')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

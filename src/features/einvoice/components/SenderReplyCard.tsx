import React, { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy, Mail } from 'lucide-react';
import type { EInvoiceLocale, ValidationResult } from '../types';
import { buildSenderReply } from '../reports/senderReply';

/**
 * Copyable pre-written email to the invoice sender, shown only when
 * official errors exist. Generated locally from the in-memory result;
 * TabKlar sends nothing — the user copies, checks and sends it.
 */
export function SenderReplyCard({
  result,
  locale,
  showPreview = true,
}: {
  result: ValidationResult;
  locale: EInvoiceLocale;
  showPreview?: boolean;
}) {
  const { t } = useTranslation(['einvoiceValidation']);
  const reply = useMemo(
    () => buildSenderReply(result, locale, showPreview),
    [result, locale, showPreview]
  );
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  if (!reply) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(reply.fullText);
      } else if (textareaRef.current) {
        textareaRef.current.select();
        document.execCommand('copy');
      } else {
        throw new Error('clipboard unavailable');
      }
      setCopyState('copied');
    } catch {
      // Fallback: select the text so the user can copy manually.
      textareaRef.current?.select();
      setCopyState('failed');
    }
    window.setTimeout(() => setCopyState('idle'), 3000);
  };

  return (
    <section
      aria-labelledby="einvoice-sender-reply-heading"
      className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <h3
            id="einvoice-sender-reply-heading"
            className="text-base font-bold text-slate-950 flex items-center gap-2"
          >
            <Mail className="h-5 w-5 text-amber-800 shrink-0" aria-hidden="true" />
            <span>{t('einvoiceValidation:senderReply.heading')}</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {t('einvoiceValidation:senderReply.intro')}
          </p>
        </div>
        <button
          type="button"
          id="einvoice-copy-sender-reply"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer shrink-0"
        >
          {copyState === 'copied' ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {copyState === 'copied'
              ? t('einvoiceValidation:senderReply.copied')
              : t('einvoiceValidation:senderReply.copyButton')}
          </span>
        </button>
      </div>

      <label htmlFor="einvoice-sender-reply-text" className="sr-only">
        {t('einvoiceValidation:senderReply.textLabel')}
      </label>
      <textarea
        ref={textareaRef}
        id="einvoice-sender-reply-text"
        readOnly
        value={reply.fullText}
        rows={Math.min(16, Math.max(8, reply.fullText.split('\n').length))}
        className="w-full rounded-xl border border-amber-200 bg-white px-3.5 py-3 text-xs sm:text-sm leading-relaxed text-slate-900 font-sans"
      />
      <p role="status" aria-live="polite" className="text-xs font-medium text-slate-700">
        {copyState === 'copied'
          ? t('einvoiceValidation:senderReply.copiedHint')
          : copyState === 'failed'
            ? t('einvoiceValidation:senderReply.copyFailedHint')
            : t('einvoiceValidation:senderReply.localNote')}
      </p>
    </section>
  );
}

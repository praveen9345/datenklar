import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Info,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { EInvoiceLocale, ValidationClassification, ValidationResult } from '../types';
import { overallBookingDecision } from '../reports/bookingGuidance';

interface EInvoiceSummaryHeaderProps {
  result: ValidationResult;
  locale: EInvoiceLocale;
  summaryHeadingRef?: React.RefObject<HTMLDivElement | null>;
}

const CLASSIFICATION_STYLES: Record<
  ValidationClassification,
  { container: string; badge: string; icon: 'valid' | 'warn' | 'error' | 'shield' | 'info' }
> = {
  TECHNICALLY_VALID: {
    container: 'border-emerald-300 bg-emerald-50/70',
    badge: 'bg-emerald-800 text-white',
    icon: 'valid',
  },
  TECHNICALLY_VALID_WITH_WARNINGS: {
    container: 'border-amber-300 bg-amber-50/70',
    badge: 'bg-amber-800 text-white',
    icon: 'warn',
  },
  RECIPIENT_REQUIREMENTS_UNKNOWN: {
    container: 'border-blue-300 bg-blue-50/70',
    badge: 'bg-blue-800 text-white',
    icon: 'info',
  },
  TECHNICALLY_INVALID: {
    container: 'border-rose-300 bg-rose-50/70',
    badge: 'bg-rose-800 text-white',
    icon: 'error',
  },
  NOT_READY_FOR_AUTOMATED_ACCEPTANCE: {
    container: 'border-rose-300 bg-rose-50/70',
    badge: 'bg-rose-800 text-white',
    icon: 'error',
  },
  UNSUPPORTED_PROFILE: {
    container: 'border-slate-300 bg-slate-100',
    badge: 'bg-slate-800 text-white',
    icon: 'warn',
  },
  SECURITY_REJECTED: {
    container: 'border-rose-400 bg-rose-50',
    badge: 'bg-rose-900 text-white',
    icon: 'shield',
  },
};

function StatusIcon({ kind, label }: { kind: 'valid' | 'warn' | 'error' | 'shield' | 'info'; label: string }) {
  if (kind === 'valid') return <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" aria-label={label} />;
  if (kind === 'warn') return <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" aria-label={label} />;
  if (kind === 'shield') return <ShieldAlert className="h-5 w-5 text-rose-800 shrink-0" aria-label={label} />;
  if (kind === 'info') return <Info className="h-5 w-5 text-blue-700 shrink-0" aria-label={label} />;
  return <AlertOctagon className="h-5 w-5 text-rose-700 shrink-0" aria-label={label} />;
}

export function EInvoiceSummaryHeader({
  result,
  summaryHeadingRef,
}: EInvoiceSummaryHeaderProps) {
  const { t } = useTranslation(['einvoice', 'einvoiceValidation', 'einvoiceReports']);

  const style = CLASSIFICATION_STYLES[result.classification];
  const classLabel = t(`einvoiceValidation:classifications.${result.classification}`);
  const classMeaning = t(`einvoiceValidation:classificationMeanings.${result.classification}`);

  const profileLabel =
    result.detectedFormat.profile === 'XRECHNUNG'
      ? 'XRechnung 3.0'
      : result.detectedFormat.profile === 'EN16931'
        ? 'EN 16931'
        : result.detectedFormat.profile;

  const syntaxLabel =
    result.detectedFormat.syntax === 'UBL'
      ? result.detectedFormat.documentType === 'CREDIT_NOTE'
        ? 'UBL CreditNote 2.1'
        : 'UBL Invoice 2.1'
      : 'UN/CEFACT CII D16B';

  const docTypeLabel =
    result.detectedFormat.documentType === 'CREDIT_NOTE' ? 'CreditNote' : 'Invoice';

  return (
    <section
      aria-labelledby="einvoice-result-heading"
      className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${style.container}`}
    >
      <div
        ref={summaryHeadingRef}
        tabIndex={-1}
        className="focus:outline-none focus:ring-2 focus:ring-blue-600 rounded-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <StatusIcon kind={style.icon} label={classLabel} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                {t('einvoiceValidation:summary.resultHeading')}
              </p>
              <h2 id="einvoice-result-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
                {t('einvoiceValidation:summary.technicalResultLabel')} {classLabel}
              </h2>
            </div>
          </div>

          <span className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-bold ${style.badge}`}>
            {classLabel}
          </span>
        </div>

        <p className="mt-2.5 text-sm text-slate-800 leading-relaxed">{classMeaning}</p>
        <p
          role="status"
          className={`mt-2.5 rounded-lg border px-3 py-2 text-sm font-semibold ${
            overallBookingDecision([...result.officialFindings, ...result.plausibilityFindings]) === 'proceed'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : overallBookingDecision([...result.officialFindings, ...result.plausibilityFindings]) === 'wait'
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          {t(
            `einvoiceValidation:summary.bookingDecision.${overallBookingDecision([
              ...result.officialFindings,
              ...result.plausibilityFindings,
            ])}`
          )}
        </p>
      </div>

      {result.profileConflict && (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-950"
        >
          {t('einvoiceValidation:summary.profileConflictNotice', {
            selected: result.profileConflict.selectedProfile,
            detected: result.profileConflict.detectedProfile,
            effective: result.profileConflict.effectiveRuleProfile,
          })}
        </div>
      )}

      {/* Summary Metadata Grid */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 rounded-xl border border-slate-200/90 bg-white/95 p-4 text-xs">
        <div>
          <dt className="font-semibold text-slate-600">{t('einvoiceValidation:summary.profileLabel')}</dt>
          <dd className="font-bold text-slate-950 mt-0.5">
            {profileLabel} ({t('einvoiceValidation:summary.selectedTargetLabel')} {result.selectedProfile})
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-600">{t('einvoiceValidation:summary.syntaxLabel')}</dt>
          <dd className="font-bold text-slate-950 mt-0.5">
            {syntaxLabel} · {t('einvoiceValidation:summary.documentTypeLabel')} {docTypeLabel}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-600">{t('einvoiceValidation:summary.bundleLabel')}</dt>
          <dd className="font-bold text-slate-950 mt-0.5">
            {result.bundleManifest.bundleVersion} (XRechnung {result.bundleManifest.xrechnungVersion} · EN 16931{' '}
            {result.bundleManifest.cenSchematronVersion})
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-600">{t('einvoiceValidation:summary.timestampLabel')}</dt>
          <dd className="font-mono text-slate-900 mt-0.5">
            {result.validatedAtIso} ({result.durationMs} ms)
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-600">{t('einvoiceValidation:summary.checksumLabel')}</dt>
          <dd className="font-mono text-slate-800 break-all mt-0.5">{result.bundleManifest.sha256}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-600">{t('einvoiceValidation:summary.fileChecksumLabel')}</dt>
          <dd className="font-mono text-slate-800 break-all mt-0.5">{result.fileSha256}</dd>
        </div>
      </dl>

      {/* 4 Deterministic Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-xs font-semibold text-slate-600">{t('einvoiceValidation:counters.officialErrors')}</p>
          <p className="text-2xl font-extrabold tabular-nums text-rose-800 mt-1">
            {result.counts.officialErrors}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-xs font-semibold text-slate-600">{t('einvoiceValidation:counters.officialWarnings')}</p>
          <p className="text-2xl font-extrabold tabular-nums text-amber-800 mt-1">
            {result.counts.officialWarnings}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-xs font-semibold text-slate-600">{t('einvoiceValidation:counters.schemaErrors')}</p>
          <p className="text-2xl font-extrabold tabular-nums text-slate-900 mt-1">
            {result.counts.schemaErrors}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-xs font-semibold text-slate-600">{t('einvoiceValidation:counters.plausibilityNotices')}</p>
          <p className="text-2xl font-extrabold tabular-nums text-blue-800 mt-1">
            {result.counts.plausibilityErrors +
              result.counts.plausibilityWarnings +
              result.counts.plausibilityInformation}
          </p>
        </div>
      </div>

      {/* Explicit Local Processing & Limitation Notice */}
      <div className="rounded-xl border border-slate-200 bg-white/90 p-3.5 text-xs text-slate-700 space-y-1.5">
        <p className="font-semibold text-emerald-800 inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('einvoice:workspace.localIndicator')}</span>
        </p>
        <p className="text-slate-700">
          <ShieldCheck className="h-3.5 w-3.5 inline mr-1.5 text-blue-700 align-text-bottom" aria-hidden="true" />
          {t('einvoiceReports:limitationNotice')}
        </p>
        <p className="text-slate-600">{t('einvoiceValidation:summary.recipientNote')}</p>
      </div>
    </section>
  );
}

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import type { EInvoiceLocale, FindingSeverity, RuleFinding } from '../types';
import { EInvoiceQuotaGate } from './EInvoiceQuotaGate';
import { bookingDecisionForFinding } from '../reports/bookingGuidance';

export interface IndexedRuleFinding {
  key: string;
  finding: RuleFinding;
}

interface FindingsListProps {
  findings: IndexedRuleFinding[];
  bundleVersion: string;
  correctedKeys: Set<string>;
  onToggleCorrected: (key: string) => void;
  defaultExpanded?: boolean;
  canViewCorrectionGuides?: boolean;
  onUnlockProRequested?: () => void;
  locale?: EInvoiceLocale;
}

type FindingsFilter = 'all' | 'official' | 'plausibility';

const SEVERITY_BADGE_STYLES: Record<FindingSeverity, string> = {
  fatal: 'bg-rose-800 text-white',
  error: 'bg-rose-100 text-rose-900 border border-rose-300',
  warning: 'bg-amber-100 text-amber-900 border border-amber-300',
  information: 'bg-blue-100 text-blue-900 border border-blue-200',
};

export function FindingsList({
  findings,
  correctedKeys,
  onToggleCorrected,
  defaultExpanded = false,
  canViewCorrectionGuides = true,
  onUnlockProRequested,
  locale,
}: FindingsListProps) {
  const { t, i18n } = useTranslation('einvoiceValidation');
  const resolvedLocale: EInvoiceLocale =
    locale ?? (i18n.language === 'en-GB' ? 'en-GB' : 'de-DE');

  const [filter, setFilter] = useState<FindingsFilter>('all');
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() =>
    defaultExpanded ? new Set(findings.map((f) => f.key)) : new Set()
  );

  const filtered = useMemo(() => {
    if (filter === 'official') {
      return findings.filter((item) => item.finding.official && item.finding.source !== 'TABKLAR');
    }
    if (filter === 'plausibility') {
      return findings.filter((item) => !item.finding.official || item.finding.source === 'TABKLAR');
    }
    return findings;
  }, [findings, filter]);

  const toggleExpanded = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base font-bold text-slate-950">{t('findings.heading')}</h3>

        <div
          role="group"
          aria-label={t('findings.heading')}
          className="inline-flex flex-wrap items-center rounded-lg border border-slate-200 bg-slate-50 p-1 gap-1"
        >
          {(
            [
              { id: 'all', labelKey: 'findings.filterAll' },
              { id: 'official', labelKey: 'findings.filterOfficial' },
              { id: 'plausibility', labelKey: 'findings.filterPlausibility' },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white hover:text-slate-950'
                }`}
              >
                {t(item.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          {t('findings.empty')}
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map(({ key, finding }) => {
            const isExpanded = defaultExpanded || expandedKeys.has(key);
            const isCorrected = correctedKeys.has(key);
            const guide = finding.correctionGuide;
            const bts =
              guide && guide.businessTerms.length > 0
                ? guide.businessTerms
                : finding.businessTerms;

            return (
              <li
                key={key}
                className={`rounded-xl border p-4 space-y-3 transition-colors ${
                  isCorrected
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono font-bold text-white">
                      {finding.ruleId}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-bold uppercase ${SEVERITY_BADGE_STYLES[finding.severity]}`}
                    >
                      {finding.severity}
                    </span>
                    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-semibold text-slate-700">
                      {finding.source}
                    </span>
                    {bts.length > 0 && (
                      <span className="font-mono text-slate-600">
                        {bts.join(', ')}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCorrected(key)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        isCorrected
                          ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                          : 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                      }`}
                    >
                      {isCorrected ? (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('findings.unmarkCorrected')}</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('findings.markCorrected')}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleExpanded(key)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('findings.hideDetails')}</span>
                        </>
                      ) : (
                        <>
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('findings.showDetails')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-900 leading-relaxed">{finding.message}</p>

                <p
                  role="status"
                  className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                    bookingDecisionForFinding(finding) === 'proceed'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : bookingDecisionForFinding(finding) === 'wait'
                        ? 'border-amber-300 bg-amber-50 text-amber-950'
                        : 'border-rose-300 bg-rose-50 text-rose-950'
                  }`}
                >
                  {t('findings.bookingLabel')}: {t(`findings.booking.${bookingDecisionForFinding(finding)}`)}
                </p>

                {isExpanded && (
                  <div className="pt-3 border-t border-slate-200 space-y-3 text-xs sm:text-sm">
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                      <div>
                        <dt className="font-semibold text-slate-600">{t('findings.locationLabel')}</dt>
                        <dd className="font-mono text-slate-900 break-all mt-0.5">
                          {finding.location || '-'}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-600">
                          {t('findings.businessTermsLabel')}
                        </dt>
                        <dd className="font-mono text-slate-900 mt-0.5">
                          {bts.length > 0 ? bts.join(', ') : '-'}
                        </dd>
                      </div>
                      {finding.testExpression && (
                        <div className="md:col-span-2">
                          <dt className="font-semibold text-slate-600">
                            {t('findings.testExprLabel')}
                          </dt>
                          <dd className="font-mono text-slate-700 break-all mt-0.5">
                            {finding.testExpression}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {guide ? (
                      <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
                        <h4 className="text-sm font-bold text-slate-950">
                          {guide.title}
                          {guide.businessTerms.length > 0
                            ? ` (${guide.businessTerms.join(', ')})`
                            : ''}
                        </h4>

                        {canViewCorrectionGuides ? (
                          <div className="space-y-2.5 text-xs sm:text-sm text-slate-800">
                            <div>
                              <p className="font-semibold text-slate-900">
                                {t('findings.guidePlainLabel')}
                              </p>
                              <p className="mt-0.5 leading-relaxed">{guide.plainSummary}</p>
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {t('findings.guideMeaningLabel')}
                              </p>
                              <p className="mt-0.5 leading-relaxed">{guide.meaning}</p>
                            </div>

                            {guide.likelyCauses.length > 0 && (
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {t('findings.guideCausesLabel')}
                                </p>
                                <ul className="list-disc pl-5 mt-1 space-y-1">
                                  {guide.likelyCauses.map((cause) => (
                                    <li key={cause}>{cause}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {guide.correctionSteps.length > 0 && (
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {t('findings.guideStepsLabel')}
                                </p>
                                <ol className="list-decimal pl-5 mt-1 space-y-1">
                                  {guide.correctionSteps.map((step) => (
                                    <li key={step}>{step}</li>
                                  ))}
                                </ol>
                              </div>
                            )}

                            {guide.documentationLinks.length > 0 && (
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {t('findings.guideDocsLabel')}
                                </p>
                                <p className="font-mono text-xs text-slate-600 break-all mt-0.5">
                                  {guide.documentationLinks.join(' · ')}
                                </p>
                              </div>
                            )}

                            <p className="text-xs text-slate-600">
                              {t('findings.guideReviewedLabel')}: {guide.reviewedDate}
                            </p>
                          </div>
                        ) : (
                          <EInvoiceQuotaGate
                            locale={resolvedLocale}
                            exceededMetric="correctionGuides"
                            onUnlocked={onUnlockProRequested}
                          />
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-600">{t('findings.noGuideAvailable')}</p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

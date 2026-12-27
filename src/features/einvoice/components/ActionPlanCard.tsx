import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardCheck } from 'lucide-react';
import type { EInvoiceLocale, ValidationResult } from '../types';
import { buildActionPlan } from '../reports/actionPlan';
import { officialErrorFindings } from '../reports/senderReply';

/** What is wrong -> who corrects -> re-check -> release (2026-12-27).
 * PDF/XML discrepancy is shown separately from formal validation errors. */
export function ActionPlanCard({ result }: { result: ValidationResult; locale: EInvoiceLocale }) {
  const { t } = useTranslation(['einvoiceValidation']);
  const errors = useMemo(() => officialErrorFindings(result), [result]);
  const groups = useMemo(() => buildActionPlan(result), [result]);
  const isCii = result.detectedFormat?.syntax === 'CII';
  const formal = (result.plausibilityFindings || []).filter((f) => f.ruleId.startsWith('TK-FC-'));
  if (errors.length === 0 && !isCii && formal.length === 0) return null;
  const codes = errors.map((f) => f.ruleId).join(', ');
  return (
    <section aria-labelledby="einvoice-action-plan-heading" className="rounded-2xl border border-blue-300 bg-blue-50 p-4 sm:p-5 space-y-3">
      <h3 id="einvoice-action-plan-heading" className="text-base font-bold text-slate-950 flex items-center gap-2">
        <ClipboardCheck className="h-5 w-5 text-blue-800 shrink-0" aria-hidden="true" />
        <span>{t('einvoiceValidation:actionPlan.heading')}</span>
      </h3>
      {errors.length > 0 && (
        <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-slate-800 leading-relaxed">
          <li><strong>{t('einvoiceValidation:actionPlan.stepWrong')}</strong> {t('einvoiceValidation:actionPlan.wrongText', { count: errors.length, codes })}</li>
          <li><strong>{t('einvoiceValidation:actionPlan.stepWho')}</strong> {t('einvoiceValidation:actionPlan.whoText')}</li>
          <li><strong>{t('einvoiceValidation:actionPlan.stepRecheck')}</strong> {t('einvoiceValidation:actionPlan.recheckText')}</li>
          <li><strong>{t('einvoiceValidation:actionPlan.stepRelease')}</strong> {t('einvoiceValidation:actionPlan.releaseText')}</li>
        </ol>
      )}
      {groups.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs sm:text-sm font-bold text-slate-950">{t('einvoiceValidation:actionPlan.byTypeHeading')}</p>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
            {groups.map((g) => (
              <li key={g.category}><strong>{g.ruleIds.join(', ')}:</strong> {t(`einvoiceValidation:actionPlan.types.${g.category}`)}</li>
            ))}
          </ul>
        </div>
      )}
      {formal.length > 0 && (
        <div className="rounded-xl border border-amber-400 bg-amber-50 p-3.5 text-xs sm:text-sm text-slate-900 leading-relaxed">
          <p className="font-bold">{t('einvoiceValidation:actionPlan.formalHeading')}</p>
          <p>{t('einvoiceValidation:actionPlan.formalText')}</p>
          <ul className="list-disc pl-5 mt-1.5 space-y-1">
            {formal.map((f) => (<li key={f.ruleId}><strong>{f.ruleId} ({f.businessTerms.join(', ')}):</strong> {f.message}</li>))}
          </ul>
        </div>
      )}
      <div className="rounded-xl border border-slate-300 bg-white p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
        <p className="font-bold text-slate-950">{t('einvoiceValidation:actionPlan.pdfXmlHeading')}</p>
        <p>{t('einvoiceValidation:actionPlan.pdfXmlText')}</p>
      </div>
    </section>
  );
}

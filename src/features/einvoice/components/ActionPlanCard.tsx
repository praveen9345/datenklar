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
  const pdfXml = result.pdfXmlComparison || [];
  const pdfXmlDiffers = pdfXml.some((c) => c.status === 'differs');
  const pdfXmlHardStop = pdfXml.some((c) => c.severity === 'hard-stop');
  const pdfXmlWarningOnly = pdfXmlDiffers && !pdfXmlHardStop;
  if (errors.length === 0 && !isCii && formal.length === 0 && pdfXml.length === 0) return null;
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
        {pdfXml.length > 0 && (
          <ul className="list-disc pl-5 mt-1.5 space-y-1">
            {pdfXml.map((c) => (
              <li key={c.field}>
                <strong>{t(`einvoiceValidation:actionPlan.pdfXmlFields.${c.field}`)}:</strong>{' '}
                {c.status === 'match' && t('einvoiceValidation:actionPlan.pdfXmlMatch', { xml: c.xmlValue })}
                {c.status === 'differs' && c.severity === 'hard-stop' && (
                  <span className="font-bold text-red-900">{t('einvoiceValidation:actionPlan.pdfXmlHardStop', { pdf: c.pdfValue, xml: c.xmlValue })}</span>
                )}
                {c.status === 'differs' && c.severity !== 'hard-stop' && (
                  <span className="font-semibold text-amber-900">{t('einvoiceValidation:actionPlan.pdfXmlWarning', { pdf: c.pdfValue, xml: c.xmlValue })}</span>
                )}
                {c.status === 'not-found' && t('einvoiceValidation:actionPlan.pdfXmlNotFound', { xml: c.xmlValue })}
              </li>
            ))}
          </ul>
        )}
        {pdfXmlHardStop && (
          <p role="alert" className="mt-2 rounded-lg border border-red-400 bg-red-50 p-3 font-bold text-red-950">{t('einvoiceValidation:actionPlan.pdfXmlHardStopAction')}</p>
        )}
        {pdfXmlWarningOnly && <p className="mt-1.5 font-semibold text-amber-950">{t('einvoiceValidation:actionPlan.pdfXmlWarningAction')}</p>}
      </div>
    </section>
  );
}

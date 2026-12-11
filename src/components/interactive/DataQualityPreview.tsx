import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from '../../config/business';
import {
  buildSyntheticValidationReport,
  exportSyntheticValidationCsv,
  exportSyntheticValidationJson,
  type DataQualityIssueId,
  type SeverityLevel,
} from '../../domain/dataQualityPreview';
import { tDyn } from '../../i18n';

interface DataQualityPreviewProps {
  locale: SupportedLocale;
}

const ALL_ISSUES: readonly DataQualityIssueId[] = [
  'duplicates',
  'missing_ids',
  'inconsistent_dates',
  'decimal_conflicts',
  'blank_mandatory',
  'invalid_emails',
  'unmatched_skus',
  'unexpected_columns',
  'total_mismatch',
];

export function DataQualityPreview({ locale }: DataQualityPreviewProps) {
  const { t } = useTranslation(['example', 'common']);
  const [selectedIssues, setSelectedIssues] = useState<DataQualityIssueId[]>([
    'duplicates',
    'inconsistent_dates',
    'decimal_conflicts',
  ]);

  const toggleIssue = (issueId: DataQualityIssueId) => {
    setSelectedIssues((prev) =>
      prev.includes(issueId) ? prev.filter((item) => item !== issueId) : [...prev, issueId]
    );
  };

  const rows = buildSyntheticValidationReport(selectedIssues, locale);

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const issueNames = Object.fromEntries(
      ALL_ISSUES.map((id) => [id, t(`example:dataQualityPreview.issues.${id}`)])
    ) as Record<DataQualityIssueId, string>;

    const severities: Record<SeverityLevel, string> = {
      low: t('example:dataQualityPreview.severities.low'),
      medium: t('example:dataQualityPreview.severities.medium'),
      high: t('example:dataQualityPreview.severities.high'),
    };

    const treatments = Object.fromEntries(
      rows.map((r) => [r.treatmentKey, tDyn(t, `example:dataQualityPreview.treatments.${r.treatmentKey}`)])
    );

    const csv = exportSyntheticValidationCsv(rows, locale, {
      headers: {
        issue: t('example:dataQualityPreview.headers.issue'),
        affectedRows: t('example:dataQualityPreview.headers.affectedRows'),
        severity: t('example:dataQualityPreview.headers.severity'),
        treatment: t('example:dataQualityPreview.headers.treatment'),
        confirmationRequired: t('example:dataQualityPreview.headers.confirmationRequired'),
        notice: t('common:demoNotice'),
      },
      issueNames,
      severities,
      treatments,
      yes: t('common:yes'),
      no: t('common:no'),
      demoNotice: t('common:demoNotice'),
    });

    triggerDownload(csv, `tabklar-validation-demo-${locale}.csv`, 'text/csv;charset=utf-8');
  };

  const handleDownloadJson = () => {
    const json = exportSyntheticValidationJson(rows, locale, t('common:demoNotice'));
    triggerDownload(json, `tabklar-validation-demo-${locale}.json`, 'application/json;charset=utf-8');
  };

  return (
    <section aria-labelledby="dq-preview-heading" className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-8 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-blue-700">{t('common:demoNotice')}</p>
          <h2 id="dq-preview-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1">
            {t('example:dataQualityPreview.heading')}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{t('example:dataQualityPreview.subtitle')}</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            disabled={rows.length === 0}
            onClick={handleDownloadCsv}
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('common:downloadCsv')}
          </button>
          <button
            type="button"
            disabled={rows.length === 0}
            onClick={handleDownloadJson}
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('common:downloadJson')}
          </button>
        </div>
      </div>

      {/* Issue Checkboxes */}
      <fieldset className="mt-5">
        <legend className="sr-only">{t('example:dataQualityPreview.heading')}</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ALL_ISSUES.map((issueId) => {
            const checked = selectedIssues.includes(issueId);
            return (
              <label
                key={issueId}
                className={`flex items-center gap-2.5 rounded-md border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
                  checked ? 'border-blue-600 bg-blue-50/50 text-slate-900' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleIssue(issueId)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <span>{t(`example:dataQualityPreview.issues.${issueId}`)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Output Table */}
      <div className="mt-6" aria-live="polite">
        {rows.length === 0 ? (
          <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-md p-4">
            {t('example:dataQualityPreview.emptyState')}
          </p>
        ) : (
          <div
            role="region"
            tabIndex={0}
            aria-label={`${t('example:dataQualityPreview.heading')} — ${t('example:dataQualityPreview.headers.issue')}`}
            className="overflow-x-auto focus:outline-2 focus:outline-blue-700 rounded-md"
          >
            <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="py-2.5 px-3 font-semibold">{t('example:dataQualityPreview.headers.issue')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:dataQualityPreview.headers.affectedRows')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:dataQualityPreview.headers.severity')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:dataQualityPreview.headers.treatment')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:dataQualityPreview.headers.confirmationRequired')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((row) => (
                  <tr key={row.issueId}>
                    <td className="py-2.5 px-3 font-medium text-slate-900">
                      {t(`example:dataQualityPreview.issues.${row.issueId}`)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-700">{row.affectedRows}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`font-medium ${
                          row.severity === 'high'
                            ? 'text-red-700'
                            : row.severity === 'medium'
                              ? 'text-amber-800'
                              : 'text-slate-700'
                        }`}
                      >
                        {t(`example:dataQualityPreview.severities.${row.severity}`)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {tDyn(t, `example:dataQualityPreview.treatments.${row.treatmentKey}`)}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">
                      {row.confirmationRequired ? t('common:yes') : t('common:no')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { evaluateSourceChangeImpact, type SourceChangeType } from '../../domain/changeImpact';
import { tDyn } from '../../i18n';

const SOURCE_CHANGES: readonly SourceChangeType[] = [
  'column_renamed',
  'optional_column_added',
  'required_column_removed',
  'date_format_changed',
  'decimal_separator_changed',
  'worksheet_name_changed',
  'new_pdf_layout',
  'encoding_changed',
  'duplicate_rule_changed',
];

export function ChangeImpactChecker() {
  const { t } = useTranslation('example');
  const [selectedChange, setSelectedChange] = useState<SourceChangeType>('column_renamed');

  const result = evaluateSourceChangeImpact(selectedChange);

  const impactColorClass =
    result.impactLevel === 'no_material_change'
      ? 'text-emerald-800 bg-emerald-50 border-emerald-200'
      : result.impactLevel === 'new_feasibility_assessment_required' ||
          result.impactLevel === 'workflow_repair_required'
        ? 'text-red-800 bg-red-50 border-red-200'
        : 'text-amber-900 bg-amber-50 border-amber-200';

  return (
    <section aria-labelledby="change-impact-heading" className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-8 shadow-xs">
      <h2 id="change-impact-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950">
        {t('changeImpact.heading')}
      </h2>
      <p className="text-sm text-slate-600 mt-1">{t('changeImpact.subtitle')}</p>

      <div className="mt-5 max-w-md">
        <label htmlFor="change-impact-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
          {t('changeImpact.selectLabel')}
        </label>
        <select
          id="change-impact-select"
          value={selectedChange}
          onChange={(e) => setSelectedChange(e.target.value as SourceChangeType)}
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
        >
          {SOURCE_CHANGES.map((change) => (
            <option key={change} value={change}>
              {t(`changeImpact.changes.${change}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4" aria-live="polite">
        <div className={`rounded-md border p-4 ${impactColorClass}`}>
          <p className="text-xs font-semibold opacity-80">{t('changeImpact.labels.impact')}</p>
          <p className="text-base font-bold mt-1">{t(`changeImpact.impacts.${result.impactLevel}`)}</p>
        </div>

        <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold text-slate-600">{t('changeImpact.labels.classification')}</p>
          <p className="text-sm font-semibold text-slate-900 mt-1">
            {tDyn(t, `changeImpact.classifications.${result.maintenanceClassKey}`)}
          </p>
        </div>

        <div className="rounded-md border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">{t('changeImpact.labels.reason')}</p>
          <p className="text-sm text-slate-700 mt-1">{tDyn(t, `changeImpact.reasons.${result.reasonKey}`)}</p>
        </div>

        <div className="rounded-md border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-500">{t('changeImpact.labels.action')}</p>
          <p className="text-sm text-slate-700 mt-1">{tDyn(t, `changeImpact.actions.${result.actionKey}`)}</p>
        </div>
      </div>
    </section>
  );
}

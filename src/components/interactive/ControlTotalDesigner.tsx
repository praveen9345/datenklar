import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from '../../config/business';
import { reconcileControlTotal, type ControlTotalMetric } from '../../domain/controlTotal';
import { formatCurrencyCents, formatInteger } from '../../domain/moneyAndDates';

interface ControlTotalDesignerProps {
  locale: SupportedLocale;
}

const METRICS: readonly ControlTotalMetric[] = [
  'invoice_total',
  'order_value_sum',
  'record_count',
  'quantity_total',
  'unique_order_ids',
];

export function ControlTotalDesigner({ locale }: ControlTotalDesignerProps) {
  const { t } = useTranslation(['example', 'common']);
  const sourceAmountCents = 8543020;
  const outputAmountCents = 8518020;
  const [metric, setMetric] = useState<ControlTotalMetric>('invoice_total');
  const [excludedEuros, setExcludedEuros] = useState<number>(250);
  const [toleranceEuros, setToleranceEuros] = useState<number>(0);

  const reconciliation = reconcileControlTotal({
    metric,
    sourceCount: 1250,
    sourceAmountCents,
    validOutputCount: 1247,
    exceptionCount: 3,
    outputAmountCents,
    excludedValidAmountCents: Math.round(excludedEuros * 100),
    toleranceCents: Math.round(toleranceEuros * 100),
  });

  const isSuccess = reconciliation.statusKey !== 'difference_exceeds_tolerance';

  return (
    <section aria-labelledby="control-total-heading" className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-8 shadow-xs">
      <p className="text-xs font-semibold text-blue-700">{t('common:fictionalExampleLabel')}</p>
      <h3 id="control-total-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1">
        {t('example:controlTotalDesigner.heading')}
      </h3>
      <p className="text-sm text-slate-600 mt-1">{t('example:controlTotalDesigner.subtitle')}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
        <div>
          <label htmlFor="ct-metric" className="block text-xs font-semibold text-slate-700 mb-1.5">
            {t('example:controlTotalDesigner.metricLabel')}
          </label>
          <select
            id="ct-metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as ControlTotalMetric)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            {METRICS.map((m) => (
              <option key={m} value={m}>
                {t(`example:controlTotalDesigner.metrics.${m}`)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ct-excluded" className="block text-xs font-semibold text-slate-700 mb-1.5">
            {t('example:controlTotalDesigner.excludedInputLabel')}
          </label>
          <input
            id="ct-excluded"
            type="number"
            min={0}
            max={50000}
            step="0.01"
            value={excludedEuros}
            onChange={(e) => setExcludedEuros(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="ct-tolerance" className="block text-xs font-semibold text-slate-700 mb-1.5">
            {t('example:controlTotalDesigner.toleranceInputLabel')}
          </label>
          <input
            id="ct-tolerance"
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={toleranceEuros}
            onChange={(e) => setToleranceEuros(Math.max(0, Number(e.target.value) || 0))}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums text-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 tabular-nums">
        <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
          <p className="text-xs font-semibold text-slate-500">{t('example:controlTotalDesigner.sourceLabel')}</p>
          <p className="text-base font-medium text-slate-900 mt-1">
            {formatInteger(1250, locale)} {t('example:controlTotalDesigner.recordsUnit')}
          </p>
          <p className="text-lg font-bold font-mono text-slate-900 mt-0.5">
            {formatCurrencyCents(sourceAmountCents, locale)}
          </p>
        </div>

        <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
          <p className="text-xs font-semibold text-slate-500">{t('example:controlTotalDesigner.outputLabel')}</p>
          <p className="text-base font-medium text-slate-900 mt-1">
            {formatInteger(1247, locale)} {t('example:controlTotalDesigner.validRecordsUnit')} ·{' '}
            {formatInteger(3, locale)} {t('example:controlTotalDesigner.exceptionRecordsUnit')}
          </p>
          <p className="text-lg font-bold font-mono text-slate-900 mt-0.5">
            {formatCurrencyCents(outputAmountCents, locale)}
          </p>
        </div>
      </div>

      <div
        aria-live="polite"
        className={`mt-4 rounded-md border p-3.5 text-sm font-medium ${
          isSuccess
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}
      >
        {t(`example:controlTotalDesigner.statuses.${reconciliation.statusKey}`)}
      </div>
    </section>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from '../../config/business';
import { NORDLICHT_CASE_STUDY_MONTHS, type FictionalMonthData } from '../../config/content';
import { formatCurrencyCents, formatDateLocalized, formatInteger } from '../../domain/moneyAndDates';
import { tDyn } from '../../i18n';

interface FictionalCaseStudyProps {
  locale: SupportedLocale;
  compact?: boolean;
}

export function FictionalCaseStudy({ locale, compact = false }: FictionalCaseStudyProps) {
  const { t } = useTranslation(['example', 'common']);
  const [selectedMonthId, setSelectedMonthId] = useState<FictionalMonthData['id']>('2026-11');

  const currentMonth =
    NORDLICHT_CASE_STUDY_MONTHS.find((m) => m.id === selectedMonthId) ?? NORDLICHT_CASE_STUDY_MONTHS[2];

  const maxProductRevenue = Math.max(...currentMonth.topProducts.map((p) => p.revenueCents), 1);

  return (
    <section aria-labelledby="case-study-heading" className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-8 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-blue-700">
            {t('common:fictionalExampleLabel')} · {t('common:demoNotice')}
          </p>
          <h2 id="case-study-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1 break-words">
            {t('example:caseStudy.heading')}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">{t('example:caseStudy.intro')}</p>
          <p className="text-xs font-mono text-slate-500 mt-2 break-words">
            {t('example:caseStudy.inputsLabel')}: shop-orders.csv · marketplace-orders.xlsx · refunds.csv
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex flex-col items-start lg:items-end gap-1.5 min-w-0 shrink-0">
          <span className="text-xs font-semibold text-slate-600">
            {t('example:caseStudy.monthSelectorLabel')}
          </span>
          <div role="group" aria-label={t('example:caseStudy.monthSelectorLabel')} className="flex flex-wrap max-w-full rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 gap-0.5">
            {NORDLICHT_CASE_STUDY_MONTHS.map((m) => {
              const active = m.id === selectedMonthId;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedMonthId(m.id)}
                  className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    active ? 'bg-blue-700 text-white shadow-xs' : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  {t(`common:months.${m.id}`)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 tabular-nums" aria-live="polite">
        <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
          <p className="text-xs text-slate-600">{t('example:caseStudy.kpis.revenue')}</p>
          <p className="text-base sm:text-lg font-bold text-slate-900 mt-1">
            {formatCurrencyCents(currentMonth.revenueCents, locale)}
          </p>
        </div>
        <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
          <p className="text-xs text-slate-600">{t('example:caseStudy.kpis.orders')}</p>
          <p className="text-base sm:text-lg font-bold text-slate-900 mt-1">
            {formatInteger(currentMonth.ordersCount, locale)}
          </p>
        </div>
        <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
          <p className="text-xs text-slate-600">{t('example:caseStudy.kpis.refunds')}</p>
          <p className="text-base sm:text-lg font-bold text-slate-900 mt-1">
            {formatCurrencyCents(-currentMonth.refundsCents, locale)}
          </p>
        </div>
        <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
          <p className="text-xs text-slate-600">{t('example:caseStudy.kpis.fees')}</p>
          <p className="text-base sm:text-lg font-bold text-slate-900 mt-1">
            {formatCurrencyCents(-currentMonth.feesCents, locale)}
          </p>
        </div>
        <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
          <p className="text-xs text-slate-600">{t('example:caseStudy.kpis.netRevenue')}</p>
          <p className="text-base sm:text-lg font-bold text-emerald-800 mt-1">
            {formatCurrencyCents(currentMonth.netRevenueCents, locale)}
          </p>
        </div>
        <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50">
          <p className="text-xs text-slate-600">{t('example:caseStudy.kpis.dataIssues')}</p>
          <p className="text-base sm:text-lg font-bold text-amber-800 mt-1">
            {formatInteger(currentMonth.dataIssuesCount, locale)}
          </p>
        </div>
      </div>

      {/* Control Totals + Top Products Accessible Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="border border-slate-200 rounded-md p-4">
          <h3 className="text-sm font-semibold text-slate-900">{t('example:caseStudy.topProductsHeading')}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{t('example:caseStudy.chartHeading')}</p>
          <div className="mt-4 space-y-3" role="region" aria-label={t('example:caseStudy.chartHeading')}>
            {currentMonth.topProducts.map((prod) => {
              const widthPercent = Math.max(12, Math.round((prod.revenueCents / maxProductRevenue) * 100));
              return (
                <div key={prod.sku} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-800">
                      {tDyn(t, `example:caseStudy.products.${prod.nameKey}`)} ({prod.sku})
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 shrink-0">
                      {formatCurrencyCents(prod.revenueCents, locale)} · {formatInteger(prod.units, locale)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-slate-100 overflow-hidden" aria-hidden="true">
                    <div className="h-full bg-blue-700 rounded" style={{ width: `${widthPercent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 mt-4">{t('example:caseStudy.chartTextSummary')}</p>
        </div>

        <div className="border border-slate-200 rounded-md p-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{t('example:caseStudy.controlTotalsLabel')}</h3>
            <dl className="mt-3 space-y-2 text-sm tabular-nums">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-600">{t('example:caseStudy.sourceTotal')}</dt>
                <dd className="font-mono font-semibold text-slate-900">
                  {formatCurrencyCents(currentMonth.sourceTotalCents, locale)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <dt className="text-slate-600">{t('example:caseStudy.outputTotal')}</dt>
                <dd className="font-mono font-semibold text-emerald-800">
                  {formatCurrencyCents(currentMonth.reconciledOutputCents, locale)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4">
            <h4 className="text-xs font-semibold text-slate-700 mb-2">
              {t('example:caseStudy.exceptionsHeading')}
            </h4>
            <ul className="space-y-1.5 text-xs">
              {currentMonth.exceptions.map((exc) => (
                <li
                  key={`${exc.sourceFile}-${exc.rowNumber}`}
                  className="flex items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 text-amber-900"
                >
                  <span>
                    {exc.sourceFile} ({t('example:beforeAfter.columns.row')} {exc.rowNumber}): {tDyn(t, `example:caseStudy.exceptionIssues.${exc.issueKey}`)}
                  </span>
                  <span className="font-mono tabular-nums shrink-0">
                    {formatCurrencyCents(exc.amountCents, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div role="region" tabIndex={0} aria-label={t('example:caseStudy.transactionsHeading')} className="mt-6 overflow-x-auto focus:outline-2 focus:outline-blue-700 rounded-md">
        <h3 className="text-sm font-semibold text-slate-900 mb-2">{t('example:caseStudy.transactionsHeading')}</h3>
        <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
              <th className="py-2 px-3 font-semibold">{t('example:beforeAfter.columns.orderId')}</th>
              <th className="py-2 px-3 font-semibold">{t('example:caseStudy.inputsLabel')}</th>
              <th className="py-2 px-3 font-semibold">{t('example:beforeAfter.columns.date')}</th>
              <th className="py-2 px-3 font-semibold text-right">{t('example:caseStudy.kpis.revenue')}</th>
              <th className="py-2 px-3 font-semibold text-right">{t('example:caseStudy.kpis.fees')}</th>
              <th className="py-2 px-3 font-semibold text-right">{t('example:caseStudy.kpis.netRevenue')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 tabular-nums">
            {currentMonth.transactions.map((tx) => (
              <tr key={tx.orderId}>
                <td className="py-2 px-3 font-mono text-xs">{tx.orderId}</td>
                <td className="py-2 px-3 font-mono text-xs text-slate-600">{tx.sourceFile}</td>
                <td className="py-2 px-3 font-mono text-xs">{formatDateLocalized(tx.isoDate, locale)}</td>
                <td className="py-2 px-3 text-right font-mono text-xs">{formatCurrencyCents(tx.grossCents, locale)}</td>
                <td className="py-2 px-3 text-right font-mono text-xs">{formatCurrencyCents(tx.feeCents === 0 ? 0 : -tx.feeCents, locale)}</td>
                <td className="py-2 px-3 text-right font-mono text-xs font-semibold">
                  {formatCurrencyCents(tx.netCents, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8 pt-6 border-t border-slate-200 text-sm">
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">{t('example:caseStudy.problemTitle')}</h3>
            <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
              {(t('example:caseStudy.problems', { returnObjects: true }) as string[]).map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">{t('example:caseStudy.solutionTitle')}</h3>
            <ul className="space-y-1.5 text-slate-600 list-disc pl-4">
              {(t('example:caseStudy.solutions', { returnObjects: true }) as string[]).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-2">{t('example:caseStudy.resultTitle')}</h3>
            <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
              {(t('example:caseStudy.results', { returnObjects: true }) as string[]).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <p className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-500">
        {t('common:fictionalDisclaimer')}
      </p>
    </section>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from '../../config/business';
import { SYNTHETIC_CLEAN_ROWS, SYNTHETIC_RAW_ROWS } from '../../config/content';
import { formatCurrencyCents, formatDateLocalized, sumCents } from '../../domain/moneyAndDates';
import { tDyn } from '../../i18n';

interface BeforeAfterDemoProps {
  locale: SupportedLocale;
}

type DemoTab = 'raw' | 'cleaned' | 'exceptions' | 'report';

export function BeforeAfterDemo({ locale }: BeforeAfterDemoProps) {
  const { t } = useTranslation(['example', 'common']);
  const [activeTab, setActiveTab] = useState<DemoTab>('raw');

  const exceptionRows = SYNTHETIC_CLEAN_ROWS.filter((r) => r.status === 'exception');
  const verifiedRows = SYNTHETIC_CLEAN_ROWS.filter((r) => r.status === 'verified');
  const verifiedTotalCents = sumCents(verifiedRows.map((r) => r.amountCents));
  const exceptionAmountsKnownCents = sumCents(exceptionRows.map((r) => r.amountCents));
  const sourceComparableTotalCents = verifiedTotalCents + exceptionAmountsKnownCents;

  const tabs: Array<{ id: DemoTab; label: string }> = [
    { id: 'raw', label: t('example:beforeAfter.tabs.raw') },
    { id: 'cleaned', label: t('example:beforeAfter.tabs.cleaned') },
    { id: 'exceptions', label: `${t('example:beforeAfter.tabs.exceptions')} (${exceptionRows.length})` },
    { id: 'report', label: t('example:beforeAfter.tabs.report') },
  ];

  return (
    <section aria-labelledby="demo-heading" className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-8 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-blue-700">{t('common:demoNotice')}</p>
          <h2 id="demo-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1">
            {t('example:beforeAfter.heading')}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{t('example:beforeAfter.subtitle')}</p>
        </div>
      </div>

      {/* Accessible Tablist */}
      <div
        role="tablist"
        aria-label={t('example:beforeAfter.heading')}
        className="mt-5 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3"
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`demo-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`demo-panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selected
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="mt-5">
        {activeTab === 'raw' && (
          <div id="demo-panel-raw" role="tabpanel" aria-labelledby="demo-tab-raw" tabIndex={0} className="overflow-x-auto focus:outline-2 focus:outline-blue-700 rounded-md">
            <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.date')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.orderId')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.customer')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.email')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.city')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.sku')}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{t('example:beforeAfter.columns.amount')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {SYNTHETIC_RAW_ROWS.map((row) => (
                  <tr key={row.rowNumber} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-500">{row.rowNumber}</td>
                    <td className="py-2.5 px-3 font-mono text-xs">{row.orderDate}</td>
                    <td className="py-2.5 px-3 font-mono text-xs">{row.orderId}</td>
                    <td className="py-2.5 px-3">{row.customerName}</td>
                    <td className="py-2.5 px-3 font-mono text-xs text-slate-600">{row.email}</td>
                    <td className="py-2.5 px-3">{row.city}</td>
                    <td className="py-2.5 px-3 font-mono text-xs">{row.productCode || '—'}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs">{row.amountRaw}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'cleaned' && (
          <div id="demo-panel-cleaned" role="tabpanel" aria-labelledby="demo-tab-cleaned" tabIndex={0} className="overflow-x-auto focus:outline-2 focus:outline-blue-700 rounded-md">
            <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.date')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.orderId')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.customer')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.city')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.sku')}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{t('example:beforeAfter.columns.amount')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {SYNTHETIC_CLEAN_ROWS.map((row) => (
                  <tr key={row.rowNumber} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-500">{row.rowNumber}</td>
                    <td className="py-2.5 px-3 font-mono text-xs">
                      {row.isoDate.includes('/') ? row.isoDate : formatDateLocalized(row.isoDate, locale)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs">{row.orderId}</td>
                    <td className="py-2.5 px-3">{row.customerName}</td>
                    <td className="py-2.5 px-3">{row.city}</td>
                    <td className="py-2.5 px-3 font-mono text-xs">{row.productCode}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-xs">
                      {row.rowNumber === 7 ? t('common:needsConfirmation') : formatCurrencyCents(row.amountCents, locale)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`text-xs font-medium ${
                          row.status === 'verified' ? 'text-emerald-800' : 'text-amber-800'
                        }`}
                      >
                        {row.status === 'verified' ? t('common:verifiedState') : t('common:exceptionState')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'exceptions' && (
          <div id="demo-panel-exceptions" role="tabpanel" aria-labelledby="demo-tab-exceptions" tabIndex={0} className="overflow-x-auto focus:outline-2 focus:outline-blue-700 rounded-md">
            <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="py-2.5 px-3 font-semibold">#</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.orderId')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.customer')}</th>
                  <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.note')}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{t('example:beforeAfter.columns.amount')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {exceptionRows.map((row) => (
                  <tr key={row.rowNumber} className="bg-amber-50/40">
                    <td className="py-3 px-3 text-slate-500">{row.rowNumber}</td>
                    <td className="py-3 px-3 font-mono text-xs">{row.orderId}</td>
                    <td className="py-3 px-3">{row.customerName}</td>
                    <td className="py-3 px-3 text-amber-900">
                      {row.exceptionReasonKey
                        ? tDyn(t, `example:beforeAfter.exceptionReasons.${row.exceptionReasonKey}`)
                        : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs">
                      {row.rowNumber === 7 ? t('common:needsConfirmation') : formatCurrencyCents(row.amountCents, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'report' && (
          <div id="demo-panel-report" role="tabpanel" aria-labelledby="demo-tab-report" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
              <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
                <p className="text-xs text-slate-600">{t('example:beforeAfter.reconciliationBox.sourceLabel')}</p>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {formatCurrencyCents(sourceComparableTotalCents, locale)}
                </p>
              </div>
              <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
                <p className="text-xs text-slate-600">{t('example:beforeAfter.reconciliationBox.outputLabel')}</p>
                <p className="text-lg font-bold text-emerald-800 mt-1">
                  {formatCurrencyCents(verifiedTotalCents, locale)}
                </p>
              </div>
              <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
                <p className="text-xs text-slate-600">{t('example:beforeAfter.reconciliationBox.excludedLabel')}</p>
                <p className="text-lg font-bold text-amber-800 mt-1">
                  {formatCurrencyCents(exceptionAmountsKnownCents, locale)} ({exceptionRows.length})
                </p>
              </div>
            </div>
            <p className="text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-md p-3.5">
              {t('example:beforeAfter.reconciliationBox.status')}
            </p>
          </div>
        )}
      </div>

      <p className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-600">
        {t('example:beforeAfter.textEquivalent')}
      </p>
    </section>
  );
}

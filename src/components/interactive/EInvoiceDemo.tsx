import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertOctagon, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import type { SupportedLocale } from '../../config/business';
import { SYNTHETIC_EINVOICE_DEMO } from '../../features/einvoice/samples/syntheticSamples';
import { formatCurrencyCents, formatDateLocalized } from '../../domain/moneyAndDates';
import { ROUTE_MAP } from '../../i18n/routeMap';

interface EInvoiceDemoProps {
  locale: SupportedLocale;
}

type ScenarioMode = 'valid' | 'faulty_bt10';
type EInvoiceDemoTab = 'xml' | 'findings' | 'totals' | 'evidence';

export function EInvoiceDemo({ locale }: EInvoiceDemoProps) {
  const { t } = useTranslation(['example', 'common']);
  const [scenario, setScenario] = useState<ScenarioMode>('faulty_bt10');
  const [activeTab, setActiveTab] = useState<EInvoiceDemoTab>('xml');

  const isValid = scenario === 'valid';
  const xmlLines = isValid
    ? SYNTHETIC_EINVOICE_DEMO.validXmlLines
    : SYNTHETIC_EINVOICE_DEMO.faultyXmlLines;

  const tabs: Array<{ id: EInvoiceDemoTab; label: string }> = [
    { id: 'xml', label: t('example:einvoiceDemo.tabs.xml') },
    {
      id: 'findings',
      label: isValid
        ? t('example:einvoiceDemo.tabs.findingsValid')
        : t('example:einvoiceDemo.tabs.findingsFaulty'),
    },
    { id: 'totals', label: t('example:einvoiceDemo.tabs.totals') },
    { id: 'evidence', label: t('example:einvoiceDemo.tabs.evidence') },
  ];

  const redactedEvidencePreview = {
    schemaVersion: '1.0',
    tool: 'TabKlar E-Invoice Validator',
    bundleVersion: 'v2026-08-31',
    profile: 'XRECHNUNG 3.0.2 (UBL 2.1 Invoice)',
    classification: isValid ? 'technically_valid' : 'technically_invalid',
    officialErrors: isValid ? 0 : 1,
    officialWarnings: 0,
    ruleIdsTriggered: isValid ? [] : ['BR-DE-15'],
    decimalReconciliationDeltaEur: '0.00',
    extractedValuesIncluded: false,
    networkUploadsPerformed: 0,
  };

  return (
    <section
      aria-labelledby="einvoice-demo-heading"
      className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-8 shadow-xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-semibold text-blue-700">{t('common:demoNotice')}</p>
          <h2 id="einvoice-demo-heading" className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-1">
            {t('example:einvoiceDemo.heading')}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{t('example:einvoiceDemo.subtitle')}</p>
        </div>

        <div
          role="group"
          aria-label={t('example:einvoiceDemo.scenarioLabel')}
          className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 self-start shrink-0"
        >
          <button
            type="button"
            aria-pressed={scenario === 'valid'}
            onClick={() => setScenario('valid')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              scenario === 'valid'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white hover:text-slate-950'
            }`}
          >
            {t('example:einvoiceDemo.scenarios.valid')}
          </button>
          <button
            type="button"
            aria-pressed={scenario === 'faulty_bt10'}
            onClick={() => setScenario('faulty_bt10')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              scenario === 'faulty_bt10'
                ? 'bg-rose-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white hover:text-slate-950'
            }`}
          >
            {t('example:einvoiceDemo.scenarios.faulty')}
          </button>
        </div>
      </div>

      {/* Accessible Inner Tablist */}
      <div
        role="tablist"
        aria-label={t('example:einvoiceDemo.heading')}
        className="mt-5 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3"
      >
        {tabs.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`einvoice-demo-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`einvoice-demo-panel-${tab.id}`}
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
        {activeTab === 'xml' && (
          <div
            id="einvoice-demo-panel-xml"
            role="tabpanel"
            aria-labelledby="einvoice-demo-tab-xml"
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
          >
            <div
              role="region"
              tabIndex={0}
              aria-label={isValid ? 'sample-xrechnung-valid-ubl.xml' : 'sample-xrechnung-faulty-bt10.xml'}
              className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 p-4 overflow-x-auto focus:outline-2 focus:outline-blue-500"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-800 text-xs">
                <span className="font-mono text-slate-300">
                  {isValid ? 'sample-xrechnung-valid-ubl.xml' : 'sample-xrechnung-faulty-bt10.xml'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isValid ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isValid ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isValid
                      ? t('example:einvoiceDemo.statusBadgeValid')
                      : t('example:einvoiceDemo.statusBadgeFaulty')}
                  </span>
                </span>
              </div>

              <div className="space-y-1 font-mono text-xs tabular-nums min-w-[460px]">
                {xmlLines.map((line) => (
                  <div
                    key={`${line.lineNo}-${line.btRef}`}
                    className={`flex items-center justify-between gap-3 rounded px-2 py-1 ${
                      line.highlight === 'error'
                        ? 'bg-rose-950/80 text-rose-200'
                        : line.highlight === 'ok'
                          ? 'bg-emerald-950/70 text-emerald-200'
                          : 'text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-slate-300 w-5 text-right shrink-0">{line.lineNo}</span>
                      <span className="truncate">{line.text}</span>
                    </div>
                    {line.btRef && (
                      <span className="text-xs font-semibold text-slate-300 shrink-0">
                        {line.btRef}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div
              role="region"
              tabIndex={0}
              aria-label={t('example:einvoiceDemo.fieldsHeading')}
              className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-4 overflow-x-auto focus:outline-2 focus:outline-blue-700"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                {t('example:einvoiceDemo.fieldsHeading')}
              </p>
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <tbody className="divide-y divide-slate-200 tabular-nums">
                  <tr>
                    <th scope="row" className="py-2 pr-3 font-semibold text-slate-600">
                      BT-1 · {t('example:einvoiceDemo.fields.invoiceNo')}
                    </th>
                    <td className="py-2 font-mono text-slate-950">{SYNTHETIC_EINVOICE_DEMO.invoiceId}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-2 pr-3 font-semibold text-slate-600">
                      BT-2 · {t('example:einvoiceDemo.fields.issueDate')}
                    </th>
                    <td className="py-2 font-mono text-slate-950">
                      {formatDateLocalized(SYNTHETIC_EINVOICE_DEMO.issueDateIso, locale)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-2 pr-3 font-semibold text-slate-600">
                      BT-10 · {t('example:einvoiceDemo.fields.buyerRef')}
                    </th>
                    <td
                      className={`py-2 font-mono font-semibold ${
                        isValid ? 'text-emerald-800' : 'text-rose-800'
                      }`}
                    >
                      {isValid ? SYNTHETIC_EINVOICE_DEMO.buyerReference : t('example:einvoiceDemo.fields.missingValue')}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-2 pr-3 font-semibold text-slate-600">
                      BT-24 · {t('example:einvoiceDemo.fields.profile')}
                    </th>
                    <td className="py-2 font-mono text-slate-950">XRechnung 3.0.2 (UBL 2.1)</td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-2 pr-3 font-semibold text-slate-600">
                      BT-27 · {t('example:einvoiceDemo.fields.supplier')}
                    </th>
                    <td className="py-2 text-slate-950">{SYNTHETIC_EINVOICE_DEMO.supplierName}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="py-2 pr-3 font-semibold text-slate-600">
                      BT-115 · {t('example:einvoiceDemo.fields.payable')}
                    </th>
                    <td className="py-2 font-mono font-bold text-slate-950">
                      {formatCurrencyCents(SYNTHETIC_EINVOICE_DEMO.grossPayableCents, locale)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'findings' && (
          <div
            id="einvoice-demo-panel-findings"
            role="tabpanel"
            aria-labelledby="einvoice-demo-tab-findings"
            tabIndex={0}
            className="overflow-x-auto focus:outline-2 focus:outline-blue-700 rounded-md"
          >
            <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th scope="col" className="py-2.5 px-3 font-semibold">
                    {t('example:einvoiceDemo.findingsCols.source')}
                  </th>
                  <th scope="col" className="py-2.5 px-3 font-semibold">
                    {t('example:einvoiceDemo.findingsCols.rule')}
                  </th>
                  <th scope="col" className="py-2.5 px-3 font-semibold">
                    {t('example:einvoiceDemo.findingsCols.severity')}
                  </th>
                  <th scope="col" className="py-2.5 px-3 font-semibold">
                    {t('example:einvoiceDemo.findingsCols.xpath')}
                  </th>
                  <th scope="col" className="py-2.5 px-3 font-semibold">
                    {t('example:einvoiceDemo.findingsCols.guidance')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {!isValid && (
                  <tr className="bg-rose-50/60">
                    <td className="py-3 px-3 font-semibold text-slate-900">XRechnung 3.0.2 (KoSIT)</td>
                    <td className="py-3 px-3 font-mono font-bold text-rose-900">BR-DE-15</td>
                    <td className="py-3 px-3 font-semibold text-rose-800">
                      {t('example:einvoiceDemo.severities.fatal')}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-700">
                      /ubl:Invoice/cbc:BuyerReference
                    </td>
                    <td className="py-3 px-3 text-slate-800">
                      {t('example:einvoiceDemo.bt10FixGuidance')}
                    </td>
                  </tr>
                )}
                <tr>
                  <td className="py-3 px-3 font-medium text-slate-800">OASIS UBL 2.1 XSD</td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-700">XSD-UBL-2.1</td>
                  <td className="py-3 px-3 font-semibold text-emerald-800">
                    {t('example:einvoiceDemo.severities.passed')}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-600">/ubl:Invoice</td>
                  <td className="py-3 px-3 text-slate-700">{t('example:einvoiceDemo.passedNotes.xsd')}</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-slate-800">CEN EN 16931 (v1.3.16)</td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-700">BR-CO-15 / BR-CO-10</td>
                  <td className="py-3 px-3 font-semibold text-emerald-800">
                    {t('example:einvoiceDemo.severities.passed')}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-600">cac:LegalMonetaryTotal</td>
                  <td className="py-3 px-3 text-slate-700">{t('example:einvoiceDemo.passedNotes.math')}</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-medium text-slate-800">TabKlar Plausibility</td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-700">TK-IBAN-MOD97</td>
                  <td className="py-3 px-3 font-semibold text-emerald-800">
                    {t('example:einvoiceDemo.severities.passed')}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-600">
                    cac:PayeeFinancialAccount/cbc:ID
                  </td>
                  <td className="py-3 px-3 text-slate-700">{t('example:einvoiceDemo.passedNotes.iban')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'totals' && (
          <div
            id="einvoice-demo-panel-totals"
            role="tabpanel"
            aria-labelledby="einvoice-demo-tab-totals"
            className="space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-nums">
              <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
                <p className="text-xs text-slate-600">BT-106 / BT-109 · {t('example:einvoiceDemo.totals.netLabel')}</p>
                <p className="text-lg font-mono font-bold text-slate-900 mt-1">
                  {formatCurrencyCents(SYNTHETIC_EINVOICE_DEMO.lineNetCents, locale)}
                </p>
              </div>
              <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
                <p className="text-xs text-slate-600">BT-110 · {t('example:einvoiceDemo.totals.taxLabel')}</p>
                <p className="text-lg font-mono font-bold text-slate-900 mt-1">
                  {formatCurrencyCents(SYNTHETIC_EINVOICE_DEMO.taxAmountCents, locale)}
                </p>
              </div>
              <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
                <p className="text-xs text-slate-600">BT-112 / BT-115 · {t('example:einvoiceDemo.totals.grossLabel')}</p>
                <p className="text-lg font-mono font-bold text-emerald-800 mt-1">
                  {formatCurrencyCents(SYNTHETIC_EINVOICE_DEMO.grossPayableCents, locale)}
                </p>
              </div>
            </div>
            <p className="text-sm text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-md p-3.5">
              {t('example:einvoiceDemo.totals.status')}
            </p>
          </div>
        )}

        {activeTab === 'evidence' && (
          <div
            id="einvoice-demo-panel-evidence"
            role="tabpanel"
            aria-labelledby="einvoice-demo-tab-evidence"
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
          >
            <div
              role="region"
              tabIndex={0}
              aria-label="tabklar-validation-evidence.json"
              className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 p-4 overflow-x-auto focus:outline-2 focus:outline-blue-500"
            >
              <p className="text-xs font-mono text-slate-400 mb-2">tabklar-validation-evidence.json</p>
              <pre className="text-xs font-mono text-emerald-300 leading-relaxed whitespace-pre">
                {JSON.stringify(redactedEvidencePreview, null, 2)}
              </pre>
            </div>
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('example:einvoiceDemo.evidencePanel.privacyTag')}</span>
                </div>
                <h3 className="text-base font-bold text-slate-950">
                  {t('example:einvoiceDemo.evidencePanel.heading')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {t('example:einvoiceDemo.evidencePanel.description')}
                </p>
              </div>
              <p className="text-xs font-mono text-slate-600 border-t border-slate-200 pt-3">
                {t('example:einvoiceDemo.evidencePanel.guarantee')}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Summary & Direct CTA */}
      <div className="mt-5 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-600">
          {isValid
            ? t('example:einvoiceDemo.textEquivalentValid')
            : t('example:einvoiceDemo.textEquivalentFaulty')}
        </p>
        <Link
          to={ROUTE_MAP.einvoiceValidator[locale]}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap shrink-0"
        >
          <span>{t('example:einvoiceDemo.openLiveCta')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

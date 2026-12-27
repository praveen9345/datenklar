import React, { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileCode2,
  Lock,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { EInvoiceLocale, ValidationResult } from '../types';
import { getEInvoiceEntitlements, type EInvoiceEntitlements } from '../../../config/pricing';
import { useLicenseState } from '../../../components/ProUpgradeBanner';
import { buildHtmlReportString, buildJsonReportString } from '../reports/reportBuilder';
import { EInvoiceQuotaGate } from './EInvoiceQuotaGate';
import { EInvoiceSummaryHeader } from './EInvoiceSummaryHeader';
import { FindingsList, type IndexedRuleFinding } from './FindingsList';
import { SenderReplyCard } from './SenderReplyCard';
import { ActionPlanCard } from './ActionPlanCard';

interface EInvoiceResultsWorkspaceProps {
  result: ValidationResult;
  locale: EInvoiceLocale;
  showPreview?: boolean;
  summaryHeadingRef?: React.RefObject<HTMLDivElement | null>;
  entitlementsOverride?: EInvoiceEntitlements;
  onBackToBatch?: () => void;
  onValidateAnother: () => void;
  onDeleteSessionData: () => void;
  onEnablePreviewRequest?: () => void;
  onRegisterObjectUrl?: (url: string) => void;
}

type ResultTabId =
  | 'overview'
  | 'errors'
  | 'warnings'
  | 'corrections'
  | 'invoiceData'
  | 'arithmetic'
  | 'evidence'
  | 'privacy';

const TAB_ORDER: ResultTabId[] = [
  'overview',
  'errors',
  'warnings',
  'corrections',
  'invoiceData',
  'arithmetic',
  'evidence',
  'privacy',
];

export function EInvoiceResultsWorkspace({
  result,
  locale,
  showPreview = true,
  summaryHeadingRef,
  entitlementsOverride,
  onBackToBatch,
  onValidateAnother,
  onDeleteSessionData,
  onEnablePreviewRequest,
  onRegisterObjectUrl,
}: EInvoiceResultsWorkspaceProps) {
  const { t } = useTranslation(['einvoice', 'einvoiceValidation', 'einvoiceCorrectionGuide', 'einvoiceReports']);
  const { isProActive } = useLicenseState();
  const entitlements = entitlementsOverride ?? getEInvoiceEntitlements(isProActive);

  const [activeTab, setActiveTab] = useState<ResultTabId>('overview');
  const [correctedKeys, setCorrectedKeys] = useState<Set<string>>(() => new Set());
  const [includeExtractedInReport, setIncludeExtractedInReport] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const allIndexedFindings = useMemo<IndexedRuleFinding[]>(() => {
    const official = result.officialFindings.map((finding, idx) => ({
      key: `off-${idx}-${finding.ruleId}`,
      finding,
    }));
    const plaus = result.plausibilityFindings.map((finding, idx) => ({
      key: `plaus-${idx}-${finding.ruleId}`,
      finding,
    }));
    return [...official, ...plaus];
  }, [result]);

  const errorFindings = useMemo(
    () =>
      allIndexedFindings.filter(
        (f) => f.finding.severity === 'fatal' || f.finding.severity === 'error'
      ),
    [allIndexedFindings]
  );

  const warningFindings = useMemo(
    () =>
      allIndexedFindings.filter(
        (f) => f.finding.severity === 'warning' || f.finding.severity === 'information'
      ),
    [allIndexedFindings]
  );

  const toggleCorrected = (key: string) => {
    setCorrectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleTabKeyDown = (idx: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % TAB_ORDER.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = TAB_ORDER.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveTab(TAB_ORDER[nextIdx]);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const triggerDownload = (content: string, mimeType: string, filename: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    onRegisterObjectUrl?.(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleDownloadJson = () => {
    const json = buildJsonReportString(result, {
      locale,
      includeExtractedValues: includeExtractedInReport,
    });
    const stamp = result.fileSha256.slice(0, 8);
    const prefix = locale === 'de-DE' ? 'tabklar-pruefnachweis' : 'tabklar-validation-evidence';
    triggerDownload(json, 'application/json;charset=utf-8', `${prefix}-${stamp}.json`);
  };

  const handleDownloadHtml = () => {
    const html = buildHtmlReportString(result, {
      locale,
      includeExtractedValues: includeExtractedInReport,
    });
    const stamp = result.fileSha256.slice(0, 8);
    const prefix = locale === 'de-DE' ? 'tabklar-pruefnachweis' : 'tabklar-validation-evidence';
    triggerDownload(html, 'text/html;charset=utf-8', `${prefix}-${stamp}.html`);
  };

  const handlePrint = () => {
    window.print();
  };

  const tabCounts: Record<ResultTabId, number | null> = {
    overview: null,
    errors: errorFindings.length,
    warnings: warningFindings.length,
    corrections: allIndexedFindings.length,
    invoiceData: result.extractedData ? result.extractedData.lineCount : null,
    arithmetic: result.arithmeticChecks.length,
    evidence: null,
    privacy: null,
  };

  return (
    <div className="space-y-6">
      <EInvoiceSummaryHeader
        result={result}
        locale={locale}
        summaryHeadingRef={summaryHeadingRef}
      />

      {/* Primary Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {entitlements.canDownloadEvidenceReports ? (
            <>
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t('einvoiceValidation:actions.downloadJson')}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadHtml}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <FileCode2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('einvoiceValidation:actions.downloadHtml')}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{t('einvoiceValidation:actions.printReport')}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('evidence')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-blue-900 hover:bg-blue-100 cursor-pointer"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{t('einvoiceValidation:licensing.unlockCta')}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onBackToBatch && (
            <button
              type="button"
              onClick={onBackToBatch}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('einvoice:workspace.batchBackToList')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onValidateAnother}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t('einvoiceValidation:actions.validateAnother')}</span>
          </button>

          <button
            type="button"
            onClick={onDeleteSessionData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-rose-900 hover:bg-rose-100 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{t('einvoiceValidation:actions.deleteSessionData')}</span>
          </button>
        </div>
      </div>

      <ActionPlanCard result={result} locale={locale} />

      {/* Pre-written reply to sender when official errors exist (local only) */}
      <SenderReplyCard result={result} locale={locale} showPreview={showPreview} />

      {/* 8 Accessible Arrow-Key Navigable Tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div
          role="tablist"
          aria-label={t('einvoiceValidation:tabs.ariaLabel')}
          className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 p-2"
        >
          {TAB_ORDER.map((tabId, idx) => {
            const isSelected = activeTab === tabId;
            const count = tabCounts[tabId];
            return (
              <button
                key={tabId}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`einvoice-tab-${tabId}`}
                role="tab"
                type="button"
                aria-selected={isSelected}
                aria-controls={`einvoice-panel-${tabId}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tabId)}
                onKeyDown={(e) => handleTabKeyDown(idx, e)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white hover:text-slate-950'
                }`}
              >
                <span>{t(`einvoiceValidation:tabs.${tabId}`)}</span>
                {count !== null && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono tabular-nums ${
                      isSelected ? 'bg-blue-800 text-blue-50' : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div
          id={`einvoice-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`einvoice-tab-${activeTab}`}
          className="p-5 sm:p-6"
        >
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <FindingsList
                findings={allIndexedFindings}
                bundleVersion={result.bundleManifest.bundleVersion}
                correctedKeys={correctedKeys}
                onToggleCorrected={toggleCorrected}
                canViewCorrectionGuides={entitlements.canViewCorrectionGuides}
                locale={locale}
              />

              <section className="pt-4 border-t border-slate-200 space-y-3">
                <h3 className="text-base font-bold text-slate-950">
                  {t('einvoiceValidation:overview.codeListHeading')}
                </h3>
                {result.codeListChecks.length === 0 ? (
                  <p className="text-sm text-slate-600">{t('einvoiceValidation:overview.noCodeListChecks')}</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <caption className="sr-only">{t('einvoiceValidation:overview.codeListCaption')}</caption>
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                          <th scope="col" className="py-2.5 px-3 font-semibold">{t('einvoiceValidation:overview.codeColTerm')}</th>
                          <th scope="col" className="py-2.5 px-3 font-semibold">{t('einvoiceValidation:overview.codeColList')}</th>
                          <th scope="col" className="py-2.5 px-3 font-semibold">{t('einvoiceValidation:overview.codeColSupplied')}</th>
                          <th scope="col" className="py-2.5 px-3 font-semibold">{t('einvoiceValidation:overview.codeColStatus')}</th>
                          <th scope="col" className="py-2.5 px-3 font-semibold">{t('einvoiceValidation:overview.codeColAlternatives')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {result.codeListChecks.slice(0, 60).map((cl, idx) => (
                          <tr key={`${cl.listId}-${cl.businessTerm}-${idx}`}>
                            <td className="py-2 px-3 font-mono font-semibold text-slate-900">{cl.businessTerm}</td>
                            <td className="py-2 px-3 text-slate-700">
                              {cl.listName} ({cl.listVersion})
                            </td>
                            <td className="py-2 px-3 font-mono text-slate-900">{cl.suppliedCode}</td>
                            <td className="py-2 px-3">
                              <span
                                className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                                  cl.valid
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : 'bg-rose-100 text-rose-900'
                                }`}
                              >
                                {cl.valid
                                  ? t('einvoiceValidation:overview.valid')
                                  : t('einvoiceValidation:overview.invalid')}
                              </span>
                            </td>
                            <td className="py-2 px-3 font-mono text-xs text-slate-600">
                              {cl.allowedAlternatives?.join(', ') || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'errors' && (
            <FindingsList
              findings={errorFindings}
              bundleVersion={result.bundleManifest.bundleVersion}
              correctedKeys={correctedKeys}
              onToggleCorrected={toggleCorrected}
              defaultExpanded={errorFindings.length <= 15}
              canViewCorrectionGuides={entitlements.canViewCorrectionGuides}
              locale={locale}
            />
          )}

          {activeTab === 'warnings' && (
            <FindingsList
              findings={warningFindings}
              bundleVersion={result.bundleManifest.bundleVersion}
              correctedKeys={correctedKeys}
              onToggleCorrected={toggleCorrected}
              canViewCorrectionGuides={entitlements.canViewCorrectionGuides}
              locale={locale}
            />
          )}

          {activeTab === 'corrections' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-1">
                <h3 className="text-base font-bold text-slate-950">
                  {t('einvoiceCorrectionGuide:heading')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700">{t('einvoiceCorrectionGuide:intro')}</p>
                <p className="text-xs font-mono text-slate-600">
                  {t('einvoiceCorrectionGuide:guideVersionLabel')} {result.correctionGuideVersion}
                </p>
              </div>
              {allIndexedFindings.length === 0 ? (
                <p className="text-sm text-slate-600">{t('einvoiceCorrectionGuide:emptyState')}</p>
              ) : (
                <FindingsList
                  findings={allIndexedFindings}
                  bundleVersion={result.bundleManifest.bundleVersion}
                  correctedKeys={correctedKeys}
                  onToggleCorrected={toggleCorrected}
                  defaultExpanded
                  canViewCorrectionGuides={entitlements.canViewCorrectionGuides}
                  locale={locale}
                />
              )}
            </div>
          )}

          {activeTab === 'invoiceData' && (
            <div className="space-y-6">
              <h3 className="text-base font-bold text-slate-950">
                {t('einvoiceValidation:invoiceData.heading')}
              </h3>
              {!showPreview || !result.extractedData ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                  <p className="text-sm text-slate-700">{t('einvoiceValidation:invoiceData.previewHidden')}</p>
                  {onEnablePreviewRequest && (
                    <button
                      type="button"
                      onClick={onEnablePreviewRequest}
                      className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
                    >
                      {t('einvoiceValidation:invoiceData.enablePreviewButton')}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <caption className="sr-only">{t('einvoiceValidation:invoiceData.summaryCaption')}</caption>
                      <tbody className="divide-y divide-slate-200 border border-slate-200">
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 w-1/3">
                            {t('einvoiceValidation:invoiceData.fields.invoiceNumber')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.invoiceNumber || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.issueDate')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.issueDate || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.dueDate')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.dueDate || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.typeCode')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.invoiceTypeCode || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.currency')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.currencyCode || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.buyerReference')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.buyerReference || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.seller')}
                          </th>
                          <td className="px-3 py-2 text-slate-950">
                            {result.extractedData.sellerName || '-'} ({result.extractedData.sellerCountryCode || '-'})
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.sellerVat')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.sellerVatId || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.sellerEndpoint')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">
                            {result.extractedData.sellerEndpointId
                              ? `${result.extractedData.sellerEndpointScheme || '?'}:${result.extractedData.sellerEndpointId}`
                              : '-'}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.buyer')}
                          </th>
                          <td className="px-3 py-2 text-slate-950">
                            {result.extractedData.buyerName || '-'} ({result.extractedData.buyerCountryCode || '-'})
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.buyerEndpoint')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">
                            {result.extractedData.buyerEndpointId
                              ? `${result.extractedData.buyerEndpointScheme || '?'}:${result.extractedData.buyerEndpointId}`
                              : '-'}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.iban')}
                          </th>
                          <td className="px-3 py-2 font-mono text-slate-950">{result.extractedData.iban || '-'}</td>
                        </tr>
                        <tr>
                          <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                            {t('einvoiceValidation:invoiceData.fields.lineCount')}
                          </th>
                          <td className="px-3 py-2 font-mono tabular-nums text-slate-950">
                            {result.extractedData.lineCount}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {result.extractedData.taxBreakdowns.length > 0 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <caption className="text-left text-xs font-bold text-slate-600 mb-2">
                          {t('einvoiceValidation:invoiceData.taxCaption')}
                        </caption>
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.taxCols.category')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.taxCols.rate')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.taxCols.taxable')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.taxCols.tax')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {result.extractedData.taxBreakdowns.map((tb, i) => (
                            <tr key={`${tb.categoryCode}-${tb.ratePercent}-${i}`}>
                              <td className="px-3 py-2 font-mono">{tb.categoryCode}</td>
                              <td className="px-3 py-2 font-mono tabular-nums">{tb.ratePercent}</td>
                              <td className="px-3 py-2 font-mono tabular-nums">
                                {tb.taxableAmount} {tb.currency}
                              </td>
                              <td className="px-3 py-2 font-mono tabular-nums">
                                {tb.taxAmount} {tb.currency}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {result.extractedData.linesPreview.length > 0 && (
                    <div className="space-y-2 overflow-x-auto">
                      {result.extractedData.linesTruncated && (
                        <p className="text-xs text-slate-600">
                          {t('einvoiceValidation:invoiceData.linesTruncatedNotice', {
                            count: result.extractedData.lineCount,
                          })}
                        </p>
                      )}
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <caption className="text-left text-xs font-bold text-slate-600 mb-2">
                          {t('einvoiceValidation:invoiceData.linesCaption')}
                        </caption>
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.lineCols.id')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.lineCols.name')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.lineCols.qty')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.lineCols.price')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.lineCols.net')}</th>
                            <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:invoiceData.lineCols.vat')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {result.extractedData.linesPreview.map((ln, idx) => (
                            <tr key={`${ln.lineId}-${idx}`}>
                              <td className="px-3 py-2 font-mono">{ln.lineId || '-'}</td>
                              <td className="px-3 py-2 text-slate-900">{ln.name || '-'}</td>
                              <td className="px-3 py-2 font-mono tabular-nums">
                                {ln.quantity || '-'} {ln.unitCode || ''}
                              </td>
                              <td className="px-3 py-2 font-mono tabular-nums">{ln.unitPrice || '-'}</td>
                              <td className="px-3 py-2 font-mono tabular-nums">{ln.netAmount || '-'}</td>
                              <td className="px-3 py-2 font-mono tabular-nums">
                                {ln.vatCategoryCode || '-'} {ln.vatRatePercent ? `${ln.vatRatePercent}%` : ''}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'arithmetic' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  {t('einvoiceValidation:arithmetic.heading')}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {t('einvoiceValidation:arithmetic.intro')}
                </p>
              </div>
              {result.arithmeticChecks.length > 0 && (() => {
                const failed = result.arithmeticChecks.filter((c) => !c.passed);
                const maxDiff = failed.reduce((m, c) => Math.max(m, Number(c.difference) || 0), 0);
                const currency = result.arithmeticChecks[0]?.currency || 'EUR';
                return (
                  <div className="rounded-xl border border-slate-300 bg-slate-50 p-4 text-xs sm:text-sm text-slate-800 space-y-1.5">
                    <p className="font-semibold">
                      {failed.length === 0
                        ? t('einvoiceValidation:arithmetic.driftOk')
                        : t('einvoiceValidation:arithmetic.driftFail', { count: failed.length, max: maxDiff.toFixed(2), currency })}
                    </p>
                    <p>{t('einvoiceValidation:arithmetic.pdfXmlNote')}</p>
                  </div>
                );
              })()}
              {result.arithmeticChecks.length === 0 ? (
                <p className="text-sm text-slate-600">{t('einvoiceValidation:arithmetic.noChecks')}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <caption className="sr-only">{t('einvoiceValidation:arithmetic.caption')}</caption>
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                        <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:arithmetic.cols.check')}</th>
                        <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:arithmetic.cols.supplied')}</th>
                        <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:arithmetic.cols.calculated')}</th>
                        <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:arithmetic.cols.diff')}</th>
                        <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:arithmetic.cols.tolerance')}</th>
                        <th scope="col" className="px-3 py-2 font-semibold">{t('einvoiceValidation:arithmetic.cols.status')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {result.arithmeticChecks.slice(0, 120).map((chk) => (
                        <tr key={chk.checkId}>
                          <td className="px-3 py-2 font-mono font-semibold text-slate-900">
                            {chk.checkId} {chk.businessTerm ? `(${chk.businessTerm})` : ''}
                          </td>
                          <td className="px-3 py-2 font-mono tabular-nums">
                            {chk.supplied} {chk.currency}
                          </td>
                          <td className="px-3 py-2 font-mono tabular-nums">
                            {chk.calculated} {chk.currency}
                          </td>
                          <td className="px-3 py-2 font-mono tabular-nums">{chk.difference}</td>
                          <td className="px-3 py-2 font-mono tabular-nums">{chk.tolerance}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                                chk.passed
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-rose-100 text-rose-900'
                              }`}
                            >
                              {chk.passed
                                ? t('einvoiceValidation:arithmetic.passed')
                                : t('einvoiceValidation:arithmetic.failed')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'evidence' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-950">{t('einvoiceReports:title')}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">{t('einvoiceReports:lead')}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm text-slate-800 space-y-1.5">
                <p className="font-bold">{t('einvoiceReports:limitationHeading')}</p>
                <p>{t('einvoiceReports:limitationNotice')}</p>
                <p className="font-semibold text-emerald-800">{t('einvoiceReports:privacyNotice')}</p>
              </div>

              {entitlements.canDownloadEvidenceReports ? (
                <label className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs sm:text-sm text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeExtractedInReport}
                    onChange={(e) => setIncludeExtractedInReport(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  <span>{t('einvoiceValidation:actions.includeExtractedToggle')}</span>
                </label>
              ) : (
                <EInvoiceQuotaGate
                  locale={locale}
                  exceededMetric="evidenceReports"
                />
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <caption className="sr-only">{t('einvoiceReports:metadataCaption')}</caption>
                  <tbody className="divide-y divide-slate-200 border border-slate-200">
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700 w-1/3">
                        {t('einvoiceReports:fields.tabklarVersion')}
                      </th>
                      <td className="px-3 py-2 font-mono">{result.tabklarVersion}</td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                        {t('einvoiceReports:fields.engineVersion')}
                      </th>
                      <td className="px-3 py-2 font-mono">{result.validatorEngineVersion}</td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                        {t('einvoiceReports:fields.guideVersion')}
                      </th>
                      <td className="px-3 py-2 font-mono">{result.correctionGuideVersion}</td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                        {t('einvoiceReports:fields.bundleManifest')}
                      </th>
                      <td className="px-3 py-2 font-mono">
                        {result.bundleManifest.bundle} {result.bundleManifest.bundleVersion} (XR{' '}
                        {result.bundleManifest.xrechnungVersion} · EN 16931 {result.bundleManifest.cenSchematronVersion})
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                        {t('einvoiceReports:fields.bundleSha256')}
                      </th>
                      <td className="px-3 py-2 font-mono break-all">{result.bundleManifest.sha256}</td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                        {t('einvoiceReports:fields.fileSha256')}
                      </th>
                      <td className="px-3 py-2 font-mono break-all">{result.fileSha256}</td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                        {t('einvoiceReports:fields.classification')}
                      </th>
                      <td className="px-3 py-2 font-semibold">
                        {t(`einvoiceValidation:classifications.${result.classification}`)} ({result.classification})
                      </td>
                    </tr>
                    <tr>
                      <th scope="row" className="bg-slate-50 px-3 py-2 font-semibold text-slate-700">
                        {t('einvoiceReports:fields.extractedIncluded')}
                      </th>
                      <td className="px-3 py-2">
                        {includeExtractedInReport ? t('einvoiceReports:fields.yes') : t('einvoiceReports:fields.no')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-800">
                <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h3 className="text-base font-bold text-slate-950">
                  {t('einvoiceValidation:privacyTab.heading')}
                </h3>
              </div>
              <p className="text-sm text-slate-700">{t('einvoiceValidation:privacyTab.lead')}</p>
              <ul className="space-y-2 text-sm text-slate-800">
                {(
                  t('einvoiceValidation:privacyTab.checks', {
                    returnObjects: true,
                  }) as string[]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-700">
                {t('einvoiceValidation:privacyTab.deleteNotice')}
              </p>
              <button
                type="button"
                onClick={onDeleteSessionData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-xs sm:text-sm font-semibold text-rose-900 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('einvoiceValidation:actions.deleteSessionData')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

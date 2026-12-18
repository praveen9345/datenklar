import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Layers,
  Lock,
  MessageSquare,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Upload,
  X,
} from 'lucide-react';
import { businessConfig, type SupportedLocale } from '../config/business';
import { checkCleanupQuota, checkPdfQuota, checkReportQuota, type UsageQuotaResult } from '../config/pricing';
import { getPagesScaleBucket, getRowsScaleBucket } from '../config/telemetry';
import { SYNTHETIC_RAW_ROWS } from '../config/content';
import { ROUTE_MAP } from '../i18n/routeMap';
import { useFeedbackDialog } from '../context/FeedbackContext';
import { useLicenseState, WorkspaceQuotaGate } from '../components/ProUpgradeBanner';
import {
  type CleanupFieldKey,
  type CleanupResult,
  type ColumnMapping,
  type ParsedTabularSheet,
} from '../domain/cleanupEngine';
import {
  buildSafeCsvExport,
  exportCleanupWorkbookBlob,
  exportMonthlyReportWorkbookBlob,
  exportPdfTableWorkbookBlob,
} from '../domain/exportWorkbook';
import {
  formatCurrencyCents,
  formatInteger,
  type CurrencyCode,
} from '../domain/moneyAndDates';
import {
  generateSampleInvoicePdfBytes,
  type PdfTableExtractionResult,
  type PdfTableUserOverride,
} from '../domain/pdfTableEngine';
import {
  buildSampleMonthlySourceFiles,
  DEFAULT_REPORT_RECIPE,
  type MonthlyReportResult,
  type ReportRecipe,
} from '../domain/reportEngine';
import { PdfVisualGridOverlay } from '../components/PdfVisualGridOverlay';
import { SeoHead } from '../components/SeoHead';
import { processPdfBuffer } from '../utils/pdfProcessor';
import { trackSuccessfulUse } from '../utils/telemetryClient';
import {
  applyBatchDialectToCleanup,
  applyBatchDialectToReport,
  buildMonthlyReportFromBuffers,
  buildMonthlyReportFromSheets,
  reextractPdfWithOverride,
  rerunCleanupWithMapping,
  resolveCleanupRow,
  runCleanupFromBuffer,
  runCleanupFromCsvText,
} from '../utils/workerClient';

interface WorkspacePageProps {
  locale: SupportedLocale;
}

type WorkspaceTab = 'cleanup' | 'pdf' | 'report';

const CLEANUP_FIELDS: readonly CleanupFieldKey[] = [
  'date',
  'orderId',
  'customer',
  'email',
  'city',
  'sku',
  'category',
  'amount',
  'currency',
  'debitCredit',
  'refundAmount',
];

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function buildSampleCleanupCsv(): string {
  const header = 'Order Date;Order ID;Customer;Email;City;Product ID;Amount';
  const rows = SYNTHETIC_RAW_ROWS.map((r) =>
    [r.orderDate, r.orderId, r.customerName, r.email, r.city, r.productCode, r.amountRaw].join(';')
  );
  return [header, ...rows].join('\n');
}

export default function WorkspacePage({ locale }: WorkspacePageProps) {
  const { t } = useTranslation(['workspace', 'common', 'example']);
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTabParam = searchParams.get('tab');
  const activeTab: WorkspaceTab =
    initialTabParam === 'pdf' || initialTabParam === 'report' ? initialTabParam : 'cleanup';

  const setActiveTab = (tab: WorkspaceTab) => {
    setSearchParams({ tab }, { replace: true });
  };

  // Tab 1: Cleanup state
  const [cleanupSheet, setCleanupSheet] = useState<ParsedTabularSheet | null>(null);
  const [cleanupResult, setCleanupResult] = useState<CleanupResult | null>(null);
  const [cleanupFileName, setCleanupFileName] = useState<string | null>(null);
  const [cleanupBufferCache, setCleanupBufferCache] = useState<ArrayBuffer | null>(null);
  const [dedupeKey, setDedupeKey] = useState<'order_date_amount' | 'order_id_only'>('order_date_amount');
  const [cleanupSubTab, setCleanupSubTab] = useState<'verified' | 'exceptions'>('verified');
  const [cleanupLoading, setCleanupLoading] = useState(false);
  const [cleanupError, setCleanupError] = useState<string | null>(null);
  const [mappingOpen, setMappingOpen] = useState(false);
  const [cleanupQuery, setCleanupQuery] = useState('');
  const [cleanupDragOver, setCleanupDragOver] = useState(false);
  const [resolutionDrafts, setResolutionDrafts] = useState<
    Record<string, { isoDate?: string; amountCents?: number }>
  >({});

  // Tab 2: PDF state
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfBufferCache, setPdfBufferCache] = useState<ArrayBuffer | null>(null);
  const [ocrEnabled, setOcrEnabled] = useState(false);
  const [pdfResult, setPdfResult] = useState<PdfTableExtractionResult | null>(null);
  const [pdfUserOverride, setPdfUserOverride] = useState<PdfTableUserOverride | undefined>(undefined);
  const [gridEditorOpen, setGridEditorOpen] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfProgressText, setPdfProgressText] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfQuery, setPdfQuery] = useState('');
  const [pdfDragOver, setPdfDragOver] = useState(false);

  // Tab 3: Monthly report state
  const [recipe, setRecipe] = useState<ReportRecipe>(DEFAULT_REPORT_RECIPE);
  const [reportSheets, setReportSheets] = useState<ParsedTabularSheet[] | null>(null);
  const [reportResult, setReportResult] = useState<MonthlyReportResult | null>(null);
  const [reportMappingsOpen, setReportMappingsOpen] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportDragOver, setReportDragOver] = useState(false);

  const isDe = locale === 'de-DE';
  const { license, isProActive } = useLicenseState();
  const {
    openFeedback,
    maybePromptAfterExport,
    postExportPromptTool,
    dismissPostExportPrompt,
  } = useFeedbackDialog();
  const [cleanupIsSample, setCleanupIsSample] = useState(false);
  const [pdfIsSample, setPdfIsSample] = useState(false);
  const [reportIsSample, setReportIsSample] = useState(false);

  const [cleanupQuotaBlock, setCleanupQuotaBlock] = useState<{
    quota: UsageQuotaResult;
    fileName: string;
    sheet: ParsedTabularSheet;
    result: CleanupResult;
  } | null>(null);
  const [pdfQuotaBlock, setPdfQuotaBlock] = useState<{
    quota: UsageQuotaResult;
    result: PdfTableExtractionResult;
  } | null>(null);
  const [reportQuotaBlock, setReportQuotaBlock] = useState<{
    quota: UsageQuotaResult;
    sheets: ParsedTabularSheet[];
    report: MonthlyReportResult;
  } | null>(null);

  const processCleanupFile = async (file: File) => {
    setCleanupError(null);
    setCleanupQuotaBlock(null);
    if (file.size > businessConfig.maxUploadSizeBytes) {
      setCleanupError(t('workspace:common.fileTooLarge', { maxMb: businessConfig.maxUploadSizeMb }));
      return;
    }
    const lower = file.name.toLowerCase();
    if (file.size === 0 || (!lower.endsWith('.xlsx') && !lower.endsWith('.csv') && !lower.endsWith('.tsv') && !lower.endsWith('.txt'))) {
      setCleanupError(t('workspace:common.unsupportedFormat'));
      return;
    }

    setCleanupLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const { sheet, result } = await runCleanupFromBuffer(buffer, file.name, { dedupeKey });
      if (sheet.headers.length === 0) {
        setCleanupError(t('workspace:common.unsupportedFormat'));
        return;
      }
      const quota = checkCleanupQuota(sheet.rows.length, isProActive);
      if (!quota.allowed) {
        setCleanupFileName(file.name);
        setCleanupBufferCache(buffer);
        setCleanupSheet(null);
        setCleanupResult(null);
        setCleanupQuotaBlock({ quota, fileName: file.name, sheet, result });
        return;
      }
      setCleanupFileName(file.name);
      setCleanupIsSample(false);
      setCleanupBufferCache(buffer);
      setCleanupSheet(sheet);
      setCleanupResult(result);
      setCleanupQuery('');
      setResolutionDrafts({});
      setCleanupSubTab(result.exceptionRows.length > 0 ? 'exceptions' : 'verified');
      const missingCore =
        result.mapping.date === undefined ||
        result.mapping.orderId === undefined ||
        result.mapping.amount === undefined;
      setMappingOpen(missingCore);
    } catch {
      setCleanupError(t('workspace:common.unsupportedFormat'));
    } finally {
      setCleanupLoading(false);
    }
  };

  const handleCleanupFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processCleanupFile(file);
  };

  const handleLoadSampleCleanup = async () => {
    setCleanupError(null);
    setCleanupLoading(true);
    try {
      const csvText = buildSampleCleanupCsv();
      const { sheet, result } = await runCleanupFromCsvText(csvText, 'sample-orders-2026-11.csv', {
        dedupeKey,
      });
      setCleanupFileName('sample-orders-2026-11.csv');
      setCleanupIsSample(true);
      setCleanupSheet(sheet);
      setCleanupResult(result);
      setCleanupQuery('');
      setResolutionDrafts({});
      setCleanupSubTab(result.exceptionRows.length > 0 ? 'exceptions' : 'verified');
      setMappingOpen(false);
    } finally {
      setCleanupLoading(false);
    }
  };

  const handleUpdateMapping = async (field: CleanupFieldKey, colIndexRaw: string) => {
    if (!cleanupSheet || !cleanupResult) return;
    const nextMapping: ColumnMapping = { ...cleanupResult.mapping };
    if (colIndexRaw === '') {
      delete nextMapping[field];
    } else {
      nextMapping[field] = Number(colIndexRaw);
    }
    setCleanupLoading(true);
    try {
      const { result } = await rerunCleanupWithMapping(cleanupSheet, nextMapping, { dedupeKey });
      setCleanupResult(result);
    } finally {
      setCleanupLoading(false);
    }
  };

  const handleDedupeModeChange = async (mode: 'order_date_amount' | 'order_id_only') => {
    setDedupeKey(mode);
    if (!cleanupSheet || !cleanupResult) return;
    setCleanupLoading(true);
    try {
      const { result } = await rerunCleanupWithMapping(cleanupSheet, cleanupResult.mapping, {
        dedupeKey: mode,
      });
      setCleanupResult(result);
    } finally {
      setCleanupLoading(false);
    }
  };

  const handleResolveRow = async (rowId: string, action: 'confirm_clean' | 'discard_duplicate') => {
    if (!cleanupResult) return;
    const row = cleanupResult.exceptionRows.find((r) => r.rowId === rowId);
    const draft = resolutionDrafts[rowId];
    const resolvedIsoDate = draft?.isoDate ?? row?.resolutionCandidates?.dates?.[0]?.isoDate;
    const resolvedAmountCents = draft?.amountCents ?? row?.resolutionCandidates?.amounts?.[0]?.cents;

    const updated = await resolveCleanupRow(cleanupResult, {
      rowId,
      action,
      resolvedIsoDate,
      resolvedAmountCents,
    });
    setCleanupResult(updated);
  };

  const handleSwitchCleanupSheet = async (sheetName: string) => {
    if (!cleanupBufferCache || !cleanupFileName) return;
    setCleanupLoading(true);
    try {
      const { sheet, result } = await runCleanupFromBuffer(
        cleanupBufferCache,
        cleanupFileName,
        { dedupeKey },
        sheetName
      );
      setCleanupSheet(sheet);
      setCleanupResult(result);
      setCleanupQuery('');
      setResolutionDrafts({});
      setCleanupSubTab(result.exceptionRows.length > 0 ? 'exceptions' : 'verified');
    } finally {
      setCleanupLoading(false);
    }
  };

  const handleBatchDialectApply = async (patch: {
    dateSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy';
    numberLocale?: 'de-DE' | 'en-GB';
  }) => {
    if (!cleanupResult) return;
    const updated = await applyBatchDialectToCleanup(cleanupResult, patch);
    setCleanupResult(updated);
  };

  const runPdfExtraction = async (
    buffer: ArrayBuffer,
    name: string,
    withOcr: boolean,
    override?: PdfTableUserOverride
  ) => {
    setPdfError(null);
    setPdfQuotaBlock(null);
    setPdfLoading(true);
    setPdfProgressText(null);
    setPdfFileName(name);
    setPdfBufferCache(buffer);
    setPdfUserOverride(override);
    setPdfQuery('');
    try {
      const result = await processPdfBuffer(buffer, {
        maxPages: isProActive ? 250 : 50,
        runOcrOnScanned: withOcr,
        userOverride: override,
        onProgress: ({ phase, page, totalPages }) => {
          const phaseLabel = isDe
            ? phase === 'ocr'
              ? 'Texterkennung'
              : 'Seite'
            : phase.toUpperCase();
          setPdfProgressText(`${phaseLabel} ${page}/${totalPages}`);
        },
      });
      const quota = checkPdfQuota(result.totalPages, isProActive);
      if (!quota.allowed) {
        setPdfResult(null);
        setPdfQuotaBlock({ quota, result });
        return;
      }
      setPdfResult(result);
    } catch {
      setPdfError(t('workspace:common.unsupportedFormat'));
    } finally {
      setPdfLoading(false);
      setPdfProgressText(null);
    }
  };

  const handleApplyPdfOverride = async (override: PdfTableUserOverride) => {
    if (!pdfResult) return;
    if (pdfResult.rawItems && pdfResult.rawItems.length > 0) {
      setPdfLoading(true);
      try {
        const next = await reextractPdfWithOverride({
          items: pdfResult.rawItems,
          totalPages: pdfResult.totalPages,
          scannedPagesDetected: pdfResult.scannedPagesDetected,
          vectorLines: pdfResult.vectorLines,
          userOverride: override,
          skewAnglesByPage: pdfResult.skewAnglesByPage,
          wasTruncatedByPageLimit: pdfResult.wasTruncatedByPageLimit,
        });
        setPdfUserOverride(override);
        setPdfResult(next);
      } finally {
        setPdfLoading(false);
      }
    } else if (pdfBufferCache && pdfFileName) {
      await runPdfExtraction(pdfBufferCache, pdfFileName, ocrEnabled, override);
    }
  };

  const processPdfFile = async (file: File) => {
    if (file.size > businessConfig.maxUploadSizeBytes) {
      setPdfError(t('workspace:common.fileTooLarge', { maxMb: businessConfig.maxUploadSizeMb }));
      return;
    }
    if (file.size === 0 || !file.name.toLowerCase().endsWith('.pdf')) {
      setPdfError(t('workspace:common.unsupportedFormat'));
      return;
    }
    const buf = await file.arrayBuffer();
    setPdfIsSample(false);
    await runPdfExtraction(buf, file.name, ocrEnabled);
  };

  const handlePdfFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processPdfFile(file);
  };

  const handleLoadSamplePdf = async () => {
    const bytes = generateSampleInvoicePdfBytes();
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    setPdfIsSample(true);
    await runPdfExtraction(buffer, 'synthetic-supplier-statement.pdf', ocrEnabled);
  };

  const processReportFiles = async (fileList: File[]) => {
    if (fileList.length === 0) return;

    setReportError(null);
    setReportQuotaBlock(null);
    for (const file of fileList) {
      if (file.size > businessConfig.maxUploadSizeBytes) {
        setReportError(t('workspace:common.fileTooLarge', { maxMb: businessConfig.maxUploadSizeMb }));
        return;
      }
      const lower = file.name.toLowerCase();
      if (file.size === 0 || (!lower.endsWith('.csv') && !lower.endsWith('.tsv') && !lower.endsWith('.xlsx') && !lower.endsWith('.txt'))) {
        setReportError(t('workspace:common.unsupportedFormat'));
        return;
      }
    }

    setReportLoading(true);
    try {
      const filesWithBuf = await Promise.all(
        fileList.map(async (f) => ({ fileName: f.name, buffer: await f.arrayBuffer() }))
      );
      const { sheets, report } = await buildMonthlyReportFromBuffers(filesWithBuf, recipe);
      if (sheets.every((s) => s.headers.length === 0)) {
        setReportError(t('workspace:common.unsupportedFormat'));
        return;
      }
      const totalRows = sheets.reduce((sum, s) => sum + s.rows.length, 0);
      const quota = checkReportQuota(fileList.length, totalRows, isProActive);
      if (!quota.allowed) {
        setReportSheets(null);
        setReportResult(null);
        setReportQuotaBlock({ quota, sheets, report });
        return;
      }
      setReportSheets(sheets);
      setReportIsSample(false);
      setReportResult(report);
    } catch {
      setReportError(t('workspace:common.unsupportedFormat'));
    } finally {
      setReportLoading(false);
    }
  };

  const handleReportFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files ?? []);
    e.target.value = '';
    await processReportFiles(fileList);
  };

  const handleLoadSampleMonthlyReport = async () => {
    setReportError(null);
    setReportLoading(true);
    try {
      const sampleFiles = buildSampleMonthlySourceFiles();
      const encoder = new TextEncoder();
      const filesWithBuf = sampleFiles.map((f) => {
        const bytes = encoder.encode(f.content);
        return {
          fileName: f.name,
          buffer: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer,
        };
      });
      const { sheets, report } = await buildMonthlyReportFromBuffers(filesWithBuf, recipe);
      setReportSheets(sheets);
      setReportIsSample(true);
      setReportResult(report);
    } finally {
      setReportLoading(false);
    }
  };

  const handleRecipeGroupChange = async (groupByField: ReportRecipe['groupByField']) => {
    const nextRecipe: ReportRecipe = { ...recipe, groupByField };
    setRecipe(nextRecipe);
    if (!reportSheets) return;
    setReportLoading(true);
    try {
      const { report } = await buildMonthlyReportFromSheets(reportSheets, nextRecipe);
      setReportResult(report);
    } finally {
      setReportLoading(false);
    }
  };

  const handleReportBatchDialectApply = async (patch: {
    dateSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy';
    numberLocale?: 'de-DE' | 'en-GB';
  }) => {
    if (!reportResult) return;
    setReportLoading(true);
    try {
      const updated = await applyBatchDialectToReport(reportResult, patch);
      setReportResult(updated);
      setRecipe(updated.recipe);
    } finally {
      setReportLoading(false);
    }
  };

  const handleImportRecipe = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<ReportRecipe>;
      const validGroupBy =
        parsed.groupByField === 'category' ||
        parsed.groupByField === 'sku' ||
        parsed.groupByField === 'sourceFile' ||
        parsed.groupByField === 'month';
      if (parsed.recipeVersion === 1 && validGroupBy && parsed.groupByField) {
        const nextRecipe: ReportRecipe = {
          recipeVersion: 1,
          recipeName: typeof parsed.recipeName === 'string' ? parsed.recipeName : DEFAULT_REPORT_RECIPE.recipeName,
          requiredLogicalFields: ['date', 'orderId', 'amount'],
          groupByField: parsed.groupByField,
          dedupeKey: parsed.dedupeKey === 'order_id_only' ? 'order_id_only' : 'order_date_amount',
          toleranceCents: typeof parsed.toleranceCents === 'number' ? parsed.toleranceCents : 0,
          ...(parsed.dateSlashHint === 'dd/mm/yyyy' || parsed.dateSlashHint === 'mm/dd/yyyy'
            ? { dateSlashHint: parsed.dateSlashHint }
            : {}),
          ...(parsed.numberLocaleHint === 'de-DE' || parsed.numberLocaleHint === 'en-GB'
            ? { numberLocaleHint: parsed.numberLocaleHint }
            : {}),
        };
        setRecipe(nextRecipe);
        if (reportSheets) {
          const { report } = await buildMonthlyReportFromSheets(reportSheets, nextRecipe);
          setReportResult(report);
        }
      } else {
        setReportError(t('workspace:common.unsupportedFormat'));
      }
    } catch {
      setReportError(t('workspace:common.unsupportedFormat'));
    }
  };

  const filteredVerifiedRows = useMemo(() => {
    if (!cleanupResult) return [];
    const q = cleanupQuery.trim().toLowerCase();
    if (!q) return cleanupResult.verifiedRows;
    return cleanupResult.verifiedRows.filter((r) =>
      [r.orderId, r.customer, r.city, r.sku, r.isoDate, r.email]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [cleanupResult, cleanupQuery]);

  const filteredExceptionRows = useMemo(() => {
    if (!cleanupResult) return [];
    const q = cleanupQuery.trim().toLowerCase();
    if (!q) return cleanupResult.exceptionRows;
    return cleanupResult.exceptionRows.filter((r) =>
      [r.orderId, r.customer, r.city, r.sku, r.rawDate, r.rawAmount, r.email]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [cleanupResult, cleanupQuery]);

  const filteredPdfRows = useMemo(() => {
    if (!pdfResult) return [];
    const q = pdfQuery.trim().toLowerCase();
    if (!q) return pdfResult.rows;
    return pdfResult.rows.filter((r) =>
      r.cells.some((c) => `${c.raw} ${c.normalised}`.toLowerCase().includes(q))
    );
  }, [pdfResult, pdfQuery]);

  const mappedFieldCount = useMemo(() => {
    if (!cleanupResult) return 0;
    return CLEANUP_FIELDS.filter((f) => cleanupResult.mapping[f] !== undefined).length;
  }, [cleanupResult]);

  const tabItems: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = useMemo(
    () => [
      { id: 'cleanup', label: t('workspace:tabs.cleanup'), icon: <FileSpreadsheet className="h-4 w-4" aria-hidden="true" /> },
      { id: 'pdf', label: t('workspace:tabs.pdf'), icon: <FileText className="h-4 w-4" aria-hidden="true" /> },
      { id: 'report', label: t('workspace:tabs.report'), icon: <Layers className="h-4 w-4" aria-hidden="true" /> },
    ],
    [t]
  );

  return (
    <>
      <SeoHead routeKey="workspace" locale={locale} />
      <div className="py-8 sm:py-12 bg-slate-50 min-h-[75vh]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Workbench Top Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 mb-2">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('workspace:privacyNotice')}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                {t('workspace:title')}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                {t('workspace:subtitle')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {license ? (
                <span className="text-xs font-semibold text-emerald-800">
                  {license.tier === 'team' ? t('workspace:licensing.teamBadge') : t('workspace:licensing.proBadge')}
                </span>
              ) : isProActive ? (
                <p className="text-xs font-semibold text-slate-700">
                  <strong className="font-extrabold text-red-700 mr-1.5">
                    {isDe ? 'In der Startphase kostenlos:' : 'Free during launch phase:'}
                  </strong>
                  <span>{t('workspace:licensing.promoBadge')}</span>
                </p>
              ) : (
                <span className="text-xs font-semibold text-slate-600">{t('workspace:licensing.freeBadge')}</span>
              )}
              {!isProActive && (
                <Link
                  to={ROUTE_MAP.pricing[locale]}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  {t('workspace:licensing.activatePrompt')}
                </Link>
              )}
              <button
                type="button"
                onClick={() => openFeedback({ tool: activeTab })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('common:feedback.triggerBtn')}</span>
              </button>
            </div>
          </div>

          {/* Segmented Workbench Tool Switcher (3 Worker Tabs + Direct 4th E-Invoice Engine Link) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs">
            <div role="tablist" aria-label={t('workspace:title')} className="contents">
              {tabItems.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`workspace-tab-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`workspace-panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-blue-700 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                    }`}
                  >
                    {tab.icon}
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <Link
              id="workspace-tab-einvoice"
              to={ROUTE_MAP.einvoiceValidator[locale]}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-800 transition-all whitespace-nowrap"
            >
              <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t('workspace:tabs.einvoice')}</span>
            </Link>
          </div>

          {/* ============================================================== */}
          {/* TAB 1: EXCEL & CSV CLEANUP */}
          {/* ============================================================== */}
          {activeTab === 'cleanup' && (
            <section
              id="workspace-panel-cleanup"
              role="tabpanel"
              aria-labelledby="workspace-tab-cleanup"
              className="space-y-5"
            >
              {/* Upload & Controls Card */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="max-w-2xl">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-950">{t('workspace:cleanup.heading')}</h2>
                    <p className="text-sm text-slate-600 mt-1">{t('workspace:cleanup.description')}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleLoadSampleCleanup}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <span>{t('workspace:common.loadSample')}</span>
                    </button>
                    {cleanupResult && (
                      <button
                        type="button"
                        onClick={() => {
                          setCleanupSheet(null);
                          setCleanupResult(null);
                          setCleanupFileName(null);
                          setCleanupError(null);
                          setCleanupQuery('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('workspace:common.clearResult')}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Drag & Drop Dropzone */}
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setCleanupDragOver(true);
                  }}
                  onDragLeave={() => setCleanupDragOver(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setCleanupDragOver(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) await processCleanupFile(file);
                  }}
                  className={`flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border-2 border-dashed px-5 py-5 transition-colors cursor-pointer ${
                    cleanupDragOver
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3.5 text-center sm:text-left">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {cleanupFileName
                          ? cleanupFileName
                          : t('workspace:common.dropHeading')}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isDe
                          ? 'Datei hierher ziehen oder auswählen (.xlsx, .csv, .tsv, .txt · max. 10 MB · lokal im Browser)'
                          : 'Drag & drop or click to browse (.xlsx, .csv, .tsv, .txt · max 10 MB · local in browser)'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 shrink-0">
                    {t('workspace:common.dropOrSelect')}
                  </span>
                  <input
                    type="file"
                    accept=".xlsx,.csv,.tsv,.txt"
                    onChange={handleCleanupFileChange}
                    className="sr-only"
                  />
                </label>

                {/* Options row */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
                  <div className="flex flex-wrap items-center gap-4 min-w-0 max-w-full">
                    <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                      <label htmlFor="cleanup-dedupe-mode" className="font-semibold text-slate-700">
                        {t('workspace:cleanup.dedupeLabel')}:
                      </label>
                      <select
                        id="cleanup-dedupe-mode"
                        value={dedupeKey}
                        onChange={(e) => handleDedupeModeChange(e.target.value as 'order_date_amount' | 'order_id_only')}
                        className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                      >
                        <option value="order_date_amount">{t('workspace:cleanup.dedupeModes.order_date_amount')}</option>
                        <option value="order_id_only">{t('workspace:cleanup.dedupeModes.order_id_only')}</option>
                      </select>
                    </div>

                    {cleanupSheet?.availableSheets && cleanupSheet.availableSheets.length > 1 && (
                      <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                        <label htmlFor="cleanup-sheet-select" className="font-semibold text-slate-700">
                          {t('workspace:cleanup.sheetLabel')}:
                        </label>
                        <select
                          id="cleanup-sheet-select"
                          value={cleanupSheet.sheetName}
                          onChange={(e) => handleSwitchCleanupSheet(e.target.value)}
                          className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                        >
                          {cleanupSheet.availableSheets.map((sn) => (
                            <option key={sn} value={sn}>
                              {sn}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {!cleanupResult && !cleanupLoading && (
                    <p className="text-xs text-slate-500">{t('workspace:common.emptyPrompt')}</p>
                  )}
                </div>

                {cleanupError && (
                  <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                    <span>{cleanupError}</span>
                  </div>
                )}

                {cleanupLoading && (
                  <p role="status" className="text-sm font-semibold text-blue-700">
                    {t('workspace:common.processing')}
                  </p>
                )}

                {cleanupQuotaBlock && (
                  <WorkspaceQuotaGate
                    locale={locale}
                    exceededMetric="rows"
                    actualCount={cleanupQuotaBlock.quota.actualCount}
                    limitCount={cleanupQuotaBlock.quota.limitCount}
                    onUnlocked={() => {
                      setCleanupFileName(cleanupQuotaBlock.fileName);
                      setCleanupSheet(cleanupQuotaBlock.sheet);
                      setCleanupResult(cleanupQuotaBlock.result);
                      setCleanupQuery('');
                      setResolutionDrafts({});
                      setCleanupSubTab(cleanupQuotaBlock.result.exceptionRows.length > 0 ? 'exceptions' : 'verified');
                      setCleanupQuotaBlock(null);
                    }}
                  />
                )}
              </div>

              {cleanupResult && cleanupSheet && (
                <>
                  {cleanupSheet.truncated && (
                    <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-950">
                      {t('workspace:common.truncatedWarning')}
                    </div>
                  )}

                  {(cleanupSheet.datevDetected ||
                    (cleanupResult.extraHeaders && cleanupResult.extraHeaders.length > 0) ||
                    cleanupResult.columnDialects?.hasMixedCurrencies) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {cleanupSheet.datevDetected && (
                        <span className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-medium text-blue-900">
                          {t('workspace:cleanup.datevDetected')}
                        </span>
                      )}
                      {cleanupResult.extraHeaders && cleanupResult.extraHeaders.length > 0 && (
                        <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700">
                          {t('workspace:cleanup.extraColumnsNotice', {
                            count: cleanupResult.extraHeaders.length,
                          })}
                        </span>
                      )}
                      {cleanupResult.columnDialects?.hasMixedCurrencies && (
                        <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 font-medium text-amber-900">
                          {t('workspace:cleanup.mixedCurrencyNotice')}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Unified Metrics & Control-Total Ledger Card */}
                  <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        {cleanupResult.controlTotal.statusKey === 'difference_exceeds_tolerance' ? (
                          <AlertTriangle className="h-4 w-4 text-red-700 shrink-0" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        )}
                        <div>
                          <h3 className="text-sm font-bold text-slate-950">
                            {t('workspace:common.controlTotalTitle')}
                          </h3>
                          <p
                            className={`text-xs font-semibold ${
                              cleanupResult.controlTotal.statusKey === 'difference_exceeds_tolerance'
                                ? 'text-red-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {t(`example:controlTotalDesigner.statuses.${cleanupResult.controlTotal.statusKey}`)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const blob = await exportCleanupWorkbookBlob(cleanupResult);
                            triggerBlobDownload(blob, 'tabklar-cleaned-workbook.xlsx');
                            void trackSuccessfulUse({
                              tool: 'cleanup',
                              action: 'export_xlsx',
                              locale,
                              isSample: cleanupIsSample,
                              scaleBucket: getRowsScaleBucket(cleanupResult.changeLog.totalSourceRows),
                            });
                            maybePromptAfterExport('cleanup', cleanupIsSample);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('workspace:common.downloadXlsx')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const csv = buildSafeCsvExport(cleanupResult.verifiedRows);
                            triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'tabklar-cleaned.csv');
                            void trackSuccessfulUse({
                              tool: 'cleanup',
                              action: 'export_csv',
                              locale,
                              isSample: cleanupIsSample,
                              scaleBucket: getRowsScaleBucket(cleanupResult.verifiedRows.length),
                            });
                            maybePromptAfterExport('cleanup', cleanupIsSample);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('workspace:common.downloadCsv')}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 tabular-nums">
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.rowsLabel')}</p>
                        <p className="text-lg font-extrabold text-slate-950 mt-1">
                          {formatInteger(cleanupResult.changeLog.totalSourceRows, locale)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.verifiedLabel')}</p>
                        <p className="text-lg font-extrabold text-emerald-700 mt-1">
                          {formatInteger(cleanupResult.changeLog.verifiedCount, locale)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.exceptionsLabel')}</p>
                        <p className="text-lg font-extrabold text-amber-700 mt-1">
                          {formatInteger(cleanupResult.changeLog.exceptionCount, locale)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.duplicatesLabel')}</p>
                        <p className="text-lg font-extrabold text-slate-950 mt-1">
                          {formatInteger(cleanupResult.changeLog.duplicatesIsolated, locale)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.sourceTotal')}</p>
                        <p className="text-sm font-mono font-bold text-slate-950 mt-1.5">
                          {formatCurrencyCents(cleanupResult.sourceAmountCents, locale, cleanupResult.columnDialects?.dominantCurrency)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.outputTotal')}</p>
                        <p className="text-sm font-mono font-bold text-emerald-700 mt-1.5">
                          {formatCurrencyCents(cleanupResult.outputAmountCents, locale, cleanupResult.columnDialects?.dominantCurrency)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.excludedTotal')}</p>
                        <p className="text-sm font-mono font-bold text-amber-700 mt-1.5">
                          {formatCurrencyCents(cleanupResult.excludedAmountCents, locale, cleanupResult.columnDialects?.dominantCurrency)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-semibold text-slate-500">{t('workspace:common.difference')}</p>
                        <p className="text-sm font-mono font-bold text-slate-950 mt-1.5">
                          {formatCurrencyCents(cleanupResult.controlTotal.adjustedAmountDifferenceCents, locale, cleanupResult.columnDialects?.dominantCurrency)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Collapsible Column Mapping */}
                  <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
                    <button
                      type="button"
                      onClick={() => setMappingOpen((v) => !v)}
                      aria-expanded={mappingOpen}
                      className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-slate-50/70 transition-colors cursor-pointer rounded-xl"
                    >
                      <div className="flex items-center gap-2.5">
                        <SlidersHorizontal className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        <span className="text-sm font-bold text-slate-900">
                          {t('workspace:cleanup.mappingHeading')}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          ({mappedFieldCount}/{CLEANUP_FIELDS.length})
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-500 transition-transform ${mappingOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    {mappingOpen && (
                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                        {CLEANUP_FIELDS.map((field) => (
                          <div key={field}>
                            <label
                              htmlFor={`map-${field}`}
                              className="block text-xs font-semibold text-slate-600 mb-1 truncate"
                            >
                              {t(`workspace:cleanup.fields.${field}`)}
                            </label>
                            <select
                              id={`map-${field}`}
                              value={cleanupResult.mapping[field] ?? ''}
                              onChange={(e) => handleUpdateMapping(field, e.target.value)}
                              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900"
                            >
                              <option value="">{t('workspace:cleanup.unmapped')}</option>
                              {cleanupSheet.headers.map((h, colIdx) => (
                                <option key={`${h}-${colIdx}`} value={colIdx}>
                                  {h}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Results Data Table & Exception Queue */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setCleanupSubTab('verified')}
                          className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                            cleanupSubTab === 'verified'
                              ? 'bg-blue-700 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {t('workspace:cleanup.cleanTab')} ({formatInteger(cleanupResult.verifiedRows.length, locale)})
                        </button>
                        <button
                          type="button"
                          onClick={() => setCleanupSubTab('exceptions')}
                          className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                            cleanupSubTab === 'exceptions'
                              ? 'bg-amber-700 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {t('workspace:cleanup.exceptionsTab')} ({formatInteger(cleanupResult.exceptionRows.length, locale)})
                        </button>
                      </div>

                      <div className="relative w-full sm:w-64">
                        <Search
                          className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={cleanupQuery}
                          onChange={(e) => setCleanupQuery(e.target.value)}
                          placeholder={isDe ? 'Zeilen filtern (ID, Kunde, SKU)…' : 'Filter rows (ID, customer, SKU)…'}
                          aria-label={isDe ? 'Ergebniszeilen filtern' : 'Filter result rows'}
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white"
                        />
                      </div>
                    </div>

                    {cleanupSubTab === 'verified' && (
                      <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                              <th className="py-2.5 px-3 font-semibold">#</th>
                              <th className="py-2.5 px-3 font-semibold">{t('workspace:cleanup.fields.date')}</th>
                              <th className="py-2.5 px-3 font-semibold">{t('workspace:cleanup.fields.orderId')}</th>
                              <th className="py-2.5 px-3 font-semibold">{t('workspace:cleanup.fields.customer')}</th>
                              <th className="py-2.5 px-3 font-semibold">{t('workspace:cleanup.fields.city')}</th>
                              <th className="py-2.5 px-3 font-semibold">{t('workspace:cleanup.fields.sku')}</th>
                              <th className="py-2.5 px-3 font-semibold text-right">{t('workspace:cleanup.fields.amount')}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 tabular-nums">
                            {filteredVerifiedRows.slice(0, 150).map((row) => (
                              <tr key={row.rowId} className="hover:bg-slate-50/80 transition-colors">
                                <td className="py-2.5 px-3 text-slate-400 font-mono text-xs">{row.sourceRowNumber}</td>
                                <td className="py-2.5 px-3 font-mono text-xs text-slate-800">{row.isoDate || '—'}</td>
                                <td className="py-2.5 px-3 font-mono text-xs font-medium text-slate-900">{row.orderId || '—'}</td>
                                <td className="py-2.5 px-3 text-slate-800">{row.customer || '—'}</td>
                                <td className="py-2.5 px-3 text-slate-700">{row.city || '—'}</td>
                                <td className="py-2.5 px-3 font-mono text-xs text-slate-600">{row.sku || '—'}</td>
                                <td className="py-2.5 px-3 font-mono text-xs font-semibold text-right text-slate-950">
                                  {formatCurrencyCents(row.amountCents, locale, row.currency)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {cleanupSubTab === 'exceptions' && (
                      <div className="space-y-3">
                        {cleanupResult.exceptionRows.some(
                          (r) =>
                            r.exceptionReasons.includes('ambiguous_date') ||
                            r.exceptionReasons.includes('ambiguous_amount')
                        ) && (
                          <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                            <span className="font-semibold text-blue-950">
                              {t('workspace:cleanup.batchDialectTitle')}
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {cleanupResult.exceptionRows.some((r) => r.exceptionReasons.includes('ambiguous_date')) && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleBatchDialectApply({ dateSlashFormat: 'dd/mm/yyyy' })}
                                    className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                                  >
                                    {t('workspace:cleanup.batchApplyDdMm')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleBatchDialectApply({ dateSlashFormat: 'mm/dd/yyyy' })}
                                    className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                                  >
                                    {t('workspace:cleanup.batchApplyMmDd')}
                                  </button>
                                </>
                              )}
                              {cleanupResult.exceptionRows.some((r) => r.exceptionReasons.includes('ambiguous_amount')) && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleBatchDialectApply({ numberLocale: 'de-DE' })}
                                    className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                                  >
                                    {t('workspace:cleanup.batchApplyDeNum')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleBatchDialectApply({ numberLocale: 'en-GB' })}
                                    className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                                  >
                                    {t('workspace:cleanup.batchApplyEnNum')}
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}

                        {filteredExceptionRows.length === 0 ? (
                          <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                            {t('workspace:cleanup.noExceptions')}
                          </p>
                        ) : (
                          filteredExceptionRows.slice(0, 100).map((row) => {
                            const draft = resolutionDrafts[row.rowId] ?? {};
                            return (
                              <div
                                key={row.rowId}
                                className="rounded-lg border border-amber-200 bg-amber-50/40 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs sm:text-sm"
                              >
                                <div className="space-y-1">
                                  <p className="font-mono font-semibold text-slate-950">
                                    #{row.sourceRowNumber} · {row.orderId || (isDe ? 'Ohne ID' : 'NO-ID')} · {row.customer || '—'}
                                  </p>
                                  <p className="text-amber-900 font-semibold text-xs">
                                    {row.exceptionReasons
                                      .map((code) => t(`workspace:cleanup.reasonLabels.${code}`))
                                      .join(' · ')}
                                  </p>
                                  <p className="text-xs text-slate-600 font-mono">
                                    {row.rawDate || '—'} | {row.rawAmount || '—'} | {row.email || '—'}
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  {row.resolutionCandidates?.dates && row.resolutionCandidates.dates.length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs text-slate-600">{t('workspace:cleanup.resolveDatePrompt')}</span>
                                      <select
                                        value={draft.isoDate ?? row.resolutionCandidates.dates[0].isoDate}
                                        onChange={(e) =>
                                          setResolutionDrafts((prev) => ({
                                            ...prev,
                                            [row.rowId]: { ...prev[row.rowId], isoDate: e.target.value },
                                          }))
                                        }
                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                      >
                                        {row.resolutionCandidates.dates.map((cand) => (
                                          <option key={cand.isoDate} value={cand.isoDate}>
                                            {cand.label}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}

                                  {row.resolutionCandidates?.amounts && row.resolutionCandidates.amounts.length > 0 && (
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs text-slate-600">{t('workspace:cleanup.resolveAmountPrompt')}</span>
                                      <select
                                        value={draft.amountCents ?? row.resolutionCandidates.amounts[0].cents}
                                        onChange={(e) =>
                                          setResolutionDrafts((prev) => ({
                                            ...prev,
                                            [row.rowId]: { ...prev[row.rowId], amountCents: Number(e.target.value) },
                                          }))
                                        }
                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums"
                                      >
                                        {row.resolutionCandidates.amounts.map((cand) => (
                                          <option key={cand.cents} value={cand.cents}>
                                            {formatCurrencyCents(cand.cents, locale, row.currency ?? cleanupResult.columnDialects?.dominantCurrency)}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}

                                  {row.exceptionReasons.includes('duplicate_row') ? (
                                    <button
                                      type="button"
                                      onClick={() => handleResolveRow(row.rowId, 'discard_duplicate')}
                                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                                    >
                                      {t('workspace:cleanup.discardDuplicate')}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleResolveRow(row.rowId, 'confirm_clean')}
                                      className="rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
                                    >
                                      {t('workspace:cleanup.confirmRow')}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

          {/* ============================================================== */}
          {/* TAB 2: PDF TO EXCEL */}
          {/* ============================================================== */}
          {activeTab === 'pdf' && (
            <section
              id="workspace-panel-pdf"
              role="tabpanel"
              aria-labelledby="workspace-tab-pdf"
              className="space-y-5"
            >
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="max-w-2xl">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-950">{t('workspace:pdf.heading')}</h2>
                    <p className="text-sm text-slate-600 mt-1">{t('workspace:pdf.description')}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleLoadSamplePdf}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <span>{t('workspace:pdf.loadSamplePdf')}</span>
                    </button>
                  </div>
                </div>

                {/* PDF Drag & Drop Dropzone */}
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setPdfDragOver(true);
                  }}
                  onDragLeave={() => setPdfDragOver(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setPdfDragOver(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) await processPdfFile(file);
                  }}
                  className={`flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border-2 border-dashed px-5 py-5 transition-colors cursor-pointer ${
                    pdfDragOver
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3.5 text-center sm:text-left">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {pdfFileName ? pdfFileName : t('workspace:pdf.selectPdfHeading')}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isDe
                          ? 'PDF-Datei hierher ziehen oder auswählen (.pdf · max. 10 MB · lokal im Browser)'
                          : 'Drag & drop or click to browse (.pdf · max 10 MB · local in browser)'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 shrink-0">
                    {t('workspace:pdf.selectPdf')}
                  </span>
                  <input type="file" accept=".pdf" onChange={handlePdfFileChange} className="sr-only" />
                </label>

                <label className="flex items-start gap-2.5 pt-1 text-xs sm:text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ocrEnabled}
                    onChange={async (e) => {
                      const next = e.target.checked;
                      setOcrEnabled(next);
                      if (next && pdfBufferCache && pdfFileName) {
                        await runPdfExtraction(pdfBufferCache, pdfFileName, true);
                      }
                    }}
                    className="mt-0.5 rounded border-slate-300 text-blue-700"
                  />
                  <span>{t('workspace:pdf.ocrToggle')}</span>
                </label>

                {pdfError && (
                  <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                    <span>{pdfError}</span>
                  </div>
                )}

                {pdfLoading && (
                  <p role="status" className="text-sm font-semibold text-blue-700">
                    {t('workspace:common.processing')} {pdfProgressText ? `(${pdfProgressText})` : ''}
                  </p>
                )}

                {!pdfResult && !pdfLoading && !pdfQuotaBlock && (
                  <p className="text-xs text-slate-500">{t('workspace:common.emptyPrompt')}</p>
                )}

                {pdfQuotaBlock && (
                  <WorkspaceQuotaGate
                    locale={locale}
                    exceededMetric="pages"
                    actualCount={pdfQuotaBlock.quota.actualCount}
                    limitCount={pdfQuotaBlock.quota.limitCount}
                    onUnlocked={() => {
                      setPdfResult(pdfQuotaBlock.result);
                      setPdfQuotaBlock(null);
                    }}
                  />
                )}
              </div>

              {pdfResult && (
                <>
                  <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 tabular-nums">
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:pdf.pagesCount')}</p>
                        <p className="text-2xl font-extrabold text-slate-950 mt-1">{pdfResult.totalPages}</p>
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:pdf.scannedDetected')}</p>
                        <p className="text-2xl font-extrabold text-slate-950 mt-1">{pdfResult.scannedPagesDetected.length}</p>
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:pdf.flaggedCount')}</p>
                        <p className="text-2xl font-extrabold text-amber-700 mt-1">{pdfResult.flaggedCellCount}</p>
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:pdf.detectedSum')}</p>
                        <p className="text-2xl font-extrabold font-mono text-emerald-700 mt-1">
                          {formatCurrencyCents(
                            pdfResult.detectedAmountSumCents,
                            locale,
                            pdfResult.rows.flatMap((r) => r.cells).find((c) => c.currency && c.currency !== 'EUR')?.currency ?? 'EUR'
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {pdfResult.scannedPagesDetected.length > 0 && !ocrEnabled && (
                    <div role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm font-medium text-amber-950">
                      {t('workspace:pdf.scannedWarning', {
                        pages: pdfResult.scannedPagesDetected.join(', '),
                      })}
                    </div>
                  )}

                  {pdfResult.detectedFooterTotalCents !== undefined && pdfResult.detectedFooterTotalCents !== null && (
                    <div
                      role="status"
                      className={`rounded-lg border p-3.5 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${
                        pdfResult.arithmeticProofMatch
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-amber-300 bg-amber-50 text-amber-950'
                      }`}
                    >
                      <span>
                        {pdfResult.arithmeticProofMatch
                          ? t('workspace:pdf.arithmeticMatch')
                          : t('workspace:pdf.arithmeticMismatch', {
                              footer: formatCurrencyCents(
                                pdfResult.detectedFooterTotalCents,
                                locale,
                                pdfResult.rows.flatMap((r) => r.cells).find((c) => c.currency && c.currency !== 'EUR')?.currency ?? 'EUR'
                              ),
                            })}
                      </span>
                      <span className="font-mono font-bold">
                        {formatCurrencyCents(
                          pdfResult.detectedAmountSumCents,
                          locale,
                          pdfResult.rows.flatMap((r) => r.cells).find((c) => c.currency && c.currency !== 'EUR')?.currency ?? 'EUR'
                        )} /{' '}
                        {formatCurrencyCents(
                          pdfResult.detectedFooterTotalCents,
                          locale,
                          pdfResult.rows.flatMap((r) => r.cells).find((c) => c.currency && c.currency !== 'EUR')?.currency ?? 'EUR'
                        )}
                      </span>
                    </div>
                  )}

                  {gridEditorOpen && pdfBufferCache && (
                    <PdfVisualGridOverlay
                      locale={locale}
                      pdfBuffer={pdfBufferCache}
                      extraction={pdfResult}
                      currentOverride={pdfUserOverride}
                      onApplyOverride={handleApplyPdfOverride}
                      onResetOverride={() =>
                        handleApplyPdfOverride({
                          activeTableIndex: pdfResult.activeTableIndex ?? 0,
                        })
                      }
                    />
                  )}

                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-base font-bold text-slate-950">
                          {t('workspace:pdf.tableTab')} ({pdfResult.rows.length})
                        </h3>
                        {pdfResult.extractionMode && (
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {pdfResult.extractionMode === 'lattice'
                              ? t('workspace:pdf.modeLattice')
                              : pdfResult.extractionMode === 'user_grid'
                                ? t('workspace:pdf.modeUserGrid')
                                : t('workspace:pdf.modeStream')}
                          </span>
                        )}
                        {pdfResult.segments && pdfResult.segments.length > 1 && (
                          <div className="flex items-center gap-1.5 text-xs">
                            <label htmlFor="pdf-segment-select" className="font-semibold text-slate-600">
                              {t('workspace:pdf.tableSegmentLabel')}:
                            </label>
                            <select
                              id="pdf-segment-select"
                              value={pdfResult.activeTableIndex ?? 0}
                              onChange={(e) =>
                                handleApplyPdfOverride({
                                  activeTableIndex: Number(e.target.value),
                                })
                              }
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900"
                            >
                              {pdfResult.segments.map((seg) => (
                                <option key={seg.tableIndex} value={seg.tableIndex}>
                                  {t('workspace:pdf.tableSegmentOption', {
                                    index: seg.tableIndex + 1,
                                    page: seg.pageNumber,
                                    rows: seg.rows.length,
                                  })}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {pdfBufferCache && (
                          <button
                            type="button"
                            onClick={() => setGridEditorOpen((v) => !v)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                            <span>
                              {gridEditorOpen
                                ? t('workspace:pdf.hideGridEditor')
                                : t('workspace:pdf.toggleGridEditor')}
                            </span>
                          </button>
                        )}
                        <div className="relative w-full sm:w-52">
                          <Search
                            className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                          />
                          <input
                            type="search"
                            value={pdfQuery}
                            onChange={(e) => setPdfQuery(e.target.value)}
                            placeholder={isDe ? 'Tabelle durchsuchen…' : 'Search table…'}
                            aria-label={isDe ? 'Extrahierte Tabelle durchsuchen' : 'Search extracted table'}
                            className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const blob = await exportPdfTableWorkbookBlob(pdfResult);
                            triggerBlobDownload(blob, 'tabklar-pdf-extracted.xlsx');
                            void trackSuccessfulUse({
                              tool: 'pdf',
                              action: 'export_xlsx',
                              locale,
                              isSample: pdfIsSample,
                              scaleBucket: getPagesScaleBucket(pdfResult.totalPages),
                            });
                            maybePromptAfterExport('pdf', pdfIsSample);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('workspace:common.downloadXlsx')}</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                            <th className="py-2.5 px-3 font-semibold">{isDe ? 'S.' : 'P.'}</th>
                            {pdfResult.headers.map((h, idx) => (
                              <th key={`${h}-${idx}`} className="py-2.5 px-3 font-semibold">
                                {h}
                              </th>
                            ))}
                            <th className="py-2.5 px-3 font-semibold">{t('example:beforeAfter.columns.status')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 tabular-nums">
                          {filteredPdfRows.slice(0, 150).map((row) => (
                            <tr key={row.rowId} className={row.hasFlaggedCell ? 'bg-amber-50/40' : 'hover:bg-slate-50/80'}>
                              <td className="py-2.5 px-3 text-slate-400 font-mono text-xs">{row.pageNumber}</td>
                              {row.cells.map((cell, idx) => (
                                <td
                                  key={idx}
                                  className={`py-2.5 px-3 font-mono text-xs ${
                                    cell.needsConfirmation ? 'text-amber-900 font-semibold' : 'text-slate-800'
                                  }`}
                                >
                                  {cell.type === 'number' && cell.cents !== null
                                    ? formatCurrencyCents(cell.cents, locale, cell.currency)
                                    : cell.normalised || '—'}
                                  {cell.needsConfirmation && ` [${t('workspace:pdf.flaggedBadge')}]`}
                                </td>
                              ))}
                              <td className="py-2.5 px-3 text-xs font-semibold">
                                <span className={row.hasFlaggedCell ? 'text-amber-700' : 'text-emerald-700'}>
                                  {row.hasFlaggedCell
                                    ? t('workspace:common.statusNeedsConfirmation')
                                    : t('workspace:common.statusVerified')}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* ============================================================== */}
          {/* TAB 3: MONTHLY REPORT AUTOMATION */}
          {/* ============================================================== */}
          {activeTab === 'report' && (
            <section
              id="workspace-panel-report"
              role="tabpanel"
              aria-labelledby="workspace-tab-report"
              className="space-y-5"
            >
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="max-w-2xl">
                    <h2 className="text-lg sm:text-xl font-bold text-slate-950">{t('workspace:report.heading')}</h2>
                    <p className="text-sm text-slate-600 mt-1">{t('workspace:report.description')}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleLoadSampleMonthlyReport}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
                      <span>{t('workspace:report.loadNordlichtSample')}</span>
                    </button>
                  </div>
                </div>

                {/* Multi-file Dropzone */}
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setReportDragOver(true);
                  }}
                  onDragLeave={() => setReportDragOver(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setReportDragOver(false);
                    const files = Array.from(e.dataTransfer.files ?? []);
                    await processReportFiles(files);
                  }}
                  className={`flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border-2 border-dashed px-5 py-5 transition-colors cursor-pointer ${
                    reportDragOver
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-300 bg-slate-50/70 hover:border-blue-500 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3.5 text-center sm:text-left">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {reportSheets
                          ? `${t('workspace:report.filesLoaded')} (${reportSheets.length})`
                          : t('workspace:report.selectMultipleHeading')}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isDe
                          ? 'Mehrere CSV- oder Excel-Dateien gemeinsam ablegen oder auswählen'
                          : 'Drag & drop or select multiple CSV / Excel exports together'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 shrink-0">
                    {t('workspace:report.selectMultiple')}
                  </span>
                  <input
                    type="file"
                    accept=".csv,.tsv,.xlsx,.txt"
                    multiple
                    onChange={handleReportFilesChange}
                    className="sr-only"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
                  <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                    <label htmlFor="report-groupby" className="font-semibold text-slate-700">
                      {t('workspace:report.groupByLabel')}:
                    </label>
                    <select
                      id="report-groupby"
                      value={recipe.groupByField}
                      onChange={(e) =>
                        handleRecipeGroupChange(e.target.value as ReportRecipe['groupByField'])
                      }
                      className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                    >
                      <option value="sku">{t('workspace:report.groupByOptions.sku')}</option>
                      <option value="category">{t('workspace:report.groupByOptions.category')}</option>
                      <option value="sourceFile">{t('workspace:report.groupByOptions.sourceFile')}</option>
                      <option value="month">{t('workspace:report.groupByOptions.month')}</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                      <span>{t('workspace:report.importRecipe')}</span>
                      <input type="file" accept=".json" onChange={handleImportRecipe} className="sr-only" />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        triggerBlobDownload(
                          new Blob([JSON.stringify(recipe, null, 2)], { type: 'application/json' }),
                          'tabklar-report-recipe.json'
                        );
                        void trackSuccessfulUse({
                          tool: 'report',
                          action: 'export_recipe',
                          locale,
                          isSample: reportIsSample,
                          scaleBucket: getRowsScaleBucket(reportResult?.totalSourceRows ?? 0),
                        });
                        maybePromptAfterExport('report', reportIsSample);
                      }}
                      className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {t('workspace:report.exportRecipe')}
                    </button>
                  </div>
                </div>

                {reportError && (
                  <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
                    <span>{reportError}</span>
                  </div>
                )}

                {reportLoading && (
                  <p role="status" className="text-sm font-semibold text-blue-700">
                    {t('workspace:common.processing')}
                  </p>
                )}

                {!reportResult && !reportLoading && !reportQuotaBlock && (
                  <p className="text-xs text-slate-500">{t('workspace:common.emptyPrompt')}</p>
                )}

                {reportQuotaBlock && (
                  <WorkspaceQuotaGate
                    locale={locale}
                    exceededMetric={reportQuotaBlock.quota.exceededMetric === 'rows' ? 'rows' : 'files'}
                    actualCount={reportQuotaBlock.quota.actualCount}
                    limitCount={reportQuotaBlock.quota.limitCount}
                    onUnlocked={() => {
                      setReportSheets(reportQuotaBlock.sheets);
                      setReportResult(reportQuotaBlock.report);
                      setReportQuotaBlock(null);
                    }}
                  />
                )}
              </div>

              {reportResult && reportSheets && (
                <>
                  {/* Source files & schema status */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-600">
                        {t('workspace:report.filesLoaded')} ({reportSheets.length}):{' '}
                        <span className="font-mono text-slate-900">
                          {reportSheets.map((s) => `${s.fileName} (${s.rows.length})`).join(' · ')}
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setReportMappingsOpen((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        <span>{t('workspace:report.editFileMappings')}</span>
                      </button>
                    </div>
                    {reportResult.schemaIssues.length === 0 ? (
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t('workspace:report.schemaOk')}</span>
                      </p>
                    ) : (
                      <ul className="space-y-1 text-xs font-semibold text-amber-900">
                        {reportResult.schemaIssues.map((issue) => (
                          <li key={issue.fileName} className="flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                            <span>
                              {t('workspace:report.schemaIssue', {
                                file: issue.fileName,
                                fields: issue.missingFields
                                  .map((f) => t(`workspace:cleanup.fields.${f}`, { defaultValue: f }))
                                  .join(', '),
                              })}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {reportMappingsOpen && (
                      <div className="pt-3 border-t border-slate-200 space-y-3">
                        {reportSheets.map((sheet) => {
                          const currentMap = recipe.fileMappings?.[sheet.fileName] ?? {};
                          return (
                            <div key={sheet.fileName} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                              <p className="text-xs font-mono font-bold text-slate-900">{sheet.fileName}</p>
                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                                {(['date', 'orderId', 'amount', 'sku', 'category'] as const).map((field) => (
                                  <div key={field}>
                                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                                      {t(`workspace:cleanup.fields.${field}`)}
                                    </label>
                                    <select
                                      value={currentMap[field] ?? ''}
                                      onChange={async (e) => {
                                        const val = e.target.value;
                                        const nextFileMap: ColumnMapping = { ...currentMap };
                                        if (val === '') delete nextFileMap[field];
                                        else nextFileMap[field] = Number(val);
                                        const nextRecipe: ReportRecipe = {
                                          ...recipe,
                                          fileMappings: {
                                            ...(recipe.fileMappings ?? {}),
                                            [sheet.fileName]: nextFileMap,
                                          },
                                        };
                                        setRecipe(nextRecipe);
                                        const { report } = await buildMonthlyReportFromSheets(
                                          reportSheets,
                                          nextRecipe,
                                          nextRecipe.fileMappings
                                        );
                                        setReportResult(report);
                                      }}
                                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                                    >
                                      <option value="">{isDe ? 'Automatisch' : 'Auto'}</option>
                                      {sheet.headers.map((h, colIdx) => (
                                        <option key={`${h}-${colIdx}`} value={colIdx}>
                                          {h}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {reportResult.hasMixedCurrencies && reportResult.currencySummaries && (
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <span className="font-semibold text-slate-700">
                          {t('workspace:cleanup.mixedCurrencyNotice')}:
                        </span>
                        {(Object.entries(reportResult.currencySummaries) as Array<[CurrencyCode, { netRevenueCents: number }]>).map(
                          ([ccy, sub]) => (
                            <span
                              key={ccy}
                              className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono font-semibold text-slate-900"
                            >
                              {ccy}: {formatCurrencyCents(sub.netRevenueCents, locale, ccy)}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>

                  {reportResult.exceptionRows.some(
                    (r) =>
                      r.exceptionReasons.includes('ambiguous_date') ||
                      r.exceptionReasons.includes('ambiguous_amount')
                  ) && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-blue-950">
                        {t('workspace:cleanup.batchDialectTitle')}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {reportResult.exceptionRows.some((r) => r.exceptionReasons.includes('ambiguous_date')) && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleReportBatchDialectApply({ dateSlashFormat: 'dd/mm/yyyy' })}
                              className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                            >
                              {t('workspace:cleanup.batchApplyDdMm')}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReportBatchDialectApply({ dateSlashFormat: 'mm/dd/yyyy' })}
                              className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                            >
                              {t('workspace:cleanup.batchApplyMmDd')}
                            </button>
                          </>
                        )}
                        {reportResult.exceptionRows.some((r) => r.exceptionReasons.includes('ambiguous_amount')) && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleReportBatchDialectApply({ numberLocale: 'de-DE' })}
                              className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                            >
                              {t('workspace:cleanup.batchApplyDeNum')}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleReportBatchDialectApply({ numberLocale: 'en-GB' })}
                              className="rounded-lg border border-blue-300 bg-white px-2.5 py-1.5 font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer"
                            >
                              {t('workspace:cleanup.batchApplyEnNum')}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Unified KPI Ribbon */}
                  <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                    <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 tabular-nums">
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:report.kpis.grossRevenue')}</p>
                        <p className="text-xl font-extrabold font-mono text-slate-950 mt-1">
                          {formatCurrencyCents(reportResult.grossRevenueCents, locale, reportResult.dominantCurrency)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:report.kpis.refunds')}</p>
                        <p className="text-xl font-extrabold font-mono text-amber-700 mt-1">
                          {formatCurrencyCents(reportResult.refundsCents, locale, reportResult.dominantCurrency)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:report.kpis.netRevenue')}</p>
                        <p className="text-xl font-extrabold font-mono text-emerald-700 mt-1">
                          {formatCurrencyCents(reportResult.netRevenueCents, locale, reportResult.dominantCurrency)}
                        </p>
                      </div>
                      <div className="p-4">
                        <p className="text-xs font-semibold text-slate-500">{t('workspace:report.kpis.orders')}</p>
                        <p className="text-xl font-extrabold font-mono text-slate-950 mt-1">
                          {formatInteger(reportResult.ordersCount, locale)} ({formatInteger(reportResult.exceptionRows.length, locale)} {isDe ? 'Ausnahmen' : 'exceptions'})
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Grouped Arquero Rollup & Export */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-950">{t('workspace:report.groupTableHeading')}</h3>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {t(`example:controlTotalDesigner.statuses.${reportResult.controlTotal.statusKey}`)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const blob = await exportMonthlyReportWorkbookBlob(reportResult);
                          triggerBlobDownload(blob, 'tabklar-monthly-report.xlsx');
                          void trackSuccessfulUse({
                            tool: 'report',
                            action: 'export_xlsx',
                            locale,
                            isSample: reportIsSample,
                            scaleBucket: getRowsScaleBucket(reportResult.totalSourceRows),
                          });
                          maybePromptAfterExport('report', reportIsSample);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>{t('workspace:common.downloadXlsx')}</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                            <th className="py-2.5 px-3 font-semibold">{t('workspace:report.groupColumn')}</th>
                            <th className="py-2.5 px-3 font-semibold text-right">{t('workspace:report.kpis.grossRevenue')}</th>
                            <th className="py-2.5 px-3 font-semibold text-right">{t('workspace:report.kpis.refunds')}</th>
                            <th className="py-2.5 px-3 font-semibold text-right">{t('workspace:report.kpis.netRevenue')}</th>
                            <th className="py-2.5 px-3 font-semibold text-right">{t('workspace:report.rowsColumn')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 tabular-nums">
                          {reportResult.groupSummaries.map((g) => (
                            <tr key={g.groupKey} className="hover:bg-slate-50/80">
                              <td className="py-2.5 px-3 font-mono text-xs font-bold text-slate-950">{g.groupKey}</td>
                              <td className="py-2.5 px-3 font-mono text-xs text-right">
                                {formatCurrencyCents(g.grossRevenueCents, locale, reportResult.dominantCurrency)}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-xs text-right text-amber-700">
                                {formatCurrencyCents(g.refundsCents, locale, reportResult.dominantCurrency)}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-xs text-right font-bold text-slate-950">
                                {formatCurrencyCents(g.netRevenueCents, locale, reportResult.dominantCurrency)}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-xs text-right text-slate-600">{g.rowCount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {postExportPromptTool && (
            <aside
              aria-label={t('common:feedback.postExportKicker')}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('common:feedback.postExportKicker')}</span>
                </div>
                <p className="text-sm font-bold text-slate-950 text-balance">
                  {t('common:feedback.promptTitle')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 mr-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        openFeedback({
                          tool: postExportPromptTool,
                          rating: value,
                          triggeredByExport: true,
                        })
                      }
                      aria-label={t('common:feedback.starAria', { count: value })}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-amber-500 hover:border-amber-300 hover:bg-amber-50 cursor-pointer shrink-0"
                    >
                      <Star className="h-4 w-4 fill-amber-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openFeedback({
                      tool: postExportPromptTool,
                      rating: 5,
                      triggeredByExport: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('common:feedback.triggerBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => dismissPostExportPrompt(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t('common:feedback.cancelBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => dismissPostExportPrompt(true)}
                  aria-label={t('common:feedback.dismissNever')}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('common:feedback.dismissNever')}</span>
                </button>
              </div>
            </aside>
          )}
        </div>
      </div>
    </>
  );
}

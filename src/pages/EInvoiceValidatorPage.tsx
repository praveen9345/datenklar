import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertOctagon,
  ArrowRight,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Layers,
  Lock,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { getFeatureFlags } from '../config/featureFlags';
import {
  checkEInvoiceBatchQuota,
  getEInvoiceEntitlements,
  type EInvoiceQuotaResult,
} from '../config/pricing';
import { ROUTE_MAP } from '../i18n/routeMap';
import { getGuideById, getGuidePath } from '../content/articles';
import { SeoHead } from '../components/SeoHead';
import { useLicenseState } from '../components/ProUpgradeBanner';
import { EInvoiceQuotaGate } from '../features/einvoice/components/EInvoiceQuotaGate';
import { EInvoiceResultsWorkspace } from '../features/einvoice/components/EInvoiceResultsWorkspace';
import {
  SAMPLE_PACK,
  type SamplePackId,
} from '../features/einvoice/samples/syntheticSamples';
import { getRowsScaleBucket } from '../config/telemetry';
import { trackSuccessfulUse } from '../utils/telemetryClient';
import type {
  ExtractedFromPdfInfo,
  SafeValidationError,
  ValidationProgressStage,
  ValidationResult,
  ValidationTargetProfile,
  ValidatorBundleManifest,
} from '../features/einvoice/types';
import type { EInvoiceValidationController } from '../features/einvoice/engine/workerClient';
import { isPdfInvoiceFile } from '../features/einvoice/engine/pdfEmbeddedXml';

interface EInvoiceValidatorPageProps {
  locale: SupportedLocale;
}

interface EInvoiceBatchItem {
  index: number;
  filename: string;
  sizeBytes: number;
  status: 'pending' | 'running' | 'done' | 'error';
  result?: ValidationResult;
  error?: SafeValidationError;
  extractedFromPdf?: ExtractedFromPdfInfo;
}

const SAMPLE_LABEL_KEYS = {
  valid: 'einvoice:workspace.loadSampleValid',
  'faulty-bt10': 'einvoice:workspace.loadSampleFaulty',
  'faulty-br-de-18': 'einvoice:workspace.loadSampleBrDe18',
  'faulty-br-co-15': 'einvoice:workspace.loadSampleBrCo15',
} as const satisfies Record<SamplePackId, string>;

export default function EInvoiceValidatorPage({ locale }: EInvoiceValidatorPageProps) {
  const { t } = useTranslation(['einvoice', 'einvoiceValidation', 'einvoiceErrors', 'workspace', 'faq']);
  const flags = getFeatureFlags();
  const { isProActive, isPromoUnlocked } = useLicenseState();
  const entitlements = getEInvoiceEntitlements(isProActive);

  const [searchParams, setSearchParams] = useSearchParams();
  const initialProfileParam = searchParams.get('profile');
  const initialProfile: ValidationTargetProfile =
    initialProfileParam === 'XRECHNUNG' || initialProfileParam === 'EN16931'
      ? initialProfileParam
      : 'AUTO';

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [batchQueue, setBatchQueue] = useState<File[]>([]);
  const [batchItems, setBatchItems] = useState<EInvoiceBatchItem[]>([]);
  const [activeBatchResultIdx, setActiveBatchResultIdx] = useState<number | null>(null);
  const [batchQuotaError, setBatchQuotaError] = useState<EInvoiceQuotaResult | null>(null);

  const [selectedProfile, setSelectedProfile] = useState<ValidationTargetProfile>(initialProfile);
  const [runPlausibility, setRunPlausibility] = useState(true);
  const [includePreview, setIncludePreview] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const handleProfileChange = (nextProfile: ValidationTargetProfile) => {
    setSelectedProfile(nextProfile);
    const nextParams = new URLSearchParams(searchParams);
    if (nextProfile === 'AUTO') {
      nextParams.delete('profile');
    } else {
      nextParams.set('profile', nextProfile);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const [manifestState, setManifestState] = useState<
    | { status: 'loading' }
    | { status: 'ready'; manifest: ValidatorBundleManifest }
    | { status: 'unavailable' }
  >({ status: 'loading' });

  const [validating, setValidating] = useState(false);
  const [progressStage, setProgressStage] = useState<ValidationProgressStage | null>(null);
  const [progressIdx, setProgressIdx] = useState(0);
  const [totalStages, setTotalStages] = useState(10);

  const [result, setResult] = useState<ValidationResult | null>(null);
  const [resultExtractedFromPdf, setResultExtractedFromPdf] =
    useState<ExtractedFromPdfInfo | null>(null);
  const [safeError, setSafeError] = useState<SafeValidationError | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const summaryHeadingRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<EInvoiceValidationController | null>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const activeRunSeqRef = useRef(0);

  const revokeAllObjectUrls = () => {
    for (const url of objectUrlsRef.current) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
    objectUrlsRef.current.clear();
  };

  // Load and verify rule-bundle manifest presence on mount in browser (skip in SSR/Node)
  useEffect(() => {
    if (!flags.ENABLE_EINVOICE_VALIDATOR) {
      setManifestState({ status: 'unavailable' });
      return;
    }
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/validators/manifest.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('manifest unavailable');
        const manifest = (await res.json()) as ValidatorBundleManifest;
        if (!manifest || !manifest.active || !manifest.sha256 || !manifest.bundleVersion) {
          throw new Error('manifest inactive');
        }
        if (!cancelled) {
          setManifestState({ status: 'ready', manifest });
        }
      } catch {
        if (!cancelled) {
          setManifestState({ status: 'unavailable' });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [flags.ENABLE_EINVOICE_VALIDATOR]);

  // Dispose worker, volatile state and object URLs when unmounting / leaving route
  useEffect(() => {
    return () => {
      controllerRef.current?.terminate();
      controllerRef.current = null;
      revokeAllObjectUrls();
    };
  }, []);

  const clearVolatileSession = () => {
    activeRunSeqRef.current += 1;
    controllerRef.current?.terminate();
    controllerRef.current = null;
    revokeAllObjectUrls();
    setSelectedFile(null);
    setBatchQueue([]);
    setBatchItems([]);
    setActiveBatchResultIdx(null);
    setBatchQuotaError(null);
    setResult(null);
    setResultExtractedFromPdf(null);
    setSafeError(null);
    setValidating(false);
    setProgressStage(null);
    setProgressIdx(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const prepareNextFileValidation = () => {
    // Keep warm verified worker bundle in RAM for consecutive/offline checks while clearing all invoice UI state
    activeRunSeqRef.current += 1;
    if (validating) {
      controllerRef.current?.cancelActive();
    }
    revokeAllObjectUrls();
    setSelectedFile(null);
    setBatchQueue([]);
    setBatchItems([]);
    setActiveBatchResultIdx(null);
    setBatchQuotaError(null);
    setResult(null);
    setResultExtractedFromPdf(null);
    setSafeError(null);
    setValidating(false);
    setProgressStage(null);
    setProgressIdx(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFilesChosen = (fileList: FileList | File[] | null) => {
    activeRunSeqRef.current += 1;
    if (validating) {
      controllerRef.current?.cancelActive();
    }
    revokeAllObjectUrls();
    setResult(null);
    setResultExtractedFromPdf(null);
    setSafeError(null);
    setBatchItems([]);
    setActiveBatchResultIdx(null);
    setBatchQuotaError(null);
    setValidating(false);
    setProgressStage(null);

    const files = fileList ? Array.from(fileList) : [];
    if (files.length === 0) {
      setSelectedFile(null);
      setBatchQueue([]);
      return;
    }
    if (files.length === 1) {
      setSelectedFile(files[0]);
      setBatchQueue([]);
      return;
    }

    setSelectedFile(null);
    setBatchQueue(files);
    const quota = checkEInvoiceBatchQuota(files.length, isProActive);
    if (!quota.allowed) {
      setBatchQuotaError(quota);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesChosen(e.dataTransfer.files);
    }
  };

  const handleStartValidation = async () => {
    if (!selectedFile || validating || manifestState.status !== 'ready') return;

    const runSeq = ++activeRunSeqRef.current;
    setResult(null);
    setResultExtractedFromPdf(null);
    setSafeError(null);
    setValidating(true);
    setProgressStage('file_gate');
    setProgressIdx(1);
    setTotalStages(10);

    try {
      if (!controllerRef.current) {
        const { createEInvoiceWorkerClient } = await import(
          '../features/einvoice/engine/workerClient'
        );
        controllerRef.current = createEInvoiceWorkerClient();
      }

      const outcome = await controllerRef.current.runValidation(
        {
          file: selectedFile,
          selectedProfile,
          locale,
          runPlausibilityChecks: runPlausibility,
          includeInvoiceDataPreview: true,
          maxAllowedLines: entitlements.maxLines,
        },
        {
          onProgress: (msg) => {
            if (activeRunSeqRef.current !== runSeq) return;
            setProgressStage(msg.stage);
            setProgressIdx(msg.stageIndex);
            setTotalStages(msg.totalStages);
          },
        }
      );

      if (activeRunSeqRef.current !== runSeq) return;
      setValidating(false);
      setProgressStage(null);

      if (outcome.status === 'completed' && outcome.result) {
        setResult(outcome.result);
        setResultExtractedFromPdf(outcome.extractedFromPdf ?? null);
        void trackSuccessfulUse({
          tool: 'einvoice',
          action: 'validate',
          locale,
          isSample: SAMPLE_PACK.some((sample) => sample.filename === selectedFile.name),
          scaleBucket: getRowsScaleBucket(outcome.result.extractedData?.lineCount ?? 0),
        });
        // Move keyboard/screen-reader focus to result summary ONLY after completion
        requestAnimationFrame(() => {
          summaryHeadingRef.current?.focus();
        });
      } else if (outcome.error) {
        setSafeError(outcome.error);
      }
    } catch {
      if (activeRunSeqRef.current !== runSeq) return;
      setValidating(false);
      setProgressStage(null);
      setSafeError({
        code: 'ENGINE_FAILURE',
        stage: 'schema_validation',
        securityRejected: false,
        titleKey: 'einvoiceErrors:ENGINE_FAILURE.title',
        messageKey: 'einvoiceErrors:ENGINE_FAILURE.message',
        fallbackTitle: t('einvoiceErrors:ENGINE_FAILURE.title'),
        fallbackMessage: t('einvoiceErrors:ENGINE_FAILURE.message'),
      });
    }
  };

  const handleStartBatchValidation = async () => {
    if (batchQueue.length < 2 || validating || manifestState.status !== 'ready') return;

    const quota = checkEInvoiceBatchQuota(batchQueue.length, isProActive);
    if (!quota.allowed) {
      setBatchQuotaError(quota);
      return;
    }

    const runSeq = ++activeRunSeqRef.current;
    setBatchQuotaError(null);
    setSafeError(null);
    setActiveBatchResultIdx(null);

    const initialItems: EInvoiceBatchItem[] = batchQueue.map((file, idx) => ({
      index: idx,
      filename: file.name,
      sizeBytes: file.size,
      status: 'pending',
    }));
    setBatchItems(initialItems);
    setValidating(true);

    try {
      if (!controllerRef.current) {
        const { createEInvoiceWorkerClient } = await import(
          '../features/einvoice/engine/workerClient'
        );
        controllerRef.current = createEInvoiceWorkerClient();
      }

      for (let i = 0; i < batchQueue.length; i++) {
        if (activeRunSeqRef.current !== runSeq) return;

        setBatchItems((prev) =>
          prev.map((item) => (item.index === i ? { ...item, status: 'running' } : item))
        );
        setProgressStage('file_gate');
        setProgressIdx(1);
        setTotalStages(10);

        const outcome = await controllerRef.current.runValidation(
          {
            file: batchQueue[i],
            selectedProfile,
            locale,
            runPlausibilityChecks: runPlausibility,
            includeInvoiceDataPreview: true,
            maxAllowedLines: entitlements.maxLines,
          },
          {
            onProgress: (msg) => {
              if (activeRunSeqRef.current !== runSeq) return;
              setProgressStage(msg.stage);
              setProgressIdx(msg.stageIndex);
              setTotalStages(msg.totalStages);
            },
          }
        );

        if (activeRunSeqRef.current !== runSeq) return;

        if (outcome.status === 'completed' && outcome.result) {
          void trackSuccessfulUse({
            tool: 'einvoice',
            action: 'validate',
            locale,
            isSample: SAMPLE_PACK.some((sample) => sample.filename === batchQueue[i].name),
            scaleBucket: getRowsScaleBucket(outcome.result.extractedData?.lineCount ?? 0),
          });
        }

        setBatchItems((prev) =>
          prev.map((item) => {
            if (item.index !== i) return item;
            if (outcome.status === 'completed' && outcome.result) {
              return {
                ...item,
                status: 'done',
                result: outcome.result,
                extractedFromPdf: outcome.extractedFromPdf,
              };
            }
            return {
              ...item,
              status: 'error',
              error: outcome.error,
            };
          })
        );
      }
    } finally {
      if (activeRunSeqRef.current === runSeq) {
        setValidating(false);
        setProgressStage(null);
      }
    }
  };

  const handleCancel = () => {
    activeRunSeqRef.current += 1;
    controllerRef.current?.cancelActive();
    setValidating(false);
    setProgressStage(null);
  };

  const triggerVolatileDownload = (content: string, mimeType: string, filename: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    objectUrlsRef.current.add(url);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const handleExportBatchJson = () => {
    const payload = {
      generatedAtIso: new Date().toISOString(),
      fileCount: batchItems.length,
      items: batchItems.map((item) => ({
        index: item.index + 1,
        status: item.status,
        fileSha256: item.result?.fileSha256 ?? null,
        effectiveRuleProfile: item.result?.effectiveRuleProfile ?? null,
        lineCount: item.result?.extractedData?.lineCount ?? null,
        classification: item.result?.classification ?? null,
        counts: item.result?.counts ?? null,
        errorCode: item.error?.code ?? null,
      })),
    };
    const prefix = locale === 'de-DE' ? 'tabklar-stapelbericht' : 'tabklar-batch-summary';
    triggerVolatileDownload(
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8',
      `${prefix}.json`
    );
  };

  const handleExportBatchCsv = () => {
    const header = [
      'index',
      'fileSha256',
      'status',
      'profile',
      'lines',
      'classification',
      'officialErrors',
      'officialWarnings',
      'errorCode',
    ].join(';');
    const rows = batchItems.map((item) =>
      [
        item.index + 1,
        item.result?.fileSha256 ?? '-',
        item.status,
        item.result?.effectiveRuleProfile ?? '-',
        item.result?.extractedData?.lineCount ?? '-',
        item.result?.classification ?? '-',
        item.result?.counts.officialErrors ?? '-',
        item.result?.counts.officialWarnings ?? '-',
        item.error?.code ?? '-',
      ].join(';')
    );
    const prefix = locale === 'de-DE' ? 'tabklar-stapelbericht' : 'tabklar-batch-summary';
    triggerVolatileDownload(
      `\uFEFF${[header, ...rows].join('\r\n')}`,
      'text/csv;charset=utf-8',
      `${prefix}.csv`
    );
  };

  const activeBatchResult =
    activeBatchResultIdx !== null ? batchItems[activeBatchResultIdx]?.result ?? null : null;
  const displayedResult = activeBatchResult ?? result;
  const displayedExtractedFromPdf =
    activeBatchResultIdx !== null
      ? batchItems[activeBatchResultIdx]?.extractedFromPdf ?? null
      : resultExtractedFromPdf;

  return (
    <>
      <SeoHead routeKey="einvoiceValidator" locale={locale} />
      <div className="py-10 sm:py-14 bg-slate-50 min-h-[70vh]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Header & Product Statement */}
          <header className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1 text-blue-900">
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('einvoice:badge')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-900">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('einvoice:workspace.localIndicator')}</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
              {t('einvoice:workspace.heading')}
            </h1>

            <p className="text-base text-slate-700 leading-relaxed">
              {t('einvoice:workspace.supporting')}
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              {t('einvoice:workspace.productStatement')}
            </p>
            <p className="text-sm">
              <Link className="font-semibold text-blue-800 underline" to={ROUTE_MAP.einvoiceViewer[locale]}>{t('einvoice:workspace.viewerLink')}</Link>
            </p>
          </header>

          {/* Companion 4-Tool Workbench Switcher */}
          <nav
            aria-label={t('workspace:title')}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
          >
            <Link
              to={`${ROUTE_MAP.workspace[locale]}?tab=cleanup`}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-all whitespace-nowrap"
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('workspace:tabs.cleanup')}</span>
            </Link>
            <Link
              to={`${ROUTE_MAP.workspace[locale]}?tab=pdf`}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-all whitespace-nowrap"
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('workspace:tabs.pdf')}</span>
            </Link>
            <Link
              to={`${ROUTE_MAP.workspace[locale]}?tab=report`}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-950 transition-all whitespace-nowrap"
            >
              <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('workspace:tabs.report')}</span>
            </Link>
            <span
              aria-current="page"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs whitespace-nowrap"
            >
              <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('workspace:tabs.einvoice')}</span>
            </span>
          </nav>

          {/* Plan / launch phase Tier Banner */}
          <div
            className={`rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-start gap-2.5 ${
              isProActive
                ? 'border-blue-200 bg-blue-50/70 text-blue-950'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <Sparkles className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              {isPromoUnlocked
                ? t('einvoice:workspace.promoTierNotice')
                : isProActive
                  ? t('einvoice:workspace.proTierNotice')
                  : t('einvoice:workspace.freeTierNotice')}
            </p>
          </div>

          {/* Bundle unavailable state: hide Start action, never approximate */}
          {manifestState.status === 'unavailable' && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-300 bg-rose-50 p-5 sm:p-6 space-y-2 text-rose-950"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-rose-800 shrink-0" aria-hidden="true" />
                <span>{t('einvoice:workspace.bundleUnavailableTitle')}</span>
              </h2>
              <p className="text-sm leading-relaxed">{t('einvoice:workspace.bundleUnavailableMessage')}</p>
            </div>
          )}

          {/* Setup & Upload Form (hidden when inspecting single or batch result detail) */}
          {!displayedResult && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-6">
                {/* Accessible File Input (supports multi-XML Pro batch selection) + Dropzone */}
                <div className="space-y-3">
                  <label
                    htmlFor="einvoice-file-input"
                    className="block text-sm font-bold text-slate-950"
                  >
                    {t('einvoice:workspace.fileLabel')}
                  </label>

                  <input
                    ref={fileInputRef}
                    id="einvoice-file-input"
                    type="file"
                    multiple
                    accept=".xml,.pdf,application/xml,text/xml,application/pdf"
                    onChange={(e) => handleFilesChosen(e.target.files)}
                    className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 file:mr-4 file:rounded-md file:border-0 file:bg-blue-700 file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-800 cursor-pointer"
                  />

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                      isDragging
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-300 bg-slate-50/70'
                    }`}
                  >
                    <Upload className="h-6 w-6 text-blue-700 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold text-slate-900">
                      {t('einvoice:workspace.dropzoneTitle')}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      {t('einvoice:workspace.dropzoneHint')}
                    </p>
                  </div>

                  {/* Downloadable fictional sample pack (generated in browser memory):
                      one valid file + one isolated defect per named rule. */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 space-y-2.5">
                    <p className="text-xs font-medium text-slate-600">
                      {t('einvoice:workspace.sampleHint')}
                    </p>
                    <ul className="space-y-2">
                      {SAMPLE_PACK.map((sample) => (
                        <li
                          key={sample.id}
                          className="flex flex-wrap items-center justify-between gap-2"
                        >
                          <span className="font-mono text-[11px] sm:text-xs text-slate-700 break-all">
                            {sample.filename}
                            {sample.ruleId ? ` · ${sample.ruleId}` : ''}
                          </span>
                          <span className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              id={sample.loadButtonId}
                              onClick={() => {
                                if (fileInputRef.current) fileInputRef.current.value = '';
                                handleFilesChosen([sample.buildFile()]);
                              }}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                                sample.ruleId
                                  ? 'border-amber-300 bg-amber-50/70 text-amber-950 hover:bg-amber-100/80'
                                  : 'border-blue-200 bg-white text-blue-800 hover:bg-blue-50'
                              }`}
                            >
                              {sample.ruleId ? (
                                <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>{t(SAMPLE_LABEL_KEYS[sample.id])}</span>
                            </button>
                            <button
                              type="button"
                              id={`einvoice-download-sample-${sample.id}`}
                              aria-label={`${t('einvoice:workspace.downloadSample')}: ${sample.filename}`}
                              onClick={() =>
                                triggerVolatileDownload(
                                  sample.buildXml(),
                                  'application/xml',
                                  sample.filename
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer transition-colors"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t('einvoice:workspace.downloadSample')}</span>
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-slate-600">
                      {t('einvoice:workspace.samplePackNote')}
                    </p>
                  </div>

                  {selectedFile && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 text-xs sm:text-sm">
                      <p className="font-medium text-slate-900">
                        <span className="text-slate-600">{t('einvoice:workspace.selectedFileLabel')} </span>
                        <span className="font-mono font-bold">{selectedFile.name}</span>{' '}
                        <span className="text-slate-600 tabular-nums">
                          ({(selectedFile.size / 1024).toFixed(1)} KB)
                        </span>
                      </p>
                      <button
                        type="button"
                        onClick={() => handleFilesChosen(null)}
                        className="text-xs font-semibold text-rose-800 hover:underline cursor-pointer"
                      >
                        {t('einvoice:workspace.clearSelectedFile')}
                      </button>
                    </div>
                  )}

                  {((selectedFile && isPdfInvoiceFile(selectedFile.name, selectedFile.type)) ||
                    batchQueue.some((file) => isPdfInvoiceFile(file.name, file.type))) && (
                    <p className="rounded-lg border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 text-xs sm:text-sm text-blue-950">
                      {t('einvoice:workspace.pdfSelectedHint')}
                    </p>
                  )}

                  {batchQueue.length > 1 && (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-bold text-slate-950">
                          {t('einvoice:workspace.batchHeading', { count: batchQueue.length })}
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleFilesChosen(null)}
                          className="text-xs font-semibold text-rose-800 hover:underline cursor-pointer"
                        >
                          {t('einvoice:workspace.batchQueueClear')}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700">{t('einvoice:workspace.batchHint')}</p>
                    </div>
                  )}
                </div>

                {/* Validation Target Profile & Options */}
                <fieldset className="space-y-3 pt-2 border-t border-slate-200">
                  <legend className="text-sm font-bold text-slate-950">
                    {t('einvoice:workspace.targetLabel')}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(['AUTO', 'XRECHNUNG', 'EN16931'] as const).map((profileKey) => (
                      <label
                        key={profileKey}
                        className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                          selectedProfile === profileKey
                            ? 'border-blue-600 bg-blue-50 text-blue-950'
                            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="einvoice-target-profile"
                          value={profileKey}
                          checked={selectedProfile === profileKey}
                          onChange={() => handleProfileChange(profileKey)}
                          className="h-4 w-4 text-blue-700"
                        />
                        <span>{t(`einvoice:workspace.profiles.${profileKey}`)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="space-y-2.5">
                  <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={runPlausibility}
                      onChange={(e) => setRunPlausibility(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
                    />
                    <span>{t('einvoice:workspace.plausibilityLabel')}</span>
                  </label>

                  <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includePreview}
                      onChange={(e) => setIncludePreview(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
                    />
                    <span>{t('einvoice:workspace.includePreviewLabel')}</span>
                  </label>
                </div>

                {/* ZUGFeRD/Factur-X PDF Notice */}
                <p className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs sm:text-sm text-blue-950">
                  {t('einvoice:workspace.pdfNotice')}
                </p>

                {/* Live Progress (aria-live polite, zero focus jump) */}
                {validating && progressStage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-2"
                  >
                    <p className="text-sm font-bold text-blue-950">
                      {t('einvoiceValidation:progressAnnouncement', {
                        current: progressIdx,
                        total: totalStages,
                        stageLabel: t(`einvoiceValidation:stages.${progressStage}`),
                      })}
                    </p>
                    <div className="h-2 w-full rounded-full bg-blue-100 overflow-hidden">
                      <div
                        className={`h-full bg-blue-700 transition-all duration-200 ${
                          [
                            'w-[10%]',
                            'w-[20%]',
                            'w-[30%]',
                            'w-[40%]',
                            'w-[50%]',
                            'w-[60%]',
                            'w-[70%]',
                            'w-[80%]',
                            'w-[90%]',
                            'w-full',
                          ][Math.min(Math.max(progressIdx - 1, 0), 9)]
                        }`}
                      />
                    </div>
                  </div>
                )}

                {/* Safe Validation / Security Rejection Error Banner (or Line Quota Gate) */}
                {safeError && safeError.code === 'QUOTA_EXCEEDED' ? (
                  <EInvoiceQuotaGate
                    locale={locale}
                    exceededMetric="einvoiceLines"
                    actualCount={Number(safeError.detailParams?.actual ?? 0)}
                    limitCount={Number(safeError.detailParams?.limit ?? entitlements.maxLines)}
                    onUnlocked={() => {
                      setSafeError(null);
                      void handleStartValidation();
                    }}
                  />
                ) : safeError ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-300 bg-rose-50 p-4 space-y-1.5 text-rose-950"
                  >
                    <h2 className="text-sm sm:text-base font-bold flex items-center gap-2">
                      <AlertOctagon className="h-5 w-5 text-rose-800 shrink-0" aria-hidden="true" />
                      <span>{t(`einvoiceErrors:${safeError.code}.title`, safeError.fallbackTitle)}</span>
                    </h2>
                    <p className="text-xs sm:text-sm leading-relaxed">
                      {t(`einvoiceErrors:${safeError.code}.message`, safeError.fallbackMessage)}
                    </p>
                  </div>
                ) : null}

                {/* Batch File Quota Gate */}
                {batchQuotaError && !batchQuotaError.allowed && (
                  <EInvoiceQuotaGate
                    locale={locale}
                    exceededMetric="einvoiceBatchFiles"
                    actualCount={batchQuotaError.actualCount}
                    limitCount={batchQuotaError.limitCount}
                    onUnlocked={() => setBatchQuotaError(null)}
                  />
                )}

                {/* Start / Cancel Buttons */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {manifestState.status === 'ready' && !validating && batchQueue.length <= 1 && (
                    <button
                      type="button"
                      disabled={!selectedFile}
                      onClick={handleStartValidation}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <span>{t('einvoice:workspace.startButton')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {manifestState.status === 'ready' && !validating && batchQueue.length > 1 && (
                    <button
                      type="button"
                      onClick={handleStartBatchValidation}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer transition-colors"
                    >
                      <span>
                        {t('einvoice:workspace.batchRunButton', { count: batchQueue.length })}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {manifestState.status === 'loading' && (
                    <p className="text-xs font-semibold text-slate-600" role="status">
                      {t('einvoice:workspace.bundleChecking')}
                    </p>
                  )}

                  {validating && (
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-900 hover:bg-rose-100 cursor-pointer"
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{t('einvoice:workspace.cancelButton')}</span>
                    </button>
                  )}
                </div>

                {/* Sequential Local Batch Queue Table */}
                {batchItems.length > 0 && (
                  <section className="pt-4 border-t border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-slate-950">
                        {t('einvoice:workspace.batchSummaryHeading')}
                      </h2>

                      <div className="flex flex-wrap items-center gap-2">
                        {entitlements.canDownloadEvidenceReports && (
                          <>
                            <button
                              type="button"
                              onClick={handleExportBatchJson}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t('einvoice:workspace.batchExportJson')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleExportBatchCsv}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t('einvoice:workspace.batchExportCsv')}</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={clearVolatileSession}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t('einvoiceValidation:actions.deleteSessionData')}</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                            <th scope="col" className="px-3 py-2 font-semibold">
                              {t('einvoice:workspace.batchCols.file')}
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                              {t('einvoice:workspace.batchCols.lines')}
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                              {t('einvoice:workspace.batchCols.profile')}
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                              {t('einvoice:workspace.batchCols.classification')}
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                              {t('einvoice:workspace.batchCols.errors')}
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                              {t('einvoice:workspace.batchCols.action')}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {batchItems.map((item) => {
                            const statusLabel =
                              item.status === 'pending'
                                ? t('einvoice:workspace.batchPending')
                                : item.status === 'running'
                                  ? t('einvoice:workspace.batchRunning')
                                  : item.status === 'error'
                                    ? t('einvoice:workspace.batchError')
                                    : item.result
                                      ? t(`einvoiceValidation:classifications.${item.result.classification}`)
                                      : t('einvoice:workspace.batchDone');
                            return (
                              <tr key={`${item.index}-${item.filename}`}>
                                <td className="px-3 py-2 font-mono font-semibold text-slate-900">
                                  {item.filename}
                                  {item.extractedFromPdf && (
                                    <span className="block font-sans text-xs font-medium text-blue-800">
                                      {t('einvoice:workspace.extractedFromPdfShort', {
                                        attachment: item.extractedFromPdf.attachmentFilename,
                                      })}
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-2 font-mono tabular-nums">
                                  {item.result?.extractedData?.lineCount ?? '-'}
                                </td>
                                <td className="px-3 py-2 font-mono">
                                  {item.result?.effectiveRuleProfile ?? '-'}
                                </td>
                                <td className="px-3 py-2 font-semibold">{statusLabel}</td>
                                <td className="px-3 py-2 font-mono tabular-nums">
                                  {item.result
                                    ? `${item.result.counts.officialErrors} / ${item.result.counts.officialWarnings}`
                                    : item.error?.code ?? '-'}
                                </td>
                                <td className="px-3 py-2">
                                  {item.result ? (
                                    <button
                                      type="button"
                                      onClick={() => setActiveBatchResultIdx(item.index)}
                                      className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-900 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                                    >
                                      {t('einvoice:workspace.batchViewResult')}
                                    </button>
                                  ) : (
                                    <span className="text-xs text-slate-600">
                                      {item.error?.fallbackTitle ?? '—'}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}
              </div>

              {/* Right Column: Pinned Rule Bundle Specs & Local Guarantees */}
              <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <h2 className="text-base font-bold text-slate-950">
                  {t('einvoice:workspace.specsSummaryHeading')}
                </h2>
                <dl className="space-y-3 text-xs">
                  <div>
                    <dt className="font-semibold text-slate-600">
                      {t('einvoice:workspace.supportedFormatsLabel')}
                    </dt>
                    <dd className="text-slate-900 mt-0.5 leading-relaxed">
                      {t('einvoice:workspace.supportedFormatsValue')}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-600">{t('einvoice:workspace.maxSizeLabel')}</dt>
                    <dd className="text-slate-900 mt-0.5">{t('einvoice:workspace.maxSizeValue')}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-600">
                      {t('einvoice:workspace.bundleVersionLabel')}
                    </dt>
                    <dd className="font-mono text-slate-900 mt-0.5">
                      {manifestState.status === 'ready'
                        ? `${manifestState.manifest.bundleVersion} (XR ${manifestState.manifest.xrechnungVersion} · EN 16931 ${manifestState.manifest.cenSchematronVersion})`
                        : 'v2026-08-31'}
                    </dd>
                  </div>
                  {manifestState.status === 'ready' && (
                    <div>
                      <dt className="font-semibold text-slate-600">
                        {t('einvoice:workspace.bundleChecksumLabel')}
                      </dt>
                      <dd className="font-mono text-slate-700 break-all mt-0.5">
                        {manifestState.manifest.sha256}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-semibold text-slate-600">{t('einvoice:workspace.privacySummaryLabel')}</dt>
                    <dd className="text-emerald-900 font-medium mt-0.5 leading-relaxed">
                      {t('einvoice:workspace.privacySummaryValue')}
                    </dd>
                  </div>
                </dl>
                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    {t('einvoice:workspace.guidesHeading')}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {t('einvoice:workspace.guidesIntro')}
                  </p>
                  <ul className="space-y-1.5 text-xs">
                    {[
                      'br-de-15-leitweg-id-bt10',
                      'br-de-18-skonto-payment-terms',
                      'br-co-15-rounding-vat-mismatch',
                      'batch-check-received-einvoices-gdpr',
                    ].map((guideId) => {
                      const guide = getGuideById(guideId);
                      if (!guide) return null;
                      return (
                        <li key={guide.id}>
                          <Link
                            to={getGuidePath(guide, locale)}
                            className="inline-flex items-start gap-1.5 font-medium text-blue-700 hover:underline leading-snug"
                          >
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{guide.locales[locale].title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <Link
                    to={`${ROUTE_MAP.guides[locale]}?category=einvoice`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-blue-700 pt-1"
                  >
                    <span>{t('einvoice:workspace.guidesBrowseAll')}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </aside>
            </div>
          )}

          {/* Extracted-from-PDF provenance banner */}
          {displayedResult && displayedExtractedFromPdf && (
            <div
              role="status"
              className="rounded-2xl border border-blue-300 bg-blue-50 p-4 sm:p-5 text-blue-950"
            >
              <p className="text-sm sm:text-base font-bold flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-800 shrink-0" aria-hidden="true" />
                <span>{t('einvoice:workspace.extractedFromPdfTitle')}</span>
              </p>
              <p className="text-xs sm:text-sm leading-relaxed mt-1">
                {t('einvoice:workspace.extractedFromPdf', {
                  attachment: displayedExtractedFromPdf.attachmentFilename,
                  pdf: displayedExtractedFromPdf.pdfFilename,
                })}
              </p>
            </div>
          )}

          {/* Visible FAQ: before/after generation, technical vs substantive
              check (energy invoices), scope — same entries as homepage. */}
          <section aria-labelledby="validator-faq-heading" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4">
            <h2 id="validator-faq-heading" className="text-base sm:text-lg font-bold text-slate-950">
              {t('faq:heading')}
            </h2>
            <div className="space-y-4">
              {(t('faq:items', { returnObjects: true }) as Array<{ q: string; a: string }>)
                .slice(0, 5)
                .map((item) => (
                  <div key={item.q} className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900">{item.q}</h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-700">{item.a}</p>
                  </div>
                ))}
            </div>
          </section>

          {/* Full Validation Results Workspace */}
          {displayedResult && (
            <EInvoiceResultsWorkspace
              result={displayedResult}
              locale={locale}
              showPreview={includePreview}
              summaryHeadingRef={summaryHeadingRef}
              onBackToBatch={
                activeBatchResultIdx !== null ? () => setActiveBatchResultIdx(null) : undefined
              }
              onValidateAnother={prepareNextFileValidation}
              onDeleteSessionData={clearVolatileSession}
              onEnablePreviewRequest={() => {
                setIncludePreview(true);
              }}
              onRegisterObjectUrl={(url) => objectUrlsRef.current.add(url)}
            />
          )}
        </div>
      </div>
    </>
  );
}

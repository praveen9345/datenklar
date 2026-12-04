import type {
  CleanupOptions,
  CleanupResult,
  ColumnMapping,
  ParsedTabularSheet,
  RowResolutionPatch,
} from '../domain/cleanupEngine';
import type {
  PdfPositionedTextItem,
  PdfTableExtractionResult,
  PdfTableUserOverride,
  PdfVectorLine,
} from '../domain/pdfTableEngine';
import type { MonthlyReportResult, ReportRecipe } from '../domain/reportEngine';
import { handleWorkerRequest, type WorkerRequest } from '../workers/dataProcessing.worker';

let workerInstance: Worker | null = null;
let requestCounter = 0;

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (err: Error) => void;
}

const pendingCalls = new Map<number, PendingCall>();

function getOrCreateWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return null;
  }
  if (!workerInstance) {
    try {
      workerInstance = new Worker(new URL('../workers/dataProcessing.worker.ts', import.meta.url), {
        type: 'module',
      });
      workerInstance.onmessage = (event: MessageEvent<{ id: number; ok: boolean; data?: unknown; error?: string }>) => {
        const msg = event.data;
        const pending = pendingCalls.get(msg.id);
        if (!pending) return;
        pendingCalls.delete(msg.id);
        if (msg.ok) {
          pending.resolve(msg.data);
        } else {
          pending.reject(new Error(msg.error || 'worker_processing_failed'));
        }
      };
      workerInstance.onerror = (err) => {
        for (const [, pending] of pendingCalls) {
          pending.reject(new Error(err.message || 'worker_runtime_error'));
        }
        pendingCalls.clear();
        workerInstance = null;
      };
    } catch {
      return null;
    }
  }
  return workerInstance;
}

async function dispatchWorker<T>(
  buildRequest: (id: number) => WorkerRequest,
  transferables: Transferable[] = []
): Promise<T> {
  requestCounter += 1;
  const id = requestCounter;
  const req = buildRequest(id);

  const worker = getOrCreateWorker();
  if (!worker) {
    return (await handleWorkerRequest(req)) as T;
  }

  return new Promise<T>((resolve, reject) => {
    pendingCalls.set(id, {
      resolve: (val) => resolve(val as T),
      reject,
    });
    worker.postMessage(req, transferables);
  });
}

export function runCleanupFromBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  options?: CleanupOptions,
  sheetName?: string
) {
  const copy = buffer.slice(0);
  return dispatchWorker<{ sheet: ParsedTabularSheet; result: CleanupResult }>(
    (id) => ({ id, type: 'cleanup_buffer', payload: { buffer: copy, fileName, options, sheetName } }),
    [copy]
  );
}

export function runCleanupFromCsvText(rawText: string, fileName: string, options?: CleanupOptions) {
  return dispatchWorker<{ sheet: ParsedTabularSheet; result: CleanupResult }>((id) => ({
    id,
    type: 'cleanup_csv_text',
    payload: { rawText, fileName, options },
  }));
}

export function rerunCleanupWithMapping(
  sheet: ParsedTabularSheet,
  mapping: ColumnMapping,
  options?: CleanupOptions
) {
  return dispatchWorker<{ sheet: ParsedTabularSheet; result: CleanupResult }>((id) => ({
    id,
    type: 'cleanup_rerun',
    payload: { sheet, mapping, options },
  }));
}

export function resolveCleanupRow(
  current: CleanupResult,
  patch: RowResolutionPatch,
  toleranceCents = 0
) {
  return dispatchWorker<CleanupResult>((id) => ({
    id,
    type: 'cleanup_resolve_row',
    payload: { current, patch, toleranceCents },
  }));
}

export function applyBatchDialectToCleanup(
  current: CleanupResult,
  patch: { dateSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy'; numberLocale?: 'de-DE' | 'en-GB' },
  toleranceCents = 0
) {
  return dispatchWorker<CleanupResult>((id) => ({
    id,
    type: 'cleanup_apply_dialect',
    payload: { current, patch, toleranceCents },
  }));
}

export function reextractPdfWithOverride(params: {
  items: PdfPositionedTextItem[];
  totalPages: number;
  scannedPagesDetected: number[];
  vectorLines?: PdfVectorLine[];
  userOverride?: PdfTableUserOverride;
  skewAnglesByPage?: Record<number, number>;
  wasTruncatedByPageLimit?: boolean;
}) {
  return dispatchWorker<PdfTableExtractionResult>((id) => ({
    id,
    type: 'pdf_extract_items',
    payload: params,
  }));
}

export function buildMonthlyReportFromBuffers(
  files: Array<{ fileName: string; buffer: ArrayBuffer; sheetName?: string }>,
  recipe: ReportRecipe,
  customMappings?: Record<string, ColumnMapping>
) {
  const cloned = files.map((f) => ({
    fileName: f.fileName,
    buffer: f.buffer.slice(0),
    sheetName: f.sheetName,
  }));
  return dispatchWorker<{ sheets: ParsedTabularSheet[]; report: MonthlyReportResult }>(
    (id) => ({
      id,
      type: 'monthly_report_buffers',
      payload: { files: cloned, recipe, customMappings },
    }),
    cloned.map((c) => c.buffer)
  );
}

export function buildMonthlyReportFromSheets(
  sheets: ParsedTabularSheet[],
  recipe: ReportRecipe,
  customMappings?: Record<string, ColumnMapping>
) {
  return dispatchWorker<{ sheets: ParsedTabularSheet[]; report: MonthlyReportResult }>((id) => ({
    id,
    type: 'monthly_report_sheets',
    payload: { sheets, recipe, customMappings },
  }));
}

export function applyBatchDialectToReport(
  current: MonthlyReportResult,
  patch: { dateSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy'; numberLocale?: 'de-DE' | 'en-GB' }
) {
  return dispatchWorker<MonthlyReportResult>((id) => ({
    id,
    type: 'monthly_report_apply_dialect',
    payload: { current, patch },
  }));
}

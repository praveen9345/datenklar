import type {
  EInvoiceLocale,
  ExtractedFromPdfInfo,
  SafeValidationError,
  ValidationProgressStage,
  ValidationResult,
  ValidationTargetProfile,
  WorkerProgressMessage,
  WorkerReadyMessage,
  WorkerValidationRequest,
  WorkerValidationResponse,
} from '../types';
import { SAFETY_LIMITS } from './safetyGate';
import { createSafeError, SafeValidationException } from './safeErrors';
import { extractEmbeddedInvoiceXml, isPdfInvoiceFile } from './pdfEmbeddedXml';
import { comparePdfTextToXml } from './pdfXmlCompare';

export interface EInvoiceRunCallbacks {
  onProgress?: (msg: WorkerProgressMessage) => void;
}

export interface EInvoiceValidationController {
  runValidation: (
    params: {
      file: File;
      selectedProfile: ValidationTargetProfile;
      locale: EInvoiceLocale;
      runPlausibilityChecks: boolean;
      includeInvoiceDataPreview: boolean;
      maxAllowedLines?: number;
    },
    callbacks?: EInvoiceRunCallbacks
  ) => Promise<{
    status: 'completed' | 'rejected' | 'failed' | 'cancelled';
    result?: ValidationResult;
    error?: SafeValidationError;
    /** Set when the validated XML was extracted from a ZUGFeRD/Factur-X PDF. */
    extractedFromPdf?: ExtractedFromPdfInfo;
  }>;
  cancelActive: () => void;
  terminate: () => void;
}

export function createEInvoiceWorkerClient(
  timeoutMs: number = SAFETY_LIMITS.TIMEOUT_MS
): EInvoiceValidationController {
  let activeWorker: Worker | null = null;
  let activeWorkerReady: Promise<void> | null = null;
  let activeRequestId: string | null = null;
  let activeTimeoutId: ReturnType<typeof setTimeout> | null = null;
  let activeResolve:
    | ((val: {
        status: 'completed' | 'rejected' | 'failed' | 'cancelled';
        result?: ValidationResult;
        error?: SafeValidationError;
        extractedFromPdf?: ExtractedFromPdfInfo;
      }) => void)
    | null = null;
  let activeLocale: EInvoiceLocale = 'de-DE';

  const clearTimer = () => {
    if (activeTimeoutId !== null) {
      clearTimeout(activeTimeoutId);
      activeTimeoutId = null;
    }
  };

  const terminateWorker = () => {
    clearTimer();
    if (activeWorker) {
      try {
        activeWorker.terminate();
      } catch {
        // ignore termination error
      }
      activeWorker = null;
    }
    activeWorkerReady = null;
    activeRequestId = null;
  };

  const ensureWorker = (): { worker: Worker; ready: Promise<void> } => {
    if (!activeWorker || !activeWorkerReady) {
      const worker = new Worker(
        new URL('../workers/einvoiceValidator.worker.ts', import.meta.url),
        { type: 'module' }
      );
      activeWorker = worker;
      activeWorkerReady = new Promise<void>((resolveReady, rejectReady) => {
        const initTimeout = setTimeout(() => {
          rejectReady(new Error('WORKER_INIT_TIMEOUT'));
        }, timeoutMs);

        const onInitMsg = (
          ev: MessageEvent<WorkerReadyMessage | WorkerProgressMessage | WorkerValidationResponse>
        ) => {
          if (ev.data?.type === 'ready') {
            clearTimeout(initTimeout);
            worker.removeEventListener('message', onInitMsg);
            worker.removeEventListener('error', onInitErr);
            resolveReady();
          }
        };

        const onInitErr = () => {
          clearTimeout(initTimeout);
          worker.removeEventListener('message', onInitMsg);
          worker.removeEventListener('error', onInitErr);
          rejectReady(new Error('WORKER_INIT_ERROR'));
        };

        worker.addEventListener('message', onInitMsg);
        worker.addEventListener('error', onInitErr);
      });
    }
    return { worker: activeWorker, ready: activeWorkerReady };
  };

  const cancelActive = () => {
    const reqId = activeRequestId;
    const resolve = activeResolve;
    const locale = activeLocale;
    if (!reqId) return;

    if (activeWorker) {
      try {
        activeWorker.postMessage({ type: 'cancel', requestId: reqId });
      } catch {
        // ignore
      }
    }
    // Terminate worker promptly to release any large buffers / Saxon / libxml memory
    terminateWorker();
    activeResolve = null;
    if (resolve) {
      resolve({
        status: 'cancelled',
        error: createSafeError('VALIDATION_CANCELLED', 'file_gate', locale),
      });
    }
  };

  const runValidation: EInvoiceValidationController['runValidation'] = async (params, callbacks) => {
    if (activeRequestId) {
      cancelActive();
    }

    const requestId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    activeRequestId = requestId;
    activeLocale = params.locale;

    let buffer = await params.file.arrayBuffer();
    // Guard against cancellation during async file read
    if (activeRequestId !== requestId) {
      return {
        status: 'cancelled',
        error: createSafeError('VALIDATION_CANCELLED', 'file_gate', params.locale),
      };
    }

    // Hybrid ZUGFeRD/Factur-X PDF: extract the embedded invoice XML locally
    // (pdf.js, in-memory bytes only) and feed it into the same worker
    // pipeline as a standalone .xml file. A PDF without embedded invoice
    // XML fails closed here with a friendly error.
    let effectiveFilename = params.file.name;
    let effectiveMimeType = params.file.type || '';
    let extractedFromPdf: ExtractedFromPdfInfo | undefined;
    let pdfText = '';
    if (isPdfInvoiceFile(params.file.name, params.file.type || '')) {
      try {
        const extracted = await extractEmbeddedInvoiceXml(
          new Uint8Array(buffer),
          params.locale
        );
        if (activeRequestId !== requestId) {
          return {
            status: 'cancelled',
            error: createSafeError('VALIDATION_CANCELLED', 'file_gate', params.locale),
          };
        }
        buffer = extracted.xmlBytes.buffer.slice(
          extracted.xmlBytes.byteOffset,
          extracted.xmlBytes.byteOffset + extracted.xmlBytes.byteLength
        ) as ArrayBuffer;
        pdfText = extracted.pdfText;
        effectiveFilename = extracted.attachmentFilename;
        effectiveMimeType = 'application/xml';
        extractedFromPdf = {
          pdfFilename: params.file.name,
          pdfSizeBytes: extracted.pdfSizeBytes,
          attachmentFilename: extracted.attachmentFilename,
        };
      } catch (err) {
        if (activeRequestId !== requestId) {
          return {
            status: 'cancelled',
            error: createSafeError('VALIDATION_CANCELLED', 'file_gate', params.locale),
          };
        }
        return {
          status: 'rejected',
          error:
            err instanceof SafeValidationException
              ? err.safeError
              : createSafeError('PDF_EXTRACTION_FAILED', 'file_gate', params.locale),
        };
      }
    }

    const { worker, ready } = ensureWorker();

    try {
      await ready;
    } catch (err) {
      if (activeRequestId !== requestId) {
        return {
          status: 'cancelled',
          error: createSafeError('VALIDATION_CANCELLED', 'file_gate', params.locale),
        };
      }
      terminateWorker();
      const isTimeout = err instanceof Error && err.message === 'WORKER_INIT_TIMEOUT';
      return {
        status: 'failed',
        error: createSafeError(
          isTimeout ? 'VALIDATION_TIMEOUT' : 'ENGINE_FAILURE',
          'file_gate',
          params.locale
        ),
      };
    }

    if (activeRequestId !== requestId) {
      return {
        status: 'cancelled',
        error: createSafeError('VALIDATION_CANCELLED', 'file_gate', params.locale),
      };
    }

    return new Promise((resolve) => {
      activeResolve = resolve;

      activeTimeoutId = setTimeout(() => {
        if (activeRequestId !== requestId) return;
        terminateWorker();
        activeResolve = null;
        resolve({
          status: 'failed',
          error: createSafeError(
            'VALIDATION_TIMEOUT',
            'schema_validation' as ValidationProgressStage,
            params.locale
          ),
        });
      }, timeoutMs);

      worker.onmessage = (
        ev: MessageEvent<WorkerReadyMessage | WorkerProgressMessage | WorkerValidationResponse>
      ) => {
        const msg = ev.data;
        if (!msg || msg.type === 'ready' || msg.requestId !== requestId) return;

        if (msg.type === 'progress') {
          callbacks?.onProgress?.(msg);
          return;
        }

        if (msg.type === 'result') {
          clearTimer();
          activeRequestId = null;
          activeResolve = null;
          resolve({
            status: msg.status,
            result:
              msg.result && pdfText && msg.result.extractedData
                ? { ...msg.result, pdfXmlComparison: comparePdfTextToXml(pdfText, msg.result.extractedData) }
                : msg.result,
            error: msg.error,
            extractedFromPdf,
          });
        }
      };

      worker.onerror = () => {
        if (activeRequestId !== requestId) return;
        terminateWorker();
        activeResolve = null;
        resolve({
          status: 'failed',
          error: createSafeError('ENGINE_FAILURE', 'schema_validation', params.locale),
        });
      };

      const reqPayload: WorkerValidationRequest = {
        requestId,
        fileBytes: buffer,
        originalFilename: effectiveFilename,
        mimeType: effectiveMimeType,
        selectedProfile: params.selectedProfile,
        locale: params.locale,
        options: {
          runPlausibilityChecks: params.runPlausibilityChecks,
          includeInvoiceDataPreview: params.includeInvoiceDataPreview,
          maxAllowedLines: params.maxAllowedLines,
        },
      };

      // Transfer ArrayBuffer ownership directly to the worker
      worker.postMessage(reqPayload, [buffer]);
    });
  };

  return {
    runValidation,
    cancelActive,
    terminate: () => {
      activeResolve = null;
      terminateWorker();
    },
  };
}

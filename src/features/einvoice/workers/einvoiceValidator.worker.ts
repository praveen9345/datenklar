import type {
  WorkerCancelMessage,
  WorkerProgressMessage,
  WorkerValidationRequest,
  WorkerValidationResponse,
} from '../types';
import { createSafeError } from '../engine/safeErrors';
import { normalizeUnknownToSafeError } from '../engine/safetyGate';
import {
  VALIDATION_PROGRESS_ORDER,
  runEInvoiceValidationPipeline,
} from '../engine/validateEInvoicePipeline';

const cancelledRequests = new Set<string>();

self.onmessage = async (event: MessageEvent<WorkerValidationRequest | WorkerCancelMessage>) => {
  const payload = event.data;

  if ('type' in payload && payload.type === 'cancel') {
    cancelledRequests.add(payload.requestId);
    return;
  }

  const req = payload as WorkerValidationRequest;
  let currentStage = VALIDATION_PROGRESS_ORDER[0];
  let byteView: Uint8Array | null = new Uint8Array(req.fileBytes);

  try {
    const result = await runEInvoiceValidationPipeline({
      requestId: req.requestId,
      bytes: byteView,
      originalFilename: req.originalFilename,
      mimeType: req.mimeType,
      selectedProfile: req.selectedProfile,
      locale: req.locale,
      runPlausibilityChecks: req.options.runPlausibilityChecks,
      includeInvoiceDataPreview: req.options.includeInvoiceDataPreview,
      maxAllowedLines: req.options.maxAllowedLines,
      isCancelled: () => cancelledRequests.has(req.requestId),
      onProgress: (stage, stageIndex, totalStages) => {
        currentStage = stage;
        const progressMsg: WorkerProgressMessage = {
          type: 'progress',
          requestId: req.requestId,
          stage,
          stageIndex,
          totalStages,
        };
        self.postMessage(progressMsg);
      },
    });

    if (cancelledRequests.has(req.requestId)) {
      const response: WorkerValidationResponse = {
        type: 'result',
        requestId: req.requestId,
        status: 'cancelled',
        error: createSafeError('VALIDATION_CANCELLED', currentStage, req.locale),
      };
      self.postMessage(response);
      return;
    }

    const response: WorkerValidationResponse = {
      type: 'result',
      requestId: req.requestId,
      status: 'completed',
      result,
    };
    self.postMessage(response);
  } catch (err) {
    if (
      (err instanceof Error && err.message === 'VALIDATION_CANCELLED_INTERNAL') ||
      cancelledRequests.has(req.requestId)
    ) {
      const response: WorkerValidationResponse = {
        type: 'result',
        requestId: req.requestId,
        status: 'cancelled',
        error: createSafeError('VALIDATION_CANCELLED', currentStage, req.locale),
      };
      self.postMessage(response);
    } else {
      const safeError = normalizeUnknownToSafeError(err, currentStage, req.locale);
      const response: WorkerValidationResponse = {
        type: 'result',
        requestId: req.requestId,
        status: safeError.securityRejected ? 'rejected' : 'failed',
        error: safeError,
      };
      self.postMessage(response);
    }
  } finally {
    // Scrub byte buffer reference immediately after completion/failure
    if (byteView) {
      byteView.fill(0);
      byteView = null;
    }
    cancelledRequests.delete(req.requestId);
  }
};

// Notify main thread after module initialization (including libxml2-wasm top-level await)
self.postMessage({ type: 'ready' });

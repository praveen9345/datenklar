import type { SafeValidationError, ValidationProgressStage, ValidationResult } from './index';

export type EInvoiceQuotaMetric = 'einvoiceLines' | 'einvoiceBatchFiles';

export interface QuotaExceededDetails {
  metric: EInvoiceQuotaMetric;
  actualCount: number;
  limitCount: number;
}

export interface EInvoiceBatchItem {
  id: string;
  file: File;
  filename: string;
  sizeBytes: number;
  status: 'queued' | 'running' | 'completed' | 'rejected' | 'failed' | 'cancelled' | 'quota_blocked';
  progressStage?: ValidationProgressStage;
  result?: ValidationResult;
  error?: SafeValidationError;
  quotaExceeded?: QuotaExceededDetails;
}

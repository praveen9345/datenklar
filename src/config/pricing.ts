export type PlanId = 'free' | 'pro' | 'team';
export type PaidPlanId = Exclude<PlanId, 'free'>;
export type PackageId = 'excel_rescue' | 'pdf_data_rescue' | 'refresh_report';

export interface PlanDefinition {
  id: PlanId;
  priceCents: number;
  annualMonthlyPriceCents?: number;
  annualTotalPriceCents?: number;
  billingCycle: 'free' | 'monthly';
  recommended?: boolean;
}

/**
 * Temporary Launch Promotion: unlocks Pro limits (100,000 rows, 250 PDF pages, unlimited report files & .json recipes)
 * for every user at €0 while keeping regular Free/Pro/Team pricing definitions intact and reversible.
 */
export const FREE_LAUNCH_PROMO_ACTIVE = true;

export const FREE_TIER_LIMITS = {
  maxCleanupRows: 1000,
  maxPdfPages: 5,
  maxReportFiles: 5,
  maxReportRows: 1000,
  maxEInvoiceLines: 100,
  maxEInvoiceBatchFiles: 1,
} as const;

export const PRO_TIER_EINVOICE_LIMITS = {
  maxLines: 10_000,
  maxBatchFiles: 50,
} as const;

export interface EInvoiceEntitlements {
  tier: 'free' | 'pro';
  maxLines: number;
  maxBatchFiles: number;
  canBatch: boolean;
  canDownloadEvidenceReports: boolean;
  canViewCorrectionGuides: boolean;
}

export function getEInvoiceEntitlements(isProActive: boolean): EInvoiceEntitlements {
  if (isProActive) {
    return {
      tier: 'pro',
      maxLines: PRO_TIER_EINVOICE_LIMITS.maxLines,
      maxBatchFiles: PRO_TIER_EINVOICE_LIMITS.maxBatchFiles,
      canBatch: true,
      canDownloadEvidenceReports: true,
      canViewCorrectionGuides: true,
    };
  }
  return {
    tier: 'free',
    maxLines: FREE_TIER_LIMITS.maxEInvoiceLines,
    maxBatchFiles: FREE_TIER_LIMITS.maxEInvoiceBatchFiles,
    canBatch: false,
    canDownloadEvidenceReports: false,
    canViewCorrectionGuides: false,
  };
}

export const PRICING_PLANS: readonly PlanDefinition[] = [
  {
    id: 'free',
    priceCents: 0,
    billingCycle: 'free',
  },
  {
    id: 'pro',
    priceCents: 500,
    annualMonthlyPriceCents: 400,
    annualTotalPriceCents: 4800,
    billingCycle: 'monthly',
    recommended: true,
  },
  {
    id: 'team',
    priceCents: 2900,
    annualMonthlyPriceCents: 2300,
    annualTotalPriceCents: 27600,
    billingCycle: 'monthly',
  },
] as const;

export interface UsageQuotaResult {
  allowed: boolean;
  exceededMetric: 'rows' | 'pages' | 'files' | null;
  actualCount: number;
  limitCount: number;
}

export interface EInvoiceQuotaResult {
  allowed: boolean;
  exceededMetric: 'einvoiceLines' | 'einvoiceBatchFiles' | null;
  actualCount: number;
  limitCount: number;
}

export function checkEInvoiceLineQuota(lineCount: number, isProActive: boolean): EInvoiceQuotaResult {
  const limit = isProActive ? PRO_TIER_EINVOICE_LIMITS.maxLines : FREE_TIER_LIMITS.maxEInvoiceLines;
  if (lineCount <= limit) {
    return { allowed: true, exceededMetric: null, actualCount: lineCount, limitCount: limit };
  }
  return {
    allowed: false,
    exceededMetric: 'einvoiceLines',
    actualCount: lineCount,
    limitCount: limit,
  };
}

export function checkEInvoiceBatchQuota(fileCount: number, isProActive: boolean): EInvoiceQuotaResult {
  const limit = isProActive
    ? PRO_TIER_EINVOICE_LIMITS.maxBatchFiles
    : FREE_TIER_LIMITS.maxEInvoiceBatchFiles;
  if (fileCount <= limit) {
    return { allowed: true, exceededMetric: null, actualCount: fileCount, limitCount: limit };
  }
  return {
    allowed: false,
    exceededMetric: 'einvoiceBatchFiles',
    actualCount: fileCount,
    limitCount: limit,
  };
}

export function checkCleanupQuota(rowCount: number, isProActive: boolean): UsageQuotaResult {
  if (isProActive || rowCount <= FREE_TIER_LIMITS.maxCleanupRows) {
    return { allowed: true, exceededMetric: null, actualCount: rowCount, limitCount: FREE_TIER_LIMITS.maxCleanupRows };
  }
  return {
    allowed: false,
    exceededMetric: 'rows',
    actualCount: rowCount,
    limitCount: FREE_TIER_LIMITS.maxCleanupRows,
  };
}

export function checkPdfQuota(pageCount: number, isProActive: boolean): UsageQuotaResult {
  if (isProActive || pageCount <= FREE_TIER_LIMITS.maxPdfPages) {
    return { allowed: true, exceededMetric: null, actualCount: pageCount, limitCount: FREE_TIER_LIMITS.maxPdfPages };
  }
  return {
    allowed: false,
    exceededMetric: 'pages',
    actualCount: pageCount,
    limitCount: FREE_TIER_LIMITS.maxPdfPages,
  };
}

export function checkReportQuota(fileCount: number, totalRowCount: number, isProActive: boolean): UsageQuotaResult {
  if (isProActive) {
    return { allowed: true, exceededMetric: null, actualCount: fileCount, limitCount: FREE_TIER_LIMITS.maxReportFiles };
  }
  if (fileCount > FREE_TIER_LIMITS.maxReportFiles) {
    return {
      allowed: false,
      exceededMetric: 'files',
      actualCount: fileCount,
      limitCount: FREE_TIER_LIMITS.maxReportFiles,
    };
  }
  if (totalRowCount > FREE_TIER_LIMITS.maxReportRows) {
    return {
      allowed: false,
      exceededMetric: 'rows',
      actualCount: totalRowCount,
      limitCount: FREE_TIER_LIMITS.maxReportRows,
    };
  }
  return { allowed: true, exceededMetric: null, actualCount: fileCount, limitCount: FREE_TIER_LIMITS.maxReportFiles };
}

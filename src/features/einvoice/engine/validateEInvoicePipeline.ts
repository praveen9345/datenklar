import type {
  RuleFinding,
  ValidationProgressStage,
  ValidationResult,
  ValidationTargetProfile,
  EInvoiceLocale,
} from '../types';
import type { AssetFetchFn } from './bundleIntegrity';
import { getVerifiedValidatorBundle } from './bundleIntegrity';
import { createSafeError, SafeValidationException } from './safeErrors';
import { runFileSafetyGate } from './safetyGate';
import { detectInvoiceFormatAndProfile } from './formatDetector';
import { validateWithBundledXsd } from './xsdValidator';
import {
  ensureSaxonRuntime,
  runEn16931Schematron,
  runXRechnungSchematron,
} from './schematronRunner';
import { extractCanonicalInvoiceModel, toExtractedInvoiceData } from './invoiceExtractor';
import { reconcileInvoiceArithmetic } from './arithmeticReconciler';
import { runCodeListChecks } from './codeListChecker';
import { runTabKlarPlausibilityChecks } from './plausibilityChecker';
import { classifyValidationResult, computeResultCounts } from './classification';
import {
  CORRECTION_GUIDE_VERSION,
  enrichFindingsWithCorrectionGuides,
} from '../correctionGuide';

export const TABKLAR_APP_VERSION = '1.0.0';
export const VALIDATOR_ENGINE_VERSION = 'tabklar-einvoice-1.0.0';

export const VALIDATION_PROGRESS_ORDER: ValidationProgressStage[] = [
  'file_gate',
  'secure_parse',
  'syntax_detection',
  'schema_validation',
  'en16931_validation',
  'profile_validation',
  'arithmetic_validation',
  'plausibility_validation',
  'correction_guide',
  'report_generation',
];

export interface PipelineRunParams {
  requestId: string;
  bytes: Uint8Array;
  originalFilename: string;
  mimeType?: string;
  selectedProfile: ValidationTargetProfile;
  locale: EInvoiceLocale;
  runPlausibilityChecks: boolean;
  includeInvoiceDataPreview: boolean;
  maxAllowedLines?: number;
  onProgress?: (stage: ValidationProgressStage, stageIndex: number, totalStages: number) => void;
  isCancelled?: () => boolean;
  assetFetcher?: AssetFetchFn;
}

export async function runEInvoiceValidationPipeline(
  params: PipelineRunParams
): Promise<ValidationResult> {
  const startedAt = Date.now();
  const totalStages = VALIDATION_PROGRESS_ORDER.length;

  const progress = (stage: ValidationProgressStage) => {
    if (params.isCancelled?.()) {
      throw new Error('VALIDATION_CANCELLED_INTERNAL');
    }
    const idx = VALIDATION_PROGRESS_ORDER.indexOf(stage) + 1;
    params.onProgress?.(stage, idx, totalStages);
  };

  // Stage 1 & 2: File safety gate, encoding decode, XXE/DOCTYPE/entity/limit scan & SHA-256
  progress('file_gate');
  const bundle = await getVerifiedValidatorBundle(params.locale, params.assetFetcher);

  progress('secure_parse');
  const safe = await runFileSafetyGate({
    bytes: params.bytes,
    filename: params.originalFilename,
    mimeType: params.mimeType,
    locale: params.locale,
  });

  if (params.maxAllowedLines !== undefined && safe.invoiceLineCount > params.maxAllowedLines) {
    throw new SafeValidationException(
      createSafeError('QUOTA_EXCEEDED', 'secure_parse', params.locale, {
        actual: safe.invoiceLineCount,
        limit: params.maxAllowedLines,
      })
    );
  }

  // Stage 3: Format & profile detection from XML namespace/root/IDs only
  progress('syntax_detection');
  const detection = detectInvoiceFormatAndProfile(
    safe.xmlString,
    params.selectedProfile,
    params.locale
  );

  // Stage 4: XML Schema validation (UBL 2.1 / CII 16B)
  progress('schema_validation');
  const xsdOutcome = validateWithBundledXsd(
    safe.xmlString,
    detection.detectedFormat,
    bundle.schemaFiles
  );

  const officialFindings: RuleFinding[] = [...xsdOutcome.findings];
  let schematronProducedOutput = true;

  // Stage 5: Official EN 16931 Schematron (when profile is supported)
  progress('en16931_validation');
  if (detection.effectiveRuleProfile !== null) {
    try {
      // CSP-safe load of verified SaxonJS runtime (eval is blocked live)
      await ensureSaxonRuntime(bundle.saxonRuntimeCode);
      const enFindings = runEn16931Schematron(safe.xmlString, detection, bundle);
      officialFindings.push(...enFindings);
    } catch {
      schematronProducedOutput = false;
    }
  }

  // Stage 6: Official XRechnung 3.0 Schematron (when XRechnung target applies)
  progress('profile_validation');
  if (detection.effectiveRuleProfile === 'XRECHNUNG' && schematronProducedOutput) {
    try {
      const xrFindings = runXRechnungSchematron(safe.xmlString, detection, bundle);
      officialFindings.push(...xrFindings);
    } catch {
      schematronProducedOutput = false;
    }
  }

  // Stage 7: Canonical extraction, exact decimal arithmetic & pinned code-list verification
  progress('arithmetic_validation');
  const canonicalModel = extractCanonicalInvoiceModel(detection.domDoc, detection.detectedFormat);
  const arithmeticResult = reconcileInvoiceArithmetic(canonicalModel, params.locale);
  const codeListChecks = runCodeListChecks(
    canonicalModel,
    bundle.codeLists,
    detection.effectiveRuleProfile
  );

  // Stage 8: Additional deterministic TabKlar plausibility checks (strictly separated)
  progress('plausibility_validation');
  const plausibilityRaw: RuleFinding[] = params.runPlausibilityChecks
    ? runTabKlarPlausibilityChecks(
        canonicalModel,
        arithmeticResult,
        bundle.codeLists,
        detection.effectiveRuleProfile,
        params.locale
      )
    : [...arithmeticResult.lexicalErrors];

  // Stage 9: Curated reviewed correction guide enrichment (no dynamic fabrication)
  progress('correction_guide');
  const enrichedOfficial = enrichFindingsWithCorrectionGuides(officialFindings, params.locale);
  const enrichedPlausibility = enrichFindingsWithCorrectionGuides(plausibilityRaw, params.locale);

  // Stage 10: Result classification, counts & summary extraction
  progress('report_generation');
  const counts = computeResultCounts(enrichedOfficial, enrichedPlausibility);
  const classification = classifyValidationResult({
    detection,
    counts,
    schemaValid: xsdOutcome.valid,
    schematronProducedOutput,
  });

  const result: ValidationResult = {
    requestId: params.requestId,
    tabklarVersion: TABKLAR_APP_VERSION,
    validatorEngineVersion: VALIDATOR_ENGINE_VERSION,
    correctionGuideVersion: CORRECTION_GUIDE_VERSION,
    bundleManifest: {
      bundle: bundle.manifest.bundle,
      bundleVersion: bundle.manifest.bundleVersion,
      xrechnungVersion: bundle.manifest.xrechnungVersion,
      kositReferenceVersion: bundle.manifest.kositReferenceVersion,
      cenSchematronVersion: bundle.manifest.cenSchematronVersion,
      publishedDate: bundle.manifest.publishedDate,
      sha256: bundle.manifest.sha256,
    },
    fileSha256: safe.sha256Hex,
    fileSizeBytes: safe.fileSizeBytes,
    selectedProfile: params.selectedProfile,
    effectiveRuleProfile: detection.effectiveRuleProfile,
    profileConflict: detection.profileConflict,
    detectedFormat: detection.detectedFormat,
    classification,
    recipientRequirementsChecked: false,
    counts,
    officialFindings: enrichedOfficial,
    plausibilityFindings: enrichedPlausibility,
    arithmeticChecks: arithmeticResult.checks,
    codeListChecks,
    extractedData: toExtractedInvoiceData(canonicalModel, params.includeInvoiceDataPreview),
    validatedAtIso: new Date().toISOString(),
    durationMs: Date.now() - startedAt,
    plausibilityChecksEnabled: params.runPlausibilityChecks,
  };

  return result;
}

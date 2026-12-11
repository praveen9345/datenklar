import type { ResultCounts, RuleFinding, ValidationClassification } from '../types';
import type { DetectionOutcome } from './formatDetector';

export function computeResultCounts(
  officialFindings: RuleFinding[],
  plausibilityFindings: RuleFinding[]
): ResultCounts {
  let officialFatal = 0;
  let officialErrors = 0;
  let officialWarnings = 0;
  let officialInformation = 0;
  let schemaErrors = 0;
  let schemaWarnings = 0;
  let en16931Errors = 0;
  let en16931Warnings = 0;
  let xrechnungErrors = 0;
  let xrechnungWarnings = 0;

  for (const f of officialFindings) {
    const isErr = f.severity === 'fatal' || f.severity === 'error';
    const isWarn = f.severity === 'warning';
    const isInfo = f.severity === 'information';

    if (f.severity === 'fatal') {
      officialFatal++;
      officialErrors++;
    } else if (f.severity === 'error') {
      officialErrors++;
    } else if (isWarn) {
      officialWarnings++;
    } else if (isInfo) {
      officialInformation++;
    }

    if (f.source === 'SCHEMA') {
      if (isErr) schemaErrors++;
      if (isWarn) schemaWarnings++;
    } else if (f.source === 'EN16931') {
      if (isErr) en16931Errors++;
      if (isWarn) en16931Warnings++;
    } else if (f.source === 'XRECHNUNG') {
      if (isErr) xrechnungErrors++;
      if (isWarn) xrechnungWarnings++;
    }
  }

  let plausibilityErrors = 0;
  let plausibilityWarnings = 0;
  let plausibilityInformation = 0;
  for (const f of plausibilityFindings) {
    if (f.severity === 'fatal' || f.severity === 'error') plausibilityErrors++;
    else if (f.severity === 'warning') plausibilityWarnings++;
    else plausibilityInformation++;
  }

  return {
    officialFatal,
    officialErrors,
    officialWarnings,
    officialInformation,
    schemaErrors,
    schemaWarnings,
    en16931Errors,
    en16931Warnings,
    xrechnungErrors,
    xrechnungWarnings,
    plausibilityErrors,
    plausibilityWarnings,
    plausibilityInformation,
    totalFindings: officialFindings.length + plausibilityFindings.length,
  };
}

export function classifyValidationResult(params: {
  detection: DetectionOutcome;
  counts: ResultCounts;
  schemaValid: boolean;
  schematronProducedOutput: boolean;
}): ValidationClassification {
  const { detection, counts, schemaValid, schematronProducedOutput } = params;

  if (detection.effectiveRuleProfile === null || detection.kositScenarioKey === 'UNSUPPORTED_PROFILE') {
    return 'UNSUPPORTED_PROFILE';
  }

  if (counts.officialFatal > 0 || counts.officialErrors > 0 || counts.en16931Errors > 0 || counts.xrechnungErrors > 0) {
    return 'TECHNICALLY_INVALID';
  }

  if (!schemaValid || !schematronProducedOutput || detection.profileConflict) {
    return 'NOT_READY_FOR_AUTOMATED_ACCEPTANCE';
  }

  if (counts.officialWarnings > 0 || counts.plausibilityErrors > 0 || counts.plausibilityWarnings > 0) {
    return 'TECHNICALLY_VALID_WITH_WARNINGS';
  }

  return 'TECHNICALLY_VALID';
}

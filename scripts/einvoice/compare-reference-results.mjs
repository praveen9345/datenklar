import { summarizeNormalizedFindings } from './normalize-reference-result.mjs';

/**
 * Compares Browser pipeline officialFindings against Reference validator officialFindings.
 * Focuses strictly on official schema + EN 16931 + XRechnung findings (not TabKlar plausibility findings).
 */
export function compareBrowserVsReference(browserResult, referenceResult) {
  const browserOfficial = summarizeNormalizedFindings(browserResult.officialFindings);
  const refOfficial = referenceResult.summary;

  const browserScenarioMatched = browserResult.classification !== 'UNSUPPORTED_PROFILE';
  const refScenarioMatched = referenceResult.scenarioMatched !== false;
  const scenarioMatchedParity = browserScenarioMatched === refScenarioMatched;

  const browserScenarioName = browserResult.detectedFormat?.matchedScenarioName ?? null;
  const refScenarioName = referenceResult.scenarioName ?? null;
  const scenarioNameParity = browserScenarioName === refScenarioName;

  const browserPass = browserScenarioMatched && browserOfficial.valid;
  const refPass = refScenarioMatched && refOfficial.valid;
  const validityMatched = scenarioMatchedParity && browserPass === refPass;

  const browserSet = new Set(browserOfficial.ruleKeys);
  const refSet = new Set(refOfficial.ruleKeys);

  const missingInBrowser = [...refSet].filter((k) => !browserSet.has(k));
  const extraInBrowser = [...browserSet].filter((k) => !refSet.has(k));

  const exactRuleParity =
    scenarioMatchedParity &&
    scenarioNameParity &&
    missingInBrowser.length === 0 &&
    extraInBrowser.length === 0 &&
    browserOfficial.ruleKeys.length === refOfficial.ruleKeys.length;

  return {
    validityMatched,
    scenarioMatchedParity,
    scenarioNameParity,
    browserScenarioName,
    refScenarioName,
    exactRuleParity,
    browserPass,
    refPass,
    browserCounts: browserOfficial.counts,
    refCounts: refOfficial.counts,
    missingInBrowser,
    extraInBrowser,
  };
}

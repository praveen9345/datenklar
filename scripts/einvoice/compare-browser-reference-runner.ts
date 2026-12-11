import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { runEInvoiceValidationPipeline } from '../../src/features/einvoice/engine/validateEInvoicePipeline';
import { clearCachedValidatorBundle } from '../../src/features/einvoice/engine/bundleIntegrity';
import { compareBrowserVsReference } from './compare-reference-results.mjs';

const ROOT = process.cwd();
const FIXTURES_DIR = path.join(ROOT, 'test-fixtures', 'einvoice');
const MANIFEST_PATH = path.join(FIXTURES_DIR, 'manifest.json');

function fsAssetFetcher(relativeUrl: string): Promise<Uint8Array> {
  const cleanRel = relativeUrl.replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', cleanRel);
  if (!fs.existsSync(full)) {
    return Promise.reject(new Error(`Missing validator asset: ${full}`));
  }
  return Promise.resolve(new Uint8Array(fs.readFileSync(full)));
}

async function main() {
  clearCachedValidatorBundle();
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const approved = manifest.fixtures.filter((f: { differentialApproved?: boolean }) => f.differentialApproved);

  // Execute reference validator in an isolated process so browser SaxonJS2.rt.js globals cannot interfere
  const refBatchJson = execFileSync(
    process.execPath,
    [path.join(ROOT, 'scripts', 'einvoice', 'run-reference-validator.mjs'), '--batch'],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }
  );
  const refByPath = JSON.parse(refBatchJson) as Record<string, any>;

  let passed = 0;
  const mismatches: Array<{
    path: string;
    diff: ReturnType<typeof compareBrowserVsReference>;
  }> = [];

  for (const entry of approved) {
    const fullPath = path.join(FIXTURES_DIR, entry.path);
    const bytes = new Uint8Array(fs.readFileSync(fullPath));

    const refResult = refByPath[entry.path];
    const browserResult = await runEInvoiceValidationPipeline({
      requestId: `diff-${entry.path}`,
      bytes,
      originalFilename: path.basename(entry.path),
      mimeType: 'application/xml',
      selectedProfile: entry.targetProfile || 'AUTO',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: false,
      assetFetcher: fsAssetFetcher,
    });

    const diff = compareBrowserVsReference(browserResult, refResult);
    if (!diff.validityMatched || !diff.exactRuleParity) {
      mismatches.push({ path: entry.path, diff });
    } else {
      passed++;
    }
  }

  console.log(`[test:einvoice-diff] Compared ${approved.length} approved fixtures: ${passed} exact matches, ${mismatches.length} mismatches.`);
  if (mismatches.length > 0) {
    for (const m of mismatches) {
      console.error(`MISMATCH ${m.path}:`, JSON.stringify(m.diff));
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('[test:einvoice-diff] Fatal error:', err);
  process.exit(1);
});

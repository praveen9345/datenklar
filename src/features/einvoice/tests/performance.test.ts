// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { clearCachedValidatorBundle } from '../engine/bundleIntegrity';
import { runEInvoiceValidationPipeline } from '../engine/validateEInvoicePipeline';

const ROOT = process.cwd();
const FIXTURES_DIR = path.join(ROOT, 'test-fixtures', 'einvoice');

function fsAssetFetcher(relativeUrl: string): Promise<Uint8Array> {
  const cleanRel = relativeUrl.replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', cleanRel);
  if (!fs.existsSync(full)) {
    return Promise.reject(new Error(`Missing validator asset: ${full}`));
  }
  return Promise.resolve(new Uint8Array(fs.readFileSync(full)));
}

function readFixture(relPath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_DIR, relPath)));
}

describe('E-Invoice Validator Performance Benchmarks (Node Local Execution)', () => {
  it('validates a standard XRechnung UBL invoice cleanly within latency & memory bounds', async () => {
    clearCachedValidatorBundle();
    const bytes = readFixture('xrechnung/xr-valid-ubl-invoice.xml');

    // Cold bundle + warm validation pass
    const started = performance.now();
    const result = await runEInvoiceValidationPipeline({
      requestId: 'perf-single-1',
      bytes,
      originalFilename: 'xr-valid-ubl-invoice.xml',
      mimeType: 'application/xml',
      selectedProfile: 'AUTO',
      locale: 'de-DE',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });
    const elapsedMs = performance.now() - started;

    expect(result.classification).toBe('TECHNICALLY_VALID');
    expect(elapsedMs).toBeLessThan(15_000);
  }, 20_000);

  it('validates a 120-line XML invoice within 15s timeout and bounded heap growth', async () => {
    const bytes = readFixture('precision/07-over-100-lines.xml');
    const heapBefore = process.memoryUsage().heapUsed;
    const started = performance.now();

    const result = await runEInvoiceValidationPipeline({
      requestId: 'perf-120-lines',
      bytes,
      originalFilename: '07-over-100-lines.xml',
      mimeType: 'application/xml',
      selectedProfile: 'AUTO',
      locale: 'en-GB',
      runPlausibilityChecks: true,
      includeInvoiceDataPreview: true,
      assetFetcher: fsAssetFetcher,
    });

    const elapsedMs = performance.now() - started;
    const heapDeltaMb = (process.memoryUsage().heapUsed - heapBefore) / (1024 * 1024);

    expect(result.classification).toBe('TECHNICALLY_VALID');
    expect(result.extractedData?.lineCount).toBe(120);
    expect(elapsedMs).toBeLessThan(15_000);
    expect(heapDeltaMb).toBeLessThan(250);
  }, 20_000);
});

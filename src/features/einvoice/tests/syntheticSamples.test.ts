// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runEInvoiceValidationPipeline } from '../engine/validateEInvoicePipeline';
import {
  SAMPLE_PACK,
  buildSampleXRechnungFaultyBrCo15Xml,
  buildSampleXRechnungFaultyBrDe18Xml,
  buildSampleXRechnungValidXml,
} from '../samples/syntheticSamples';

const ROOT = process.cwd();

function fsAssetFetcher(relativeUrl: string): Promise<Uint8Array> {
  const cleanRel = relativeUrl.replace(/^\/+/, '');
  const full = path.join(ROOT, 'public', cleanRel);
  if (!fs.existsSync(full)) {
    return Promise.reject(new Error(`Missing validator asset: ${full}`));
  }
  return Promise.resolve(new Uint8Array(fs.readFileSync(full)));
}

async function validate(xml: string, filename: string) {
  return runEInvoiceValidationPipeline({
    requestId: `sample-${filename}`,
    bytes: new TextEncoder().encode(xml),
    originalFilename: filename,
    mimeType: 'application/xml',
    selectedProfile: 'XRECHNUNG',
    locale: 'de-DE',
    runPlausibilityChecks: true,
    includeInvoiceDataPreview: true,
    assetFetcher: fsAssetFetcher,
  });
}

describe('downloadable faulty sample pack (isolated defects, real KoSIT/CEN bundle)', () => {
  it('pack has unique filenames/button ids and named rules', () => {
    expect(SAMPLE_PACK).toHaveLength(4);
    expect(new Set(SAMPLE_PACK.map((s) => s.filename)).size).toBe(4);
    expect(new Set(SAMPLE_PACK.map((s) => s.loadButtonId)).size).toBe(4);
    expect(SAMPLE_PACK.map((s) => s.ruleId)).toEqual([null, 'BR-DE-15', 'BR-DE-18', 'BR-CO-15']);
    for (const sample of SAMPLE_PACK) {
      expect(sample.buildXml()).toContain('<ubl:Invoice');
      expect(sample.buildFile().name).toBe(sample.filename);
    }
  });

  it('valid sample stays TECHNICALLY_VALID with zero official errors', async () => {
    const res = await validate(buildSampleXRechnungValidXml(), 'sample-xrechnung-valid-ubl.xml');
    expect(res.classification).toBe('TECHNICALLY_VALID');
    expect(res.counts.officialErrors).toBe(0);
  }, 30000);

  it('BR-DE-18 sample triggers exactly BR-DE-18 (comma Skonto in BT-20)', async () => {
    const xml = buildSampleXRechnungFaultyBrDe18Xml();
    expect(xml).toContain('<cac:PaymentTerms>');
    expect(xml).toContain('#SKONTO#TAGE=14#PROZENT=2,00#');
    const res = await validate(xml, 'sample-xrechnung-faulty-br-de-18-skonto.xml');
    expect(res.classification).toBe('TECHNICALLY_INVALID');
    const errorRuleIds = res.officialFindings
      .filter((f) => f.severity === 'fatal' || f.severity === 'error')
      .map((f) => f.ruleId);
    expect(errorRuleIds).toEqual(['BR-DE-18']);
  }, 30000);

  it('BR-CO-15 sample triggers exactly BR-CO-15 (BT-112 off by one cent)', async () => {
    const xml = buildSampleXRechnungFaultyBrCo15Xml();
    expect(xml).toContain('<cbc:TaxInclusiveAmount currencyID="EUR">1190.01</cbc:TaxInclusiveAmount>');
    expect(xml).toContain('<cbc:PayableAmount currencyID="EUR">1190.01</cbc:PayableAmount>');
    const res = await validate(xml, 'sample-xrechnung-faulty-br-co-15-total.xml');
    expect(res.classification).toBe('TECHNICALLY_INVALID');
    const errorRuleIds = res.officialFindings
      .filter((f) => f.severity === 'fatal' || f.severity === 'error')
      .map((f) => f.ruleId);
    expect(errorRuleIds).toEqual(['BR-CO-15']);
    const brCo15 = res.arithmeticChecks.find((c) => c.checkId === 'BR-CO-15');
    expect(brCo15?.passed).toBe(false);
  }, 30000);
});

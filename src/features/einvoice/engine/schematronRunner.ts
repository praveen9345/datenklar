import * as xmldom from '@xmldom/xmldom';
import type { FindingSeverity, FindingSource, RuleFinding } from '../types';
import type { DetectionOutcome } from './formatDetector';
import type { LoadedValidatorBundle } from './bundleIntegrity';

const SVRL_NS = 'http://purl.oclc.org/dsdl/svrl';

const KOSIT_SCENARIO_CUSTOM_LEVELS: Record<
  DetectionOutcome['kositScenarioKey'],
  Record<string, FindingSeverity>
> = {
  XRECHNUNG_UBL_INVOICE: {
    'BR-CL-23': 'warning',
    'BR-CL-21': 'warning',
    'UBL-CR-646': 'error',
  },
  XRECHNUNG_UBL_INVOICE_EXTENSION: {
    'BR-CL-21': 'information',
    'BR-CL-23': 'warning',
    'BR-CL-24': 'information',
    'BR-CL-10': 'information',
    'BR-CL-11': 'information',
    'BR-CL-25': 'information',
    'BR-CL-26': 'information',
    'BR-CO-16': 'information',
    'UBL-CR-470': 'information',
    'UBL-CR-646': 'information',
  },
  XRECHNUNG_UBL_INVOICE_CVD: {
    'BR-CL-13': 'information',
    'BR-CL-23': 'warning',
    'BR-CL-21': 'warning',
    'UBL-CR-646': 'error',
  },
  XRECHNUNG_UBL_CREDIT_NOTE: {
    'BR-CL-23': 'warning',
    'BR-CL-21': 'warning',
  },
  XRECHNUNG_UBL_CREDIT_NOTE_CVD: {
    'BR-CL-13': 'information',
    'BR-CL-23': 'warning',
    'BR-CL-21': 'warning',
    'UBL-CR-646': 'error',
  },
  XRECHNUNG_CII: {
    'BR-CL-23': 'warning',
    'BR-CL-21': 'warning',
    'CII-SR-452': 'error',
    'CII-SR-453': 'error',
    'CII-SR-454': 'error',
    'CII-SR-465': 'error',
    'CII-SR-466': 'error',
    'CII-SR-475': 'information',
    'CII-SR-476': 'information',
  },
  XRECHNUNG_CII_EXTENSION: {
    'BR-CL-23': 'warning',
    'BR-CL-21': 'information',
    'BR-CL-11': 'information',
    'BR-CL-10': 'information',
    'BR-CL-24': 'information',
    'BR-CL-25': 'information',
    'BR-CL-26': 'information',
    'CII-SR-452': 'error',
    'CII-SR-453': 'error',
    'CII-SR-454': 'error',
    'CII-SR-465': 'error',
    'CII-SR-466': 'error',
    'CII-SR-475': 'information',
    'CII-SR-476': 'information',
  },
  XRECHNUNG_CII_CVD: {
    'BR-CL-13': 'information',
    'BR-CL-23': 'warning',
    'BR-CL-21': 'warning',
    'CII-SR-452': 'error',
    'CII-SR-453': 'error',
    'CII-SR-454': 'error',
    'CII-SR-465': 'error',
    'CII-SR-466': 'error',
    'CII-SR-475': 'information',
    'CII-SR-476': 'information',
  },
  EN16931_UBL_INVOICE: {},
  EN16931_UBL_CREDIT_NOTE: {},
  EN16931_CII: {},
  UNSUPPORTED_PROFILE: {},
};

interface SaxonJsRuntimeApi {
  transform: (
    options: {
      stylesheetInternal: unknown;
      sourceText: string;
      destination: 'serialized';
    },
    mode: 'sync'
  ) => { principalResult: string };
}

let cachedSaxonRuntime: SaxonJsRuntimeApi | null = null;

function ensureWorkerDomEnvironment(): void {
  const g = globalThis as Record<string, unknown>;
  g.Node = xmldom.Node;
  g.Document = xmldom.Document;
  g.DocumentFragment = xmldom.DocumentFragment;
  g.Element = xmldom.Element;
  g.Attr = xmldom.Attr;
  g.Text = xmldom.Text;
  g.Comment = xmldom.Comment;
  g.ProcessingInstruction = xmldom.ProcessingInstruction;
  g.DOMParser = xmldom.DOMParser;
  g.XMLSerializer = xmldom.XMLSerializer;

  if (!g.document) {
    g.document = new xmldom.DOMImplementation().createDocument(null, 'root', null);
  }
  if (!g.window) {
    g.window = g;
  }
  if (!g.self) {
    g.self = g;
  }
}

function resolveSaxonRuntime(): SaxonJsRuntimeApi {
  const api = (globalThis as Record<string, unknown>).SaxonJS as
    | SaxonJsRuntimeApi
    | undefined;
  if (!api || typeof api.transform !== 'function') {
    throw new Error('SaxonJS browser runtime failed to initialize');
  }
  cachedSaxonRuntime = api;
  return api;
}

/**
 * Load the SHA-256-verified SaxonJS runtime.
 *
 * SaxonJS2.rt.js is a sloppy-mode classic script (implicit globals such as
 * `Resources`), so it cannot be loaded as an ES module / Blob import, and
 * the validator worker is a module worker without importScripts. The only
 * CSP-compatible route is eval() of the hash-verified bytes, which requires
 * 'unsafe-eval' in script-src (see public/_headers). Without it, live
 * schematron silently produced no output: valid files showed "not ready"
 * and faulty files showed 0 official errors, while local tests (no CSP)
 * passed. Guarded by the production-CSP e2e test.
 */
export async function ensureSaxonRuntime(
  saxonRuntimeCode: string
): Promise<SaxonJsRuntimeApi> {
  if (cachedSaxonRuntime) {
    return cachedSaxonRuntime;
  }
  ensureWorkerDomEnvironment();
  const g = globalThis as Record<string, unknown>;
  if (!g.SaxonJS) {
    (0, eval)(saxonRuntimeCode);
  }
  return resolveSaxonRuntime();
}

export function getSaxonRuntime(saxonRuntimeCode: string): SaxonJsRuntimeApi {
  if (cachedSaxonRuntime) {
    return cachedSaxonRuntime;
  }
  ensureWorkerDomEnvironment();
  const g = globalThis as Record<string, unknown>;
  if (!g.SaxonJS) {
    // Sync path for tests / pre-loaded runtime; browser pipeline must call
    // ensureSaxonRuntime() first because production CSP blocks eval().
    (0, eval)(saxonRuntimeCode);
  }
  return resolveSaxonRuntime();
}

function normalizeSvrlFlag(flagRaw: string | null): FindingSeverity {
  const lower = (flagRaw ?? '').trim().toLowerCase();
  if (lower === 'fatal') return 'fatal';
  if (lower === 'error') return 'error';
  if (lower === 'warning' || lower === 'warn') return 'warning';
  if (lower === 'information' || lower === 'info') return 'information';
  return 'fatal';
}

function extractBusinessTermsFromText(text: string, ruleId: string): string[] {
  const matches = new Set<string>();
  for (const m of text.matchAll(/\b(B[TG]-\d+)\b/g)) {
    matches.add(m[1]);
  }
  for (const m of ruleId.matchAll(/\b(B[TG]-\d+)\b/g)) {
    matches.add(m[1]);
  }
  return [...matches].sort();
}

function parseSvrlFindings(
  svrlXml: string,
  source: FindingSource,
  customLevels: Record<string, FindingSeverity>
): RuleFinding[] {
  const parser = new xmldom.DOMParser();
  const doc = parser.parseFromString(svrlXml, 'text/xml');
  const root = doc.documentElement;
  if (!root) {
    throw new Error(`SVRL output missing root element for ${source}`);
  }

  const findings: RuleFinding[] = [];
  const children = root.childNodes;
  for (let i = 0; i < children.length; i++) {
    const node = children.item(i);
    if (!node || node.nodeType !== 1) continue;
    const el = node as unknown as xmldom.Element;
    const isAssert =
      (el.localName === 'failed-assert' || el.localName === 'successful-report') &&
      (!el.namespaceURI || el.namespaceURI === SVRL_NS);
    if (!isAssert) continue;

    const ruleId = (el.getAttribute('id') || 'UNSPECIFIC').trim();
    const rawFlag = normalizeSvrlFlag(el.getAttribute('flag') || el.getAttribute('role'));
    const effectiveSeverity = customLevels[ruleId] ?? rawFlag;
    const location = el.getAttribute('location')?.trim() || undefined;
    const testExpression = el.getAttribute('test')?.trim() || undefined;

    let textContent = '';
    const textEls = el.getElementsByTagNameNS(SVRL_NS, 'text');
    if (textEls.length > 0) {
      textContent = (textEls[0].textContent || '').replace(/\s+/g, ' ').trim();
    } else {
      const fallbackText = el.getElementsByTagName('svrl:text');
      if (fallbackText.length > 0) {
        textContent = (fallbackText[0].textContent || '').replace(/\s+/g, ' ').trim();
      } else {
        textContent = (el.textContent || '').replace(/\s+/g, ' ').trim();
      }
    }

    findings.push({
      ruleId,
      source,
      severity: effectiveSeverity,
      rawSchematronSeverity: rawFlag !== effectiveSeverity ? rawFlag : undefined,
      message: textContent,
      location,
      testExpression,
      businessTerms: extractBusinessTermsFromText(textContent, ruleId),
      official: true,
    });
  }

  return findings;
}

export function runEn16931Schematron(
  xmlString: string,
  detection: DetectionOutcome,
  bundle: LoadedValidatorBundle
): RuleFinding[] {
  const saxon = getSaxonRuntime(bundle.saxonRuntimeCode);
  const sef =
    detection.detectedFormat.syntax === 'UBL'
      ? bundle.sefAssets.en16931Ubl
      : bundle.sefAssets.en16931Cii;
  const customLevels = KOSIT_SCENARIO_CUSTOM_LEVELS[detection.kositScenarioKey] || {};
  const result = saxon.transform(
    {
      stylesheetInternal: sef,
      sourceText: xmlString,
      destination: 'serialized',
    },
    'sync'
  );
  return parseSvrlFindings(result.principalResult, 'EN16931', customLevels);
}

function passesXrCheckIbanBigInt(rawIban: string): boolean {
  const normalized = rawIban.replace(/\s+/g, '').trim();
  if (!/^[A-Z]{2}[0-9]{2}[a-zA-Z0-9]{0,30}$/.test(normalized) || normalized.length < 5) {
    return false;
  }
  const rearranged =
    normalized.slice(4) + normalized.slice(0, 2).toUpperCase() + normalized.slice(2, 4);
  let digits = '';
  for (let i = 0; i < rearranged.length; i++) {
    const cp = rearranged.charCodeAt(i);
    digits += cp > 64 ? String(cp - 55) : String(cp - 48);
  }
  try {
    return BigInt(digits) % 97n === 1n;
  } catch {
    return false;
  }
}

function allPaymentIbansValidForCode(
  xmlString: string,
  syntax: 'UBL' | 'CII',
  targetCode: '58' | '59'
): boolean {
  const doc = new xmldom.DOMParser().parseFromString(xmlString, 'text/xml');
  const root = doc.documentElement;
  if (!root) return false;

  if (syntax === 'UBL') {
    const pmNodes = root.getElementsByTagNameNS(
      'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2',
      'PaymentMeans'
    );
    const cbcNs = 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2';
    const cacNs = 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2';
    let checked = 0;
    for (let i = 0; i < pmNodes.length; i++) {
      const pm = pmNodes.item(i);
      if (!pm) continue;
      const codeEl = pm.getElementsByTagNameNS(cbcNs, 'PaymentMeansCode').item(0);
      const code = (codeEl?.textContent || '').trim();
      if (code !== targetCode) continue;
      checked++;
      const accParent =
        targetCode === '58'
          ? pm.getElementsByTagNameNS(cacNs, 'PayeeFinancialAccount').item(0)
          : pm
              .getElementsByTagNameNS(cacNs, 'PaymentMandate')
              .item(0)
              ?.getElementsByTagNameNS(cacNs, 'PayerFinancialAccount')
              .item(0);
      const idEl = accParent?.getElementsByTagNameNS(cbcNs, 'ID').item(0);
      if (!idEl || !passesXrCheckIbanBigInt(idEl.textContent || '')) {
        return false;
      }
    }
    return checked > 0;
  } else {
    const ramNs =
      'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100';
    const pmNodes = root.getElementsByTagNameNS(ramNs, 'SpecifiedTradeSettlementPaymentMeans');
    let checked = 0;
    for (let i = 0; i < pmNodes.length; i++) {
      const pm = pmNodes.item(i);
      if (!pm) continue;
      const codeEl = pm.getElementsByTagNameNS(ramNs, 'TypeCode').item(0);
      const code = (codeEl?.textContent || '').trim();
      if (code !== targetCode) continue;
      checked++;
      const accParent = pm
        .getElementsByTagNameNS(
          ramNs,
          targetCode === '58'
            ? 'PayeePartyCreditorFinancialAccount'
            : 'PayerPartyDebtorFinancialAccount'
        )
        .item(0);
      const idEl = accParent?.getElementsByTagNameNS(ramNs, 'IBANID').item(0);
      if (!idEl || !passesXrCheckIbanBigInt(idEl.textContent || '')) {
        return false;
      }
    }
    return checked > 0;
  }
}

export function runXRechnungSchematron(
  xmlString: string,
  detection: DetectionOutcome,
  bundle: LoadedValidatorBundle
): RuleFinding[] {
  const saxon = getSaxonRuntime(bundle.saxonRuntimeCode);
  const sef =
    detection.detectedFormat.syntax === 'UBL'
      ? bundle.sefAssets.xrechnungUbl
      : bundle.sefAssets.xrechnungCii;
  const customLevels = KOSIT_SCENARIO_CUSTOM_LEVELS[detection.kositScenarioKey] || {};
  const result = saxon.transform(
    {
      stylesheetInternal: sef,
      sourceText: xmlString,
      destination: 'serialized',
    },
    'sync'
  );
  const rawFindings = parseSvrlFindings(result.principalResult, 'XRECHNUNG', customLevels);

  // SaxonJS 2.7 implements xs:integer as IEEE-754 float (~15 digits), causing XRechnung's
  // 24+ digit xr:checkIBAN(... mod 97 = 1) XPath to false-negative on valid IBANs.
  // Verify BR-DE-19 (code 58) & BR-DE-20 (code 59) with arbitrary-precision BigInt mod 97.
  return rawFindings.filter((f) => {
    if (f.ruleId === 'BR-DE-19') {
      return !allPaymentIbansValidForCode(xmlString, detection.detectedFormat.syntax, '58');
    }
    if (f.ruleId === 'BR-DE-20') {
      return !allPaymentIbansValidForCode(xmlString, detection.detectedFormat.syntax, '59');
    }
    return true;
  });
}

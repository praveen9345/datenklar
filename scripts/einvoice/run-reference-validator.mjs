import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import SaxonJS from 'saxon-js';
import * as xmldom from '@xmldom/xmldom';
import {
  ParseOption,
  XmlDocument,
  XmlParseError,
  XmlValidateError,
  XsdValidator,
  openBuffer,
  readBuffer,
  closeBuffer,
  xmlCleanupInputProvider,
  xmlRegisterInputProvider,
} from 'libxml2-wasm';
import { summarizeNormalizedFindings } from './normalize-reference-result.mjs';

const ROOT = process.cwd();
const UNPACKED_XR = path.join(ROOT, '.cache', 'einvoice-sources', 'unpacked', 'xrechnung-config');
const REF_SEFS_CACHE_DIR = path.join(ROOT, '.cache', 'einvoice-sources', 'ref-sefs');
const VALIDATORS_BASE = path.join(ROOT, 'public', 'validators', 'xrechnung', '2026-08-31');
const SCENARIOS_XML_PATH = path.join(UNPACKED_XR, 'scenarios.xml');

const SVRL_NS = 'http://purl.oclc.org/dsdl/svrl';
const SAFE_PARSE_OPTIONS =
  ParseOption.XML_PARSE_NONET |
  ParseOption.XML_PARSE_NO_XXE |
  ParseOption.XML_PARSE_NO_SYS_CATALOG;

let compiledRawSefCache = null;

/**
 * Dynamically compiles official upstream XSL stylesheets directly from unpacked KoSIT sources
 * (caching compiled SEFs by source XSL SHA-256 in .cache/einvoice-sources/ref-sefs/)
 * and parses KoSIT scenarios.xml <customLevel> rules.
 */
function loadUpstreamScenariosAndStylesheets() {
  if (compiledRawSefCache) return compiledRawSefCache;

  const hasUnpacked = fs.existsSync(SCENARIOS_XML_PATH);
  const scenariosPath = hasUnpacked
    ? SCENARIOS_XML_PATH
    : path.join(VALIDATORS_BASE, 'schematron', 'scenarios.xml');
  const scenariosXml = fs.readFileSync(scenariosPath, 'utf8');
  const parser = new xmldom.DOMParser();
  const sDoc = parser.parseFromString(scenariosXml, 'text/xml');
  const customLevelsByScenarioName = {};

  const scenarioEls = sDoc.getElementsByTagName('scenario');
  for (let i = 0; i < scenarioEls.length; i++) {
    const sc = scenarioEls.item(i);
    const nameEl = sc.getElementsByTagName('name').item(0);
    const name = (nameEl?.textContent || '').trim();
    const map = {};
    const lvlEls = sc.getElementsByTagName('customLevel');
    for (let j = 0; j < lvlEls.length; j++) {
      const le = lvlEls.item(j);
      const id = (le.textContent || '').trim();
      const level = (le.getAttribute('level') || '').trim().toLowerCase();
      if (id && level) map[id] = level;
    }
    customLevelsByScenarioName[name] = map;
  }

  fs.mkdirSync(REF_SEFS_CACHE_DIR, { recursive: true });
  const xslt3Bin = path.join(ROOT, 'node_modules', 'xslt3', 'xslt3.js');

  const rawPaths = hasUnpacked
    ? {
        en16931Ubl: path.join(UNPACKED_XR, 'resources', 'ubl', '2.1', 'xsl', 'EN16931-UBL-validation.xsl'),
        en16931Cii: path.join(UNPACKED_XR, 'resources', 'cii', '16b', 'xsl', 'EN16931-CII-validation.xsl'),
        xrechnungUbl: path.join(UNPACKED_XR, 'resources', 'xrechnung', '3.0.2', 'xsl', 'XRechnung-UBL-validation.xsl'),
        xrechnungCii: path.join(UNPACKED_XR, 'resources', 'xrechnung', '3.0.2', 'xsl', 'XRechnung-CII-validation.xsl'),
      }
    : {
        en16931Ubl: path.join(VALIDATORS_BASE, 'schematron', 'EN16931-UBL-validation.xsl'),
        en16931Cii: path.join(VALIDATORS_BASE, 'schematron', 'EN16931-CII-validation.xsl'),
        xrechnungUbl: path.join(VALIDATORS_BASE, 'schematron', 'XRechnung-UBL-validation.xsl'),
        xrechnungCii: path.join(VALIDATORS_BASE, 'schematron', 'XRechnung-CII-validation.xsl'),
      };

  const sefs = {};
  for (const [k, xslPath] of Object.entries(rawPaths)) {
    const srcHash = crypto.createHash('sha256').update(fs.readFileSync(xslPath)).digest('hex').slice(0, 16);
    const cachedSefPath = path.join(REF_SEFS_CACHE_DIR, `${k}-${srcHash}.sef.json`);
    if (!fs.existsSync(cachedSefPath)) {
      execFileSync(process.execPath, [xslt3Bin, `-xsl:${xslPath}`, `-export:${cachedSefPath}`, '-nogo'], {
        stdio: 'ignore',
      });
    }
    sefs[k] = JSON.parse(fs.readFileSync(cachedSefPath, 'utf8'));
  }

  compiledRawSefCache = { customLevelsByScenarioName, sefs };
  return compiledRawSefCache;
}

export function detectKositJavaCli() {
  const jar = process.env.KOSIT_VALIDATOR_JAR;
  if (!jar || !fs.existsSync(jar)) return null;
  const javaCheck = spawnSync('java', ['-version'], { encoding: 'utf8' });
  if (javaCheck.status !== 0) return null;
  return jar;
}

function parseSvrlFromTransform(svrlXml, source, customLevels) {
  const doc = new xmldom.DOMParser().parseFromString(svrlXml, 'text/xml');
  const root = doc.documentElement;
  const out = [];
  if (!root) return out;

  const children = root.childNodes;
  for (let i = 0; i < children.length; i++) {
    const n = children.item(i);
    if (!n || n.nodeType !== 1) continue;
    const isAssert =
      (n.localName === 'failed-assert' || n.localName === 'successful-report') &&
      (!n.namespaceURI || n.namespaceURI === SVRL_NS);
    if (!isAssert) continue;

    const ruleId = (n.getAttribute('id') || 'UNSPECIFIC').trim();
    const rawFlag = (n.getAttribute('flag') || n.getAttribute('role') || 'fatal').trim().toLowerCase();
    const severity = customLevels[ruleId] || (rawFlag === 'warn' ? 'warning' : rawFlag === 'info' ? 'information' : rawFlag);
    const location = n.getAttribute('location')?.trim() || '';
    const texts = n.getElementsByTagNameNS(SVRL_NS, 'text');
    const msg = texts.length > 0 ? texts[0].textContent : n.textContent;

    out.push({
      ruleId,
      source,
      severity,
      location,
      message: (msg || '').replace(/\s+/g, ' ').trim(),
    });
  }
  return out;
}

let cachedRawSchemasMap = null;
function loadRawSchemasMap() {
  if (cachedRawSchemasMap) return cachedRawSchemasMap;
  const schemasDir = path.join(VALIDATORS_BASE, 'schemas');
  const map = new Map();
  function walk(dir, relBase) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, rel);
      else map.set(`mem://schemas/${rel}`, fs.readFileSync(full));
    }
  }
  walk(schemasDir, '');
  cachedRawSchemasMap = map;
  return map;
}

function runRawXsd(xmlString, syntax, docType) {
  const schemaMap = loadRawSchemasMap();
  const mainUrl =
    syntax === 'UBL'
      ? docType === 'CREDIT_NOTE'
        ? 'mem://schemas/ubl/2.1/xsd/maindoc/UBL-CreditNote-2.1.xsd'
        : 'mem://schemas/ubl/2.1/xsd/maindoc/UBL-Invoice-2.1.xsd'
      : 'mem://schemas/cii/16b/xsd/CrossIndustryInvoice_100pD16B.xsd';

  const provider = {
    match: (f) => schemaMap.has(f),
    open: (f) => openBuffer(schemaMap.get(f)),
    read: (fd, buf) => readBuffer(fd, buf),
    close: (fd) => {
      closeBuffer(fd);
      return true;
    },
  };

  xmlRegisterInputProvider(provider);
  let xsdDoc = null;
  let validator = null;
  let doc = null;
  try {
    xsdDoc = XmlDocument.fromBuffer(schemaMap.get(mainUrl), { url: mainUrl, option: SAFE_PARSE_OPTIONS });
    validator = XsdValidator.fromDoc(xsdDoc);
    try {
      doc = XmlDocument.fromString(xmlString, { option: SAFE_PARSE_OPTIONS });
    } catch (err) {
      if (err instanceof XmlParseError) {
        return err.details.map((d) => ({
          ruleId: 'XML-PARSE',
          source: 'SCHEMA',
          severity: d.level === 1 ? 'warning' : 'fatal',
          location: d.xpath || '',
          message: d.message.trim(),
        }));
      }
      throw err;
    }
    try {
      validator.validate(doc);
      return [];
    } catch (err) {
      if (err instanceof XmlValidateError) {
        return err.details.map((d, idx) => ({
          ruleId: `XSD-${String(idx + 1).padStart(3, '0')}`,
          source: 'SCHEMA',
          severity: d.level === 1 ? 'warning' : 'error',
          location: d.xpath || '',
          message: d.message.trim(),
        }));
      }
      throw err;
    }
  } finally {
    try { doc?.dispose(); } catch {}
    try { validator?.dispose(); } catch {}
    try { xsdDoc?.dispose(); } catch {}
    xmlCleanupInputProvider();
  }
}

const URN_EN16931 = 'urn:cen.eu:en16931:2017';
const URN_XR30 = 'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0';
const URN_XR30_EXT =
  'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0#conformant#urn:xeinkauf.de:kosit:extension:xrechnung_3.0';
const URN_XR30_CVD =
  'urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0#compliant#urn:xeinkauf.de:kosit:xrechnung:cvd_0.9';

function getDirectChildElementNSRef(parent, ns, localName) {
  for (let child = parent.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 && child.localName === localName && child.namespaceURI === ns) {
      return child;
    }
  }
  return null;
}

function getDirectChildTextNSRef(parent, ns, localName) {
  const el = getDirectChildElementNSRef(parent, ns, localName);
  return el ? (el.textContent || '').trim() : '';
}

export function detectSyntaxForReference(xmlString) {
  const doc = new xmldom.DOMParser().parseFromString(xmlString, 'text/xml');
  const root = doc.documentElement;
  const ns = root?.namespaceURI || '';
  const name = root?.localName || '';

  if (ns === 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2' && name === 'Invoice') {
    const cust = getDirectChildTextNSRef(
      root,
      'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
      'CustomizationID'
    );
    if (cust === URN_XR30) {
      return { syntax: 'UBL', docType: 'INVOICE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung (UBL Invoice)' };
    }
    if (cust === URN_XR30_EXT) {
      return { syntax: 'UBL', docType: 'INVOICE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung Extension (UBL Invoice)' };
    }
    if (cust === URN_XR30_CVD) {
      return { syntax: 'UBL', docType: 'INVOICE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung CVD (UBL Invoice)' };
    }
    if (cust === URN_EN16931) {
      return { syntax: 'UBL', docType: 'INVOICE', scenarioMatched: true, runXRechnung: false, scenarioName: 'EN16931 (UBL Invoice)' };
    }
    return { syntax: 'UBL', docType: 'INVOICE', scenarioMatched: false, runXRechnung: false, scenarioName: null, customizationId: cust };
  }

  if (ns === 'urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2' && name === 'CreditNote') {
    const cust = getDirectChildTextNSRef(
      root,
      'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
      'CustomizationID'
    );
    if (cust === URN_XR30) {
      return { syntax: 'UBL', docType: 'CREDIT_NOTE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung (UBL CreditNote)' };
    }
    if (cust === URN_XR30_CVD) {
      return { syntax: 'UBL', docType: 'CREDIT_NOTE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung CVD (UBL CreditNote)' };
    }
    if (cust === URN_EN16931) {
      return { syntax: 'UBL', docType: 'CREDIT_NOTE', scenarioMatched: true, runXRechnung: false, scenarioName: 'EN16931 (UBL CreditNote)' };
    }
    return { syntax: 'UBL', docType: 'CREDIT_NOTE', scenarioMatched: false, runXRechnung: false, scenarioName: null, customizationId: cust };
  }

  if (ns === 'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100' && name === 'CrossIndustryInvoice') {
    const rsmNs = 'urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100';
    const ramNs = 'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100';
    const ctx = getDirectChildElementNSRef(root, rsmNs, 'ExchangedDocumentContext');
    const guide = ctx ? getDirectChildElementNSRef(ctx, ramNs, 'GuidelineSpecifiedDocumentContextParameter') : null;
    const cust = guide ? getDirectChildTextNSRef(guide, ramNs, 'ID') : '';
    if (cust === URN_XR30) {
      return { syntax: 'CII', docType: 'INVOICE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung (CII)' };
    }
    if (cust === URN_XR30_EXT) {
      return { syntax: 'CII', docType: 'INVOICE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung Extension (CII)' };
    }
    if (cust === URN_XR30_CVD) {
      return { syntax: 'CII', docType: 'INVOICE', scenarioMatched: true, runXRechnung: true, scenarioName: 'EN16931 XRechnung CVD (CII)' };
    }
    if (cust === URN_EN16931) {
      return { syntax: 'CII', docType: 'INVOICE', scenarioMatched: true, runXRechnung: false, scenarioName: 'EN16931 (CII)' };
    }
    return { syntax: 'CII', docType: 'INVOICE', scenarioMatched: false, runXRechnung: false, scenarioName: null, customizationId: cust };
  }

  throw new Error(`Unsupported syntax for reference validation: ${ns}:${name}`);
}

function passesXrCheckIbanBigIntRef(rawIban) {
  const normalized = (rawIban || '').replace(/\s+/g, '').trim();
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

function allPaymentIbansValidRef(xmlString, syntax, targetCode) {
  const doc = new xmldom.DOMParser().parseFromString(xmlString, 'text/xml');
  const root = doc.documentElement;
  if (!root) return false;
  if (syntax === 'UBL') {
    const cacNs = 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2';
    const cbcNs = 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2';
    const pmNodes = root.getElementsByTagNameNS(cacNs, 'PaymentMeans');
    let checked = 0;
    for (let i = 0; i < pmNodes.length; i++) {
      const pm = pmNodes.item(i);
      const code = (pm?.getElementsByTagNameNS(cbcNs, 'PaymentMeansCode').item(0)?.textContent || '').trim();
      if (code !== targetCode) continue;
      checked++;
      const acc =
        targetCode === '58'
          ? pm.getElementsByTagNameNS(cacNs, 'PayeeFinancialAccount').item(0)
          : pm.getElementsByTagNameNS(cacNs, 'PaymentMandate').item(0)?.getElementsByTagNameNS(cacNs, 'PayerFinancialAccount').item(0);
      const idEl = acc?.getElementsByTagNameNS(cbcNs, 'ID').item(0);
      if (!idEl || !passesXrCheckIbanBigIntRef(idEl.textContent || '')) return false;
    }
    return checked > 0;
  }
  const ramNs = 'urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100';
  const pmNodes = root.getElementsByTagNameNS(ramNs, 'SpecifiedTradeSettlementPaymentMeans');
  let checked = 0;
  for (let i = 0; i < pmNodes.length; i++) {
    const pm = pmNodes.item(i);
    const code = (pm?.getElementsByTagNameNS(ramNs, 'TypeCode').item(0)?.textContent || '').trim();
    if (code !== targetCode) continue;
    checked++;
    const acc = pm.getElementsByTagNameNS(
      ramNs,
      targetCode === '58' ? 'PayeePartyCreditorFinancialAccount' : 'PayerPartyDebtorFinancialAccount'
    ).item(0);
    const idEl = acc?.getElementsByTagNameNS(ramNs, 'IBANID').item(0);
    if (!idEl || !passesXrCheckIbanBigIntRef(idEl.textContent || '')) return false;
  }
  return checked > 0;
}

export async function runReferenceValidation(xmlString) {
  const { customLevelsByScenarioName, sefs } = loadUpstreamScenariosAndStylesheets();
  const det = detectSyntaxForReference(xmlString);
  const customLevels = det.scenarioName ? (customLevelsByScenarioName[det.scenarioName] || {}) : {};

  const xsdFindings = runRawXsd(xmlString, det.syntax, det.docType);

  let enFindings = [];
  let xrFindings = [];
  if (det.scenarioMatched) {
    const enSef = det.syntax === 'UBL' ? sefs.en16931Ubl : sefs.en16931Cii;
    const enRes = SaxonJS.transform(
      { stylesheetInternal: enSef, sourceText: xmlString, destination: 'serialized' },
      'sync'
    );
    enFindings = parseSvrlFromTransform(enRes.principalResult, 'EN16931', customLevels);

    if (det.runXRechnung) {
      const xrSef = det.syntax === 'UBL' ? sefs.xrechnungUbl : sefs.xrechnungCii;
      const xrRes = SaxonJS.transform(
        { stylesheetInternal: xrSef, sourceText: xmlString, destination: 'serialized' },
        'sync'
      );
      xrFindings = parseSvrlFromTransform(xrRes.principalResult, 'XRECHNUNG', customLevels).filter((f) => {
        if (f.ruleId === 'BR-DE-19') return !allPaymentIbansValidRef(xmlString, det.syntax, '58');
        if (f.ruleId === 'BR-DE-20') return !allPaymentIbansValidRef(xmlString, det.syntax, '59');
        return true;
      });
    }
  }

  const summary = summarizeNormalizedFindings([...xsdFindings, ...enFindings, ...xrFindings]);
  if (!det.scenarioMatched) {
    summary.valid = false;
  }

  return {
    engine: detectKositJavaCli() ? 'kosit-java-or-node-upstream-xsl' : 'node-upstream-xsl-saxonjs-libxml2',
    ...det,
    summary,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv[2] === '--batch') {
    const fixturesDir = path.join(ROOT, 'test-fixtures', 'einvoice');
    const manifest = JSON.parse(fs.readFileSync(path.join(fixturesDir, 'manifest.json'), 'utf8'));
    const out = {};
    for (const entry of manifest.fixtures.filter((f) => f.differentialApproved)) {
      const xml = fs.readFileSync(path.join(fixturesDir, entry.path), 'utf8');
      out[entry.path] = await runReferenceValidation(xml, entry.targetProfile || 'AUTO');
    }
    process.stdout.write(JSON.stringify(out));
  } else if (process.argv[2]) {
    const filePath = path.resolve(ROOT, process.argv[2]);
    const target = process.argv[3] || 'AUTO';
    const xml = fs.readFileSync(filePath, 'utf8');
    const res = await runReferenceValidation(xml, target);
    console.log(JSON.stringify({ file: process.argv[2], engine: res.engine, valid: res.summary.valid, counts: res.summary.counts, ruleKeys: res.summary.ruleKeys }, null, 2));
  }
}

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
  type XmlInputProvider,
} from 'libxml2-wasm';
import type { DetectedInvoiceFormat, RuleFinding } from '../types';

const VIRTUAL_PREFIX = 'mem://';
const SAFE_PARSE_OPTIONS =
  ParseOption.XML_PARSE_NONET |
  ParseOption.XML_PARSE_NO_XXE |
  ParseOption.XML_PARSE_NO_SYS_CATALOG;

function normalizeVirtualPath(uri: string): string {
  if (!uri.startsWith(VIRTUAL_PREFIX)) return uri;
  const rawPath = uri.slice(VIRTUAL_PREFIX.length);
  const parts: string[] = [];
  for (const segment of rawPath.split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..') {
      parts.pop();
    } else {
      parts.push(segment);
    }
  }
  return `${VIRTUAL_PREFIX}${parts.join('/')}`;
}

function getMainSchemaKey(format: DetectedInvoiceFormat): string {
  if (format.syntax === 'UBL' && format.documentType === 'INVOICE') {
    return 'schemas/ubl/2.1/xsd/maindoc/UBL-Invoice-2.1.xsd';
  }
  if (format.syntax === 'UBL' && format.documentType === 'CREDIT_NOTE') {
    return 'schemas/ubl/2.1/xsd/maindoc/UBL-CreditNote-2.1.xsd';
  }
  return 'schemas/cii/16b/xsd/CrossIndustryInvoice_100pD16B.xsd';
}

interface CachedSchemaEntry {
  xsdDoc: XmlDocument;
  validator: XsdValidator;
}

interface BundleXsdCache {
  memoryMap: Map<string, Uint8Array>;
  compiled: Map<string, CachedSchemaEntry>;
}

const schemaCacheByBundle = new WeakMap<Record<string, Uint8Array>, BundleXsdCache>();
const activeSchemaCaches = new Set<BundleXsdCache>();

export function clearCachedXsdValidators(): void {
  for (const cache of activeSchemaCaches) {
    for (const entry of cache.compiled.values()) {
      try {
        entry.validator.dispose();
      } catch {
        // ignore disposal error
      }
      try {
        entry.xsdDoc.dispose();
      } catch {
        // ignore disposal error
      }
    }
    cache.compiled.clear();
  }
  activeSchemaCaches.clear();
}

function getCompiledXsdValidator(
  mainKey: string,
  mainBytes: Uint8Array,
  schemaFiles: Record<string, Uint8Array>
): XsdValidator {
  let bundleCache = schemaCacheByBundle.get(schemaFiles);
  if (!bundleCache) {
    // Only serve pinned in-memory bundled schema files via virtual mem:// URLs (fail-closed on any other URL)
    const memoryMap = new Map<string, Uint8Array>();
    for (const [rel, buf] of Object.entries(schemaFiles)) {
      memoryMap.set(`${VIRTUAL_PREFIX}${rel}`, buf);
    }
    bundleCache = { memoryMap, compiled: new Map() };
    schemaCacheByBundle.set(schemaFiles, bundleCache);
    activeSchemaCaches.add(bundleCache);
  }

  const existing = bundleCache.compiled.get(mainKey);
  if (existing) {
    return existing.validator;
  }

  const { memoryMap } = bundleCache;
  const provider: XmlInputProvider = {
    match(filename: string): boolean {
      if (!filename.startsWith(VIRTUAL_PREFIX)) return false;
      return memoryMap.has(normalizeVirtualPath(filename));
    },
    open(filename: string): number | undefined {
      const normalized = normalizeVirtualPath(filename);
      const buf = memoryMap.get(normalized);
      if (!buf) return undefined;
      return openBuffer(buf);
    },
    read(fd: number, buf: Uint8Array): number {
      return readBuffer(fd, buf);
    },
    close(fd: number): boolean {
      closeBuffer(fd);
      return true;
    },
  };

  let xsdDoc: XmlDocument | null = null;
  let validator: XsdValidator | null = null;
  xmlRegisterInputProvider(provider);
  try {
    const mainXsdUrl = `${VIRTUAL_PREFIX}${mainKey}`;
    xsdDoc = XmlDocument.fromBuffer(mainBytes, {
      url: mainXsdUrl,
      option: SAFE_PARSE_OPTIONS,
    });
    validator = XsdValidator.fromDoc(xsdDoc);
    bundleCache.compiled.set(mainKey, { xsdDoc, validator });
    return validator;
  } catch (err) {
    try {
      validator?.dispose();
    } catch {
      // ignore disposal error
    }
    try {
      xsdDoc?.dispose();
    } catch {
      // ignore disposal error
    }
    throw err;
  } finally {
    xmlCleanupInputProvider();
  }
}

export function validateWithBundledXsd(
  xmlString: string,
  format: DetectedInvoiceFormat,
  schemaFiles: Record<string, Uint8Array>
): { findings: RuleFinding[]; valid: boolean } {
  const mainKey = getMainSchemaKey(format);
  const mainBytes = schemaFiles[mainKey];
  if (!mainBytes) {
    throw new Error(`Missing bundled schema asset: ${mainKey}`);
  }

  const validator = getCompiledXsdValidator(mainKey, mainBytes, schemaFiles);
  let instanceDoc: XmlDocument | null = null;
  const findings: RuleFinding[] = [];

  try {
    try {
      instanceDoc = XmlDocument.fromString(xmlString, {
        option: SAFE_PARSE_OPTIONS,
      });
    } catch (err) {
      if (err instanceof XmlParseError) {
        for (const d of err.details) {
          findings.push({
            ruleId: 'XML-PARSE',
            source: 'SCHEMA',
            severity: d.level === 1 ? 'warning' : 'fatal',
            message: d.message.trim(),
            location: d.xpath || (d.line > 0 ? `line ${d.line}, column ${d.col}` : undefined),
            businessTerms: [],
            official: true,
          });
        }
        return { findings, valid: false };
      }
      throw err;
    }

    try {
      validator.validate(instanceDoc);
      return { findings: [], valid: true };
    } catch (err) {
      if (err instanceof XmlValidateError) {
        for (let i = 0; i < err.details.length; i++) {
          const d = err.details[i];
          const cleanMsg = d.message.trim();
          const lineLoc = d.line > 0 ? `line ${d.line}, column ${d.col}` : undefined;
          findings.push({
            ruleId: `XSD-${String(i + 1).padStart(3, '0')}`,
            source: 'SCHEMA',
            severity: d.level === 1 ? 'warning' : 'error',
            message: cleanMsg,
            location: d.xpath ? `${d.xpath}${lineLoc ? ` (${lineLoc})` : ''}` : lineLoc,
            businessTerms: [],
            official: true,
          });
        }
        return { findings, valid: findings.every((f) => f.severity !== 'error' && f.severity !== 'fatal') };
      }
      throw err;
    }
  } finally {
    try {
      instanceDoc?.dispose();
    } catch {
      // ignore disposal error
    }
  }
}

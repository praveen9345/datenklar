import type { EInvoiceLocale, SafeValidationError } from '../types';
import { createSafeError, SafeValidationException } from './safeErrors';

export const SAFETY_LIMITS = {
  MAX_FILE_BYTES: 5 * 1024 * 1024, // 5 MB
  MAX_DEPTH: 100,
  MAX_ELEMENTS: 200_000,
  MAX_INVOICE_LINES: 10_000,
  MAX_TEXT_PER_FIELD: 20_000,
  MAX_TOTAL_DECODED_TEXT_BYTES: 10 * 1024 * 1024, // 10 MB
  TIMEOUT_MS: 15_000,
} as const;

const ACCEPTED_MIME_TYPES = new Set([
  '',
  'application/xml',
  'text/xml',
  'application/octet-stream',
]);

const PREDEFINED_XML_ENTITIES = new Set(['lt', 'gt', 'amp', 'apos', 'quot']);
const XINCLUDE_URI = 'http://www.w3.org/2001/XInclude';
const INVOICE_LINE_LOCAL_NAMES = new Set([
  'InvoiceLine',
  'CreditNoteLine',
  'IncludedSupplyChainTradeLineItem',
]);
const BINARY_ATTACHMENT_LOCAL_NAMES = new Set([
  'EmbeddedDocumentBinaryObject',
  'AttachmentBinaryObject',
]);

export interface SafetyGatePassResult {
  xmlString: string;
  sha256Hex: string;
  fileSizeBytes: number;
  elementCount: number;
  maxDepth: number;
  invoiceLineCount: number;
  totalTextLength: number;
}

export async function computeSha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const view = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < view.length; i++) {
    hex += view[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function hasPrefix(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

function checkMagicSignatures(bytes: Uint8Array, locale: EInvoiceLocale): void {
  // ZIP / OOXML / ODF / JAR (PK\x03\x04, PK\x05\x06, PK\x07\x08) or GZIP or RAR or 7z
  if (
    hasPrefix(bytes, [0x50, 0x4b, 0x03, 0x04]) ||
    hasPrefix(bytes, [0x50, 0x4b, 0x05, 0x06]) ||
    hasPrefix(bytes, [0x50, 0x4b, 0x07, 0x08]) ||
    hasPrefix(bytes, [0x1f, 0x8b]) ||
    hasPrefix(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]) ||
    hasPrefix(bytes, [0x52, 0x61, 0x72, 0x21])
  ) {
    throw new SafeValidationException(createSafeError('DISALLOWED_ARCHIVE', 'file_gate', locale));
  }

  // PDF (%PDF-) even with leading whitespace
  const headSlice = bytes.subarray(0, Math.min(bytes.length, 32));
  let headTrimStart = 0;
  while (
    headTrimStart < headSlice.length &&
    (headSlice[headTrimStart] === 0x20 ||
      headSlice[headTrimStart] === 0x09 ||
      headSlice[headTrimStart] === 0x0a ||
      headSlice[headTrimStart] === 0x0d)
  ) {
    headTrimStart++;
  }
  if (hasPrefix(headSlice.subarray(headTrimStart), [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    throw new SafeValidationException(createSafeError('UNSUPPORTED_PDF_V1', 'file_gate', locale));
  }

  // Executables: MZ (PE/DOS), ELF, Mach-O, Shebang, WASM
  if (
    hasPrefix(bytes, [0x4d, 0x5a]) || // MZ
    hasPrefix(bytes, [0x7f, 0x45, 0x4c, 0x46]) || // ELF
    hasPrefix(bytes, [0xfe, 0xed, 0xfa, 0xce]) ||
    hasPrefix(bytes, [0xfe, 0xed, 0xfa, 0xcf]) ||
    hasPrefix(bytes, [0xcf, 0xfa, 0xed, 0xfe]) ||
    hasPrefix(bytes, [0xce, 0xfa, 0xed, 0xfe]) ||
    hasPrefix(bytes, [0x00, 0x61, 0x73, 0x6d]) || // \0asm
    hasPrefix(bytes, [0xd0, 0xcf, 0x11, 0xe0]) // OLE2 (.xls/.doc)
  ) {
    throw new SafeValidationException(createSafeError('DISALLOWED_EXECUTABLE', 'file_gate', locale));
  }

  // Reject UTF-16/UTF-32 BOM explicitly (UTF-8 required)
  if (
    hasPrefix(bytes, [0xff, 0xfe]) ||
    hasPrefix(bytes, [0xfe, 0xff]) ||
    hasPrefix(bytes, [0x00, 0x00, 0xfe, 0xff])
  ) {
    throw new SafeValidationException(createSafeError('UNSUPPORTED_ENCODING', 'file_gate', locale));
  }

  // Reject NUL bytes & disallowed binary control characters
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 0x00) {
      throw new SafeValidationException(createSafeError('DISALLOWED_BINARY_OR_NULL', 'file_gate', locale));
    }
    if (b < 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d) {
      throw new SafeValidationException(createSafeError('DISALLOWED_BINARY_OR_NULL', 'file_gate', locale));
    }
  }
}

function validateDeclaredEncoding(xmlHeaderWindow: string, locale: EInvoiceLocale): void {
  const declMatch = xmlHeaderWindow.match(/^\s*<\?xml\b([\s\S]*?)\?>/i);
  if (!declMatch) return;
  const attrs = declMatch[1];
  const encMatch = attrs.match(/\bencoding\s*=\s*(['"])([^'"]+)\1/i);
  if (encMatch) {
    const enc = encMatch[2].trim().toUpperCase();
    if (enc !== 'UTF-8' && enc !== 'UTF8') {
      throw new SafeValidationException(
        createSafeError('UNSUPPORTED_ENCODING', 'secure_parse', locale, { encoding: enc })
      );
    }
  }
}

function checkEntityReferencesInSegment(text: string, locale: EInvoiceLocale): void {
  let idx = 0;
  while ((idx = text.indexOf('&', idx)) !== -1) {
    const semi = text.indexOf(';', idx + 1);
    if (semi === -1 || semi - idx > 32) {
      throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
    }
    const entity = text.slice(idx + 1, semi);
    if (entity.startsWith('#')) {
      const hex = entity.startsWith('#x') || entity.startsWith('#X');
      const digits = hex ? entity.slice(2) : entity.slice(1);
      const ok = hex ? /^[0-9a-fA-F]+$/.test(digits) : /^[0-9]+$/.test(digits);
      if (!ok || digits.length === 0) {
        throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
      }
      const codePoint = parseInt(digits, hex ? 16 : 10);
      if (
        codePoint === 0 ||
        (codePoint < 0x20 && codePoint !== 0x09 && codePoint !== 0x0a && codePoint !== 0x0d) ||
        codePoint > 0x10ffff
      ) {
        throw new SafeValidationException(createSafeError('DISALLOWED_BINARY_OR_NULL', 'secure_parse', locale));
      }
    } else if (!PREDEFINED_XML_ENTITIES.has(entity)) {
      throw new SafeValidationException(createSafeError('DISALLOWED_EXTERNAL_ENTITY_REF', 'secure_parse', locale));
    }
    idx = semi + 1;
  }
}

function checkAttributeSecurity(attrChunk: string, xincludePrefixes: Set<string>, locale: EInvoiceLocale): void {
  // Parse attributes safely inside tag open content
  const attrRe = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  for (const m of attrChunk.matchAll(attrRe)) {
    const name = m[1];
    const value = m[2] ?? m[3] ?? '';
    if (value.length > SAFETY_LIMITS.MAX_TEXT_PER_FIELD) {
      throw new SafeValidationException(createSafeError('EXCESSIVE_TEXT_PER_FIELD', 'secure_parse', locale));
    }
    checkEntityReferencesInSegment(value, locale);

    if (name === 'xmlns' || name.startsWith('xmlns:')) {
      if (value === XINCLUDE_URI) {
        if (name.startsWith('xmlns:')) {
          xincludePrefixes.add(name.slice(6));
        }
        throw new SafeValidationException(createSafeError('DISALLOWED_XINCLUDE', 'secure_parse', locale));
      }
    }

    const colon = name.indexOf(':');
    const local = colon >= 0 ? name.slice(colon + 1) : name;
    if (local === 'schemaLocation' || local === 'noNamespaceSchemaLocation') {
      const urlMatches = value.match(/(?:https?|ftp|file):\/\/[^\s]+/gi) ?? [];
      for (const rawUrl of urlMatches) {
        const lower = rawUrl.toLowerCase();
        const isInertCanonicalHint =
          lower.startsWith('http://docs.oasis-open.org/ubl/') ||
          lower.startsWith('https://docs.oasis-open.org/ubl/');
        if (!isInertCanonicalHint) {
          throw new SafeValidationException(
            createSafeError('DISALLOWED_EXTERNAL_SCHEMA_LOCATION', 'secure_parse', locale)
          );
        }
      }
      if (/\\\\[^\s]+/.test(value)) {
        throw new SafeValidationException(
          createSafeError('DISALLOWED_EXTERNAL_SCHEMA_LOCATION', 'secure_parse', locale)
        );
      }
    }
  }
}

function scanXmlStructure(xml: string, locale: EInvoiceLocale): {
  elementCount: number;
  maxDepth: number;
  invoiceLineCount: number;
  totalTextLength: number;
} {
  const n = xml.length;
  let pos = 0;
  let depth = 0;
  let maxDepth = 0;
  let elementCount = 0;
  let invoiceLineCount = 0;
  let totalTextLength = 0;
  let rootCount = 0;
  let seenXmlDecl = false;
  const tagStack: string[] = [];
  const xincludePrefixes = new Set<string>(['xi']);

  while (pos < n) {
    const lt = xml.indexOf('<', pos);
    if (lt === -1) {
      const trailing = xml.slice(pos);
      if (trailing.trim().length > 0) {
        if (tagStack.length === 0) {
          throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
        }
        totalTextLength += trailing.length;
      }
      break;
    }

    if (lt > pos) {
      const text = xml.slice(pos, lt);
      if (tagStack.length === 0) {
        if (text.trim().length > 0) {
          throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
        }
      } else {
        const currentTag = tagStack[tagStack.length - 1] ?? '';
        const currentColon = currentTag.indexOf(':');
        const currentLocal = currentColon >= 0 ? currentTag.slice(currentColon + 1) : currentTag;
        if (
          text.length > SAFETY_LIMITS.MAX_TEXT_PER_FIELD &&
          !BINARY_ATTACHMENT_LOCAL_NAMES.has(currentLocal)
        ) {
          throw new SafeValidationException(createSafeError('EXCESSIVE_TEXT_PER_FIELD', 'secure_parse', locale));
        }
        totalTextLength += text.length;
        if (totalTextLength > SAFETY_LIMITS.MAX_TOTAL_DECODED_TEXT_BYTES) {
          throw new SafeValidationException(createSafeError('EXCESSIVE_TOTAL_TEXT', 'secure_parse', locale));
        }
        checkEntityReferencesInSegment(text, locale);
      }
    }

    // Check special constructs starting at lt
    if (xml.startsWith('<!--', lt)) {
      const end = xml.indexOf('-->', lt + 4);
      if (end === -1) {
        throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
      }
      pos = end + 3;
      continue;
    }

    if (xml.startsWith('<![CDATA[', lt)) {
      if (tagStack.length === 0) {
        throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
      }
      const end = xml.indexOf(']]>', lt + 9);
      if (end === -1) {
        throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
      }
      const cdataLen = end - (lt + 9);
      if (cdataLen > SAFETY_LIMITS.MAX_TEXT_PER_FIELD) {
        throw new SafeValidationException(createSafeError('EXCESSIVE_TEXT_PER_FIELD', 'secure_parse', locale));
      }
      totalTextLength += cdataLen;
      if (totalTextLength > SAFETY_LIMITS.MAX_TOTAL_DECODED_TEXT_BYTES) {
        throw new SafeValidationException(createSafeError('EXCESSIVE_TOTAL_TEXT', 'secure_parse', locale));
      }
      pos = end + 3;
      continue;
    }

    if (xml.startsWith('<?', lt)) {
      const end = xml.indexOf('?>', lt + 2);
      if (end === -1) {
        throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
      }
      const piBody = xml.slice(lt + 2, end).trimStart();
      const targetMatch = piBody.match(/^([^\s?>]+)/);
      const target = targetMatch ? targetMatch[1] : '';
      if (target.toLowerCase() === 'xml' && target === 'xml' && !seenXmlDecl && rootCount === 0 && tagStack.length === 0) {
        validateDeclaredEncoding(xml.slice(lt, end + 2), locale);
        seenXmlDecl = true;
        pos = end + 2;
        continue;
      }
      // Reject unexpected / unsafe processing instructions (e.g. xml-stylesheet, php, etc.)
      throw new SafeValidationException(createSafeError('UNSAFE_PROCESSING_INSTRUCTION', 'secure_parse', locale));
    }

    if (xml.startsWith('<!', lt)) {
      const upperHead = xml.slice(lt, Math.min(n, lt + 24)).toUpperCase();
      if (upperHead.startsWith('<!DOCTYPE')) {
        throw new SafeValidationException(createSafeError('DISALLOWED_DOCTYPE', 'secure_parse', locale));
      }
      if (upperHead.startsWith('<!ENTITY')) {
        throw new SafeValidationException(createSafeError('DISALLOWED_ENTITY', 'secure_parse', locale));
      }
      throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
    }

    // Closing or opening element tag - find closing '>' respecting quotes
    let i = lt + 1;
    let inQuote: string | null = null;
    let gt = -1;
    while (i < n) {
      const ch = xml[i];
      if (inQuote) {
        if (ch === inQuote) inQuote = null;
      } else if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (ch === '>') {
        gt = i;
        break;
      }
      i++;
    }
    if (gt === -1) {
      throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
    }

    const rawTag = xml.slice(lt + 1, gt);
    if (rawTag.startsWith('/')) {
      const closeName = rawTag.slice(1).trim();
      const expected = tagStack.pop();
      if (!expected || expected !== closeName) {
        throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
      }
      depth--;
    } else {
      const selfClosing = rawTag.endsWith('/');
      const inner = selfClosing ? rawTag.slice(0, -1) : rawTag;
      const spaceIdx = inner.search(/[\s\r\n\t]/);
      const qName = (spaceIdx === -1 ? inner : inner.slice(0, spaceIdx)).trim();
      if (!qName || !/^[A-Za-z_][\w.-]*(?::[A-Za-z_][\w.-]*)?$/.test(qName)) {
        throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
      }
      const attrChunk = spaceIdx === -1 ? '' : inner.slice(spaceIdx + 1);
      if (attrChunk.length > 0) {
        checkAttributeSecurity(attrChunk, xincludePrefixes, locale);
      }

      const colonIdx = qName.indexOf(':');
      const prefix = colonIdx >= 0 ? qName.slice(0, colonIdx) : '';
      const localName = colonIdx >= 0 ? qName.slice(colonIdx + 1) : qName;
      if (localName === 'include' && xincludePrefixes.has(prefix)) {
        throw new SafeValidationException(createSafeError('DISALLOWED_XINCLUDE', 'secure_parse', locale));
      }

      if (tagStack.length === 0) {
        rootCount++;
        if (rootCount > 1) {
          throw new SafeValidationException(createSafeError('MULTIPLE_ROOTS', 'secure_parse', locale));
        }
      }

      elementCount++;
      if (elementCount > SAFETY_LIMITS.MAX_ELEMENTS) {
        throw new SafeValidationException(createSafeError('EXCESSIVE_ELEMENTS', 'secure_parse', locale));
      }

      if (INVOICE_LINE_LOCAL_NAMES.has(localName)) {
        invoiceLineCount++;
        if (invoiceLineCount > SAFETY_LIMITS.MAX_INVOICE_LINES) {
          throw new SafeValidationException(createSafeError('EXCESSIVE_INVOICE_LINES', 'secure_parse', locale));
        }
      }

      if (!selfClosing) {
        tagStack.push(qName);
        depth++;
        if (depth > maxDepth) maxDepth = depth;
        if (depth > SAFETY_LIMITS.MAX_DEPTH) {
          throw new SafeValidationException(createSafeError('EXCESSIVE_DEPTH', 'secure_parse', locale));
        }
      } else {
        if (depth + 1 > maxDepth) maxDepth = depth + 1;
      }
    }

    pos = gt + 1;
  }

  if (rootCount !== 1 || tagStack.length !== 0) {
    throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
  }

  return { elementCount, maxDepth, invoiceLineCount, totalTextLength };
}

export async function runFileSafetyGate(input: {
  bytes: Uint8Array;
  filename: string;
  mimeType?: string;
  locale: EInvoiceLocale;
}): Promise<SafetyGatePassResult> {
  const { bytes, filename, mimeType = '', locale } = input;

  if (!filename.toLowerCase().endsWith('.xml')) {
    throw new SafeValidationException(createSafeError('INVALID_EXTENSION', 'file_gate', locale));
  }

  const normalizedMime = mimeType.split(';')[0].trim().toLowerCase();
  if (!ACCEPTED_MIME_TYPES.has(normalizedMime)) {
    throw new SafeValidationException(createSafeError('INVALID_MIME', 'file_gate', locale));
  }

  if (bytes.byteLength === 0) {
    throw new SafeValidationException(createSafeError('EMPTY_FILE', 'file_gate', locale));
  }

  if (bytes.byteLength > SAFETY_LIMITS.MAX_FILE_BYTES) {
    throw new SafeValidationException(
      createSafeError('FILE_TOO_LARGE', 'file_gate', locale, { maxMb: 5 })
    );
  }

  checkMagicSignatures(bytes, locale);

  // Strip optional UTF-8 BOM
  const utf8Bytes = hasPrefix(bytes, [0xef, 0xbb, 0xbf]) ? bytes.subarray(3) : bytes;

  let xmlString: string;
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    xmlString = decoder.decode(utf8Bytes);
  } catch {
    throw new SafeValidationException(createSafeError('MALFORMED_UTF8', 'secure_parse', locale));
  }

  if (xmlString.trim().length === 0) {
    throw new SafeValidationException(createSafeError('EMPTY_FILE', 'file_gate', locale));
  }

  if (xmlString.length > SAFETY_LIMITS.MAX_TOTAL_DECODED_TEXT_BYTES) {
    throw new SafeValidationException(createSafeError('EXCESSIVE_TOTAL_TEXT', 'secure_parse', locale));
  }

  validateDeclaredEncoding(xmlString.slice(0, 512), locale);

  // Confirm XML looks like XML when octet-stream or empty mime was given
  const trimmedStart = xmlString.trimStart();
  if (!trimmedStart.startsWith('<')) {
    if (normalizedMime === 'application/octet-stream') {
      throw new SafeValidationException(createSafeError('INVALID_MIME', 'file_gate', locale));
    }
    throw new SafeValidationException(createSafeError('MALFORMED_XML', 'secure_parse', locale));
  }

  // Fast global regex double-check against obfuscated DOCTYPE / ENTITY even inside subtle constructs
  if (/<!\s*DOCTYPE\b/i.test(xmlString)) {
    throw new SafeValidationException(createSafeError('DISALLOWED_DOCTYPE', 'secure_parse', locale));
  }
  if (/<!\s*ENTITY\b/i.test(xmlString)) {
    throw new SafeValidationException(createSafeError('DISALLOWED_ENTITY', 'secure_parse', locale));
  }

  const stats = scanXmlStructure(xmlString, locale);
  const sha256Hex = await computeSha256Hex(bytes);

  return {
    xmlString,
    sha256Hex,
    fileSizeBytes: bytes.byteLength,
    ...stats,
  };
}

export function normalizeUnknownToSafeError(
  err: unknown,
  stage: SafeValidationError['stage'],
  locale: EInvoiceLocale
): SafeValidationError {
  if (err instanceof SafeValidationException) {
    return err.safeError;
  }
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    'titleKey' in err &&
    'messageKey' in err
  ) {
    return err as SafeValidationError;
  }
  return createSafeError('ENGINE_FAILURE', stage, locale);
}

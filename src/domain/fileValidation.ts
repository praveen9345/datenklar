import { businessConfig } from '../config/business';

export const ALLOWED_EXTENSIONS = ['.xlsx', '.xls', '.csv', '.pdf'] as const;

export const REJECTED_EXTENSIONS = [
  '.exe',
  '.dll',
  '.msi',
  '.bat',
  '.cmd',
  '.com',
  '.scr',
  '.pif',
  '.sh',
  '.bash',
  '.ps1',
  '.vbs',
  '.vbe',
  '.js',
  '.jse',
  '.mjs',
  '.cjs',
  '.wsf',
  '.wsh',
  '.hta',
  '.jar',
  '.html',
  '.htm',
  '.xhtml',
  '.svg',
  '.xml',
  '.zip',
  '.rar',
  '.7z',
  '.tar',
  '.gz',
  '.bz2',
  '.xz',
  '.xlsm',
  '.xlsb',
  '.xltm',
  '.xlam',
  '.docm',
  '.dotm',
  '.pptm',
  '.potm',
] as const;

export const ALLOWED_MIME_BY_EXTENSION: Record<(typeof ALLOWED_EXTENSIONS)[number], readonly string[]> = {
  '.xlsx': ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  '.xls': ['application/vnd.ms-excel'],
  '.csv': ['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel'],
  '.pdf': ['application/pdf'],
};

export type FileValidationErrorCode =
  | 'empty_file'
  | 'file_too_large'
  | 'rejected_extension'
  | 'unsupported_extension'
  | 'mime_mismatch'
  | 'invalid_filename'
  | 'signature_mismatch'
  | 'active_content_detected';

export interface FileValidationResult {
  valid: boolean;
  extension: string | null;
  errorCode?: FileValidationErrorCode;
}

const CONTROL_OR_BIDI_REGEX = /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/;

export function extractExtension(filename: string): string {
  const clean = filename.trim().toLowerCase();
  const lastDot = clean.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === clean.length - 1) return '';
  return clean.slice(lastDot);
}

function hasEmbeddedRejectedExtension(filename: string): string | null {
  const clean = filename.trim().toLowerCase();
  const segments = clean.split('.');
  if (segments.length <= 2) return null;
  for (let i = 1; i < segments.length; i += 1) {
    const ext = `.${segments[i]}`;
    if ((REJECTED_EXTENSIONS as readonly string[]).includes(ext)) {
      return ext;
    }
  }
  return null;
}

export function validateSampleFileDescriptor(input: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  maxSizeBytes?: number;
}): FileValidationResult {
  const maxBytes = input.maxSizeBytes ?? businessConfig.maxUploadSizeBytes;
  const filename = input.filename.trim();
  if (
    !filename ||
    filename.length > 180 ||
    CONTROL_OR_BIDI_REGEX.test(filename) ||
    filename.includes('..') ||
    filename.includes('/') ||
    filename.includes('\\') ||
    filename.startsWith('.')
  ) {
    return { valid: false, extension: null, errorCode: 'invalid_filename' };
  }

  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { valid: false, extension: null, errorCode: 'empty_file' };
  }

  if (input.sizeBytes > maxBytes) {
    return { valid: false, extension: extractExtension(filename), errorCode: 'file_too_large' };
  }

  const embeddedRejected = hasEmbeddedRejectedExtension(filename);
  if (embeddedRejected) {
    return { valid: false, extension: embeddedRejected, errorCode: 'rejected_extension' };
  }

  const ext = extractExtension(filename);
  if ((REJECTED_EXTENSIONS as readonly string[]).includes(ext)) {
    return { valid: false, extension: ext, errorCode: 'rejected_extension' };
  }

  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    return { valid: false, extension: ext || null, errorCode: 'unsupported_extension' };
  }

  const allowedMimes = ALLOWED_MIME_BY_EXTENSION[ext as (typeof ALLOWED_EXTENSIONS)[number]];
  const normalisedMime = input.mimeType.trim().toLowerCase().split(';')[0];
  if (!normalisedMime || !allowedMimes.includes(normalisedMime)) {
    return { valid: false, extension: ext, errorCode: 'mime_mismatch' };
  }

  return { valid: true, extension: ext };
}

function startsWithBytes(bytes: Uint8Array, magic: readonly number[]): boolean {
  if (bytes.length < magic.length) return false;
  for (let i = 0; i < magic.length; i += 1) {
    if (bytes[i] !== magic[i]) return false;
  }
  return true;
}

/**
 * Inspects file magic bytes and rejects active-content indicators (VBA macros, PDF JS/Launch, HTML/SVG in CSV).
 */
export function inspectSampleFileSignature(
  bytes: Uint8Array,
  extension: string
): FileValidationResult {
  if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(extension)) {
    return { valid: false, extension: null, errorCode: 'unsupported_extension' };
  }

  if (bytes.length === 0) {
    return { valid: false, extension, errorCode: 'empty_file' };
  }

  if (extension === '.pdf') {
    // %PDF-
    if (!startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
      return { valid: false, extension, errorCode: 'signature_mismatch' };
    }
    const asciiPreview = Buffer.from(bytes.subarray(0, Math.min(bytes.length, 512 * 1024))).toString('latin1');
    if (/\/(JavaScript|JS|Launch|RichMedia)\b/i.test(asciiPreview)) {
      return { valid: false, extension, errorCode: 'active_content_detected' };
    }
    return { valid: true, extension };
  }

  if (extension === '.xlsx') {
    // ZIP container: PK\x03\x04
    if (!startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04])) {
      return { valid: false, extension, errorCode: 'signature_mismatch' };
    }
    const zipText = Buffer.from(bytes.subarray(0, Math.min(bytes.length, 512 * 1024))).toString('latin1');
    if (zipText.includes('vbaProject.bin')) {
      return { valid: false, extension, errorCode: 'active_content_detected' };
    }
    return { valid: true, extension };
  }

  if (extension === '.xls') {
    // OLE2 Compound File Binary Format
    if (!startsWithBytes(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
      return { valid: false, extension, errorCode: 'signature_mismatch' };
    }
    return { valid: true, extension };
  }

  if (extension === '.csv') {
    // Reject NUL bytes or binary/markup payloads masquerading as CSV
    const sampleLen = Math.min(bytes.length, 64 * 1024);
    for (let i = 0; i < sampleLen; i += 1) {
      if (bytes[i] === 0x00) {
        return { valid: false, extension, errorCode: 'signature_mismatch' };
      }
    }
    if (
      startsWithBytes(bytes, [0x4d, 0x5a]) || // PE/MZ executable
      startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46]) || // ELF executable
      startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]) || // PDF
      startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) // ZIP
    ) {
      return { valid: false, extension, errorCode: 'signature_mismatch' };
    }
    const textHead = Buffer.from(bytes.subarray(0, Math.min(bytes.length, 512)))
      .toString('utf8')
      .trimStart()
      .toLowerCase();
    if (
      textHead.startsWith('<!doctype html') ||
      textHead.startsWith('<html') ||
      textHead.startsWith('<script') ||
      textHead.startsWith('<svg')
    ) {
      return { valid: false, extension, errorCode: 'active_content_detected' };
    }
    return { valid: true, extension };
  }

  return { valid: false, extension, errorCode: 'unsupported_extension' };
}

export function generateOpaqueFileId(extension: string): string {
  if (typeof globalThis.crypto === 'undefined') {
    throw new Error('Cryptographically secure random generator is unavailable');
  }
  let randomPart: string;
  if (typeof globalThis.crypto.randomUUID === 'function') {
    randomPart = globalThis.crypto.randomUUID();
  } else {
    const buf = new Uint8Array(16);
    globalThis.crypto.getRandomValues(buf);
    randomPart = Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  const safeExt = (ALLOWED_EXTENSIONS as readonly string[]).includes(extension) ? extension : '.bin';
  return `sample_${randomPart}${safeExt}`;
}

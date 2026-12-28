import type { EInvoiceLocale } from '../types';
import { createSafeError, SafeValidationException } from './safeErrors';
import { SAFETY_LIMITS } from './safetyGate';

/**
 * Browser-local extraction of the embedded invoice XML from a hybrid
 * ZUGFeRD / Factur-X PDF (PDF/A-3).
 *
 * Security posture (fail-closed):
 * - The PDF itself is capped at the same 5 MB limit as standalone XML, and
 *   the extracted XML is capped again before it enters the existing
 *   validator pipeline (which re-runs the full XML safety gate on it).
 * - pdf.js only ever receives the in-memory bytes (`data`), never a URL,
 *   and worker-side fetching / Wasm / XFA / font loading are disabled, so
 *   extraction performs no network access and renders nothing.
 * - Only the well-known embedded-file names below are accepted; a plain
 *   PDF without one of them is rejected with a friendly error instead of
 *   being approximated from the visible page text.
 * - Only the chosen attachment's content is fetched from pdf.js
 *   (`getAttachmentContent`), never every embedded file.
 */

/** Embedded invoice XML names, in priority order (matched case-insensitively). */
export const EMBEDDED_INVOICE_XML_FILENAMES = [
  'factur-x.xml',
  'zugferd-invoice.xml',
  'xrechnung.xml',
] as const;

export interface ExtractedEmbeddedXml {
  /** Basename of the embedded XML attachment, e.g. `factur-x.xml`. */
  attachmentFilename: string;
  /** Raw bytes of the embedded XML, ready for the validator pipeline. */
  xmlBytes: Uint8Array;
  /** Size of the source PDF in bytes. */
  pdfSizeBytes: number;
  /** Visible page text (first pages, capped) for PDF/XML comparison. */
  pdfText: string;
}

export interface PdfAttachmentDescriptor {
  /** pdf.js attachment identifier (name-tree key). */
  id: string;
  /** Display filename reported by pdf.js. */
  filename: string;
}

export function isPdfInvoiceFile(filename: string, mimeType = ''): boolean {
  const normalizedMime = mimeType.split(';')[0].trim().toLowerCase();
  return filename.toLowerCase().endsWith('.pdf') || normalizedMime === 'application/pdf';
}

function basename(filename: string): string {
  return filename.split(/[\\/]/).pop() ?? filename;
}

/**
 * Pick the embedded invoice XML attachment by well-known name, highest
 * priority first. Returns null when none of the known names is present.
 */
export function selectEmbeddedXmlAttachment(
  attachments: PdfAttachmentDescriptor[]
): PdfAttachmentDescriptor | null {
  for (const wanted of EMBEDDED_INVOICE_XML_FILENAMES) {
    const match = attachments.find(
      (attachment) => basename(attachment.filename).toLowerCase() === wanted
    );
    if (match) return match;
  }
  return null;
}

function hasPdfHeader(bytes: Uint8Array): boolean {
  // The PDF header may be preceded by a small amount of junk; the spec
  // allows readers to search the first 1024 bytes for `%PDF-`.
  const limit = Math.min(bytes.length, 1024);
  const needle = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
  for (let i = 0; i + needle.length <= limit; i++) {
    let matched = true;
    for (let j = 0; j < needle.length; j++) {
      if (bytes[i + j] !== needle[j]) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}

let pdfWorkerConfigured = false;

async function loadPdfJs() {
  // Legacy build: the main pdf.js build requires very recent JS features
  // (e.g. Uint8Array.prototype.toHex) and refuses to run under Node, which
  // would make extraction untestable and brittle on older browsers. The
  // legacy build is the same pdf.js version, transpiled.
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  if (!pdfWorkerConfigured) {
    // In a real browser pdf.js parses in its own worker. Under Node/jsdom
    // there is no Worker constructor and pdf.js falls back to in-process
    // parsing, which is what the unit tests exercise.
    if (typeof window !== 'undefined' && typeof Worker !== 'undefined') {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString();
    }
    pdfWorkerConfigured = true;
  }
  return pdfjs;
}

export async function extractEmbeddedInvoiceXml(
  pdfBytes: Uint8Array,
  locale: EInvoiceLocale,
  timeoutMs: number = SAFETY_LIMITS.TIMEOUT_MS
): Promise<ExtractedEmbeddedXml> {
  if (pdfBytes.byteLength === 0) {
    throw new SafeValidationException(createSafeError('EMPTY_FILE', 'file_gate', locale));
  }
  if (pdfBytes.byteLength > SAFETY_LIMITS.MAX_FILE_BYTES) {
    throw new SafeValidationException(
      createSafeError('FILE_TOO_LARGE', 'file_gate', locale, { maxMb: 5 })
    );
  }
  if (!hasPdfHeader(pdfBytes)) {
    throw new SafeValidationException(
      createSafeError('PDF_EXTRACTION_FAILED', 'file_gate', locale)
    );
  }

  const pdfjs = await loadPdfJs();
  // Hand pdf.js a copy: it may detach/transfer the buffer to its worker.
  const dataCopy = new Uint8Array(pdfBytes);
  const loadingTask = pdfjs.getDocument({
    data: dataCopy,
    // No external fetching, no rendering machinery: we only read the
    // embedded-files name tree from bytes already in memory.
    useWorkerFetch: false,
    useWasm: false,
    enableXfa: false,
    disableFontFace: true,
    useSystemFonts: false,
    isOffscreenCanvasSupported: false,
    isImageDecoderSupported: false,
    verbosity: 0,
  });
  // Password-protected PDFs are refused instead of prompting.
  loadingTask.onPassword = () => {
    void loadingTask.destroy().catch(() => {});
  };

  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  try {
    const extraction = (async (): Promise<ExtractedEmbeddedXml> => {
      const pdfDoc = await loadingTask.promise;
      const attachments = await pdfDoc.getAttachments();
      const descriptors: PdfAttachmentDescriptor[] = attachments
        ? Array.from(attachments.entries()).map(([id, attachment]) => ({
            id,
            filename: attachment.filename || id,
          }))
        : [];
      const selected = selectEmbeddedXmlAttachment(descriptors);
      if (!selected) {
        throw new SafeValidationException(
          createSafeError('PDF_NO_EMBEDDED_XML', 'file_gate', locale)
        );
      }
      const inlineContent = attachments?.get(selected.id)?.content;
      const content = inlineContent ?? (await pdfDoc.getAttachmentContent(selected.id));
      if (!content || content.byteLength === 0) {
        throw new SafeValidationException(
          createSafeError('PDF_NO_EMBEDDED_XML', 'file_gate', locale)
        );
      }
      if (content.byteLength > SAFETY_LIMITS.MAX_FILE_BYTES) {
        throw new SafeValidationException(
          createSafeError('FILE_TOO_LARGE', 'file_gate', locale, { maxMb: 5 })
        );
      }
      let pdfText = '';
      try {
        const pages = Math.min(pdfDoc.numPages, 3);
        for (let i = 1; i <= pages && pdfText.length < 20000; i++) {
          const page = await pdfDoc.getPage(i);
          const tc = await page.getTextContent();
          pdfText += tc.items.map((it) => ('str' in it ? it.str : '')).join(' ') + '\n';
        }
      } catch { pdfText = ''; }
      return {
        attachmentFilename: basename(selected.filename),
        xmlBytes: new Uint8Array(content),
        pdfSizeBytes: pdfBytes.byteLength,
        pdfText: pdfText.slice(0, 20000),
      };
    })();

    return await Promise.race([
      extraction,
      new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(
            new SafeValidationException(
              createSafeError('VALIDATION_TIMEOUT', 'file_gate', locale)
            )
          );
        }, timeoutMs);
      }),
    ]);
  } catch (err) {
    if (err instanceof SafeValidationException) throw err;
    // Corrupt, encrypted or otherwise unreadable PDF: fail closed with a
    // friendly message, never a stack trace or partial result.
    throw new SafeValidationException(
      createSafeError('PDF_EXTRACTION_FAILED', 'file_gate', locale)
    );
  } finally {
    if (timeoutId !== null) clearTimeout(timeoutId);
    await loadingTask.destroy().catch(() => {});
  }
}

import { GlobalWorkerOptions, OPS, getDocument } from 'pdfjs-dist';
import {
  extractTableFromPositionedItems,
  type PdfPositionedTextItem,
  type PdfTableExtractionResult,
  type PdfTableUserOverride,
  type PdfVectorLine,
} from '../domain/pdfTableEngine';
import { preprocessCanvasForOcr } from './ocrPreprocessor';
import { extractCanonicalPageData, type PdfOpsConstants } from './pdfGeometry';

let workerConfigured = false;

function ensurePdfWorkerConfigured() {
  if (workerConfigured) return;
  if (typeof window !== 'undefined') {
    GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  }
  workerConfigured = true;
}

export interface PdfExtractionOptions {
  maxPages?: number;
  runOcrOnScanned?: boolean;
  ocrLanguages?: string;
  userOverride?: PdfTableUserOverride;
  onProgress?: (progress: { phase: 'reading' | 'ocr'; page: number; totalPages: number }) => void;
}

const PDFJS_OPS: PdfOpsConstants = {
  save: OPS.save,
  restore: OPS.restore,
  transform: OPS.transform,
  constructPath: OPS.constructPath,
  moveTo: OPS.moveTo,
  lineTo: OPS.lineTo,
  rectangle: OPS.rectangle,
  stroke: OPS.stroke,
  closeStroke: OPS.closeStroke,
  fill: OPS.fill,
};

/**
 * Extracts coordinate-positioned text items and vector grid lines from a PDF using pdfjs-dist,
 * normalizes rotated text & pages into upright canonical space, detects scanned pages,
 * and runs local DSP-preprocessed Tesseract.js OCR on demand.
 */
export async function processPdfBuffer(
  buffer: ArrayBuffer | Uint8Array,
  options: PdfExtractionOptions = {}
): Promise<PdfTableExtractionResult> {
  ensurePdfWorkerConfigured();

  const maxPages = options.maxPages ?? 250;
  const dataCopy = buffer instanceof Uint8Array ? new Uint8Array(buffer) : new Uint8Array(buffer.slice(0));

  const loadingTask = getDocument({ data: dataCopy });
  try {
    const pdfDoc = await loadingTask.promise;

    const totalPages = pdfDoc.numPages;
    const pagesToRead = Math.min(totalPages, maxPages);
    const wasTruncatedByPageLimit = totalPages > maxPages;

    const allItems: PdfPositionedTextItem[] = [];
    const allVectorLines: PdfVectorLine[] = [];
    const scannedPagesDetected: number[] = [];
    const skewAnglesByPage: Record<number, number> = {};

    for (let pageNum = 1; pageNum <= pagesToRead; pageNum += 1) {
      options.onProgress?.({ phase: 'reading', page: pageNum, totalPages: pagesToRead });
      const page = await pdfDoc.getPage(pageNum);
      const { items, vectorLines } = await extractCanonicalPageData(page, pageNum, PDFJS_OPS);

      allVectorLines.push(...vectorLines);

      if (items.length < 5) {
        scannedPagesDetected.push(pageNum);
      } else {
        allItems.push(...items);
      }
    }

    if (options.runOcrOnScanned && scannedPagesDetected.length > 0 && typeof document !== 'undefined') {
      const { createWorker, PSM } = await import('tesseract.js');
      const langs = options.ocrLanguages || 'deu+eng';
      // Self-hosted OCR assets (public/tesseract/): tesseract.js otherwise
      // downloads worker, core and language data from a CDN at runtime,
      // which would break the 100%-local privacy claim and the CSP.
      const ocrWorker = await createWorker(langs, undefined, {
        workerPath: '/tesseract/worker.min.js',
        corePath: '/tesseract/core',
        langPath: '/tesseract/lang',
        gzip: true,
      });
      try {
        await ocrWorker.setParameters({
          tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
        });

        for (const pageNum of scannedPagesDetected) {
          options.onProgress?.({ phase: 'ocr', page: pageNum, totalPages: pagesToRead });
          const page = await pdfDoc.getPage(pageNum);
          const renderScale = 2.0;
          const viewport = page.getViewport({ scale: renderScale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          await page.render({ canvasContext: ctx, viewport, canvas }).promise;

          // DSP Preprocessing: resolution upscaling, deskewing, Bradley adaptive binarization & grid suppression
          const preprocessed = preprocessCanvasForOcr(canvas);
          if (Math.abs(preprocessed.skewAngleDeg) >= 0.4) {
            skewAnglesByPage[pageNum] = preprocessed.skewAngleDeg;
          }
          const effectiveScale = renderScale * preprocessed.scaleFactor;

          const result = await ocrWorker.recognize(preprocessed.canvas, {}, { blocks: true });
          const blocks = result.data.blocks ?? [];
          for (const block of blocks) {
            for (const para of block.paragraphs) {
              for (const line of para.lines) {
                for (const word of line.words) {
                  const txt = word.text.trim();
                  if (!txt) continue;
                  // Convert preprocessed top-down pixel coordinates to canonical 1x bottom-up PDF coordinates
                  allItems.push({
                    text: txt,
                    x: word.bbox.x0 / effectiveScale,
                    y: (preprocessed.canvas.height - word.bbox.y0) / effectiveScale,
                    width: Math.max(4, (word.bbox.x1 - word.bbox.x0) / effectiveScale),
                    pageNumber: pageNum,
                    ocrConfidence: word.confidence,
                  });
                }
              }
            }
          }
        }
      } finally {
        await ocrWorker.terminate();
      }
    }

    return extractTableFromPositionedItems(allItems, {
      totalPages,
      scannedPagesDetected,
      vectorLines: allVectorLines,
      userOverride: options.userOverride,
      skewAnglesByPage,
      wasTruncatedByPageLimit,
    });
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}

/**
 * Renders a single PDF page onto a target canvas element for the interactive Visual Grid Overlay.
 */
export async function renderPdfPageToCanvas(
  buffer: ArrayBuffer,
  pageNumber: number,
  canvas: HTMLCanvasElement
): Promise<{ width: number; height: number; pdfWidth: number; pdfHeight: number }> {
  ensurePdfWorkerConfigured();
  const dataCopy = new Uint8Array(buffer.slice(0));
  const loadingTask = getDocument({ data: dataCopy });
  try {
    const pdfDoc = await loadingTask.promise;
    const safePage = Math.max(1, Math.min(pageNumber, pdfDoc.numPages));
    const page = await pdfDoc.getPage(safePage);
    const baseVp = page.getViewport({ scale: 1.0 });
    const renderScale = Math.min(1.8, Math.max(1.0, 760 / Math.max(1, baseVp.width)));
    const viewport = page.getViewport({ scale: renderScale });

    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    }

    return {
      width: canvas.width,
      height: canvas.height,
      pdfWidth: baseVp.width,
      pdfHeight: baseVp.height,
    };
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}

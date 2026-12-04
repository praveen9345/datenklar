import {
  applyColumnDialectToExceptions,
  applyExceptionResolution,
  parseCsvText,
  parseSpreadsheetBuffer,
  runSpreadsheetCleanup,
  type CleanupOptions,
  type CleanupResult,
  type ColumnMapping,
  type ParsedTabularSheet,
  type RowResolutionPatch,
} from '../domain/cleanupEngine';
import {
  extractTableFromPositionedItems,
  type PdfPositionedTextItem,
  type PdfTableUserOverride,
  type PdfVectorLine,
} from '../domain/pdfTableEngine';
import {
  applyColumnDialectToReport,
  buildMonthlyReportWithArquero,
  type MonthlyReportResult,
  type ReportRecipe,
} from '../domain/reportEngine';

export type WorkerRequest =
  | {
      id: number;
      type: 'cleanup_buffer';
      payload: { buffer: ArrayBuffer; fileName: string; options?: CleanupOptions; sheetName?: string };
    }
  | {
      id: number;
      type: 'cleanup_csv_text';
      payload: { rawText: string; fileName: string; options?: CleanupOptions };
    }
  | {
      id: number;
      type: 'cleanup_rerun';
      payload: { sheet: ParsedTabularSheet; mapping: ColumnMapping; options?: CleanupOptions };
    }
  | {
      id: number;
      type: 'cleanup_resolve_row';
      payload: { current: CleanupResult; patch: RowResolutionPatch; toleranceCents?: number };
    }
  | {
      id: number;
      type: 'cleanup_apply_dialect';
      payload: {
        current: CleanupResult;
        patch: { dateSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy'; numberLocale?: 'de-DE' | 'en-GB' };
        toleranceCents?: number;
      };
    }
  | {
      id: number;
      type: 'pdf_extract_items';
      payload: {
        items: PdfPositionedTextItem[];
        totalPages: number;
        scannedPagesDetected: number[];
        vectorLines?: PdfVectorLine[];
        userOverride?: PdfTableUserOverride;
        skewAnglesByPage?: Record<number, number>;
        wasTruncatedByPageLimit?: boolean;
      };
    }
  | {
      id: number;
      type: 'monthly_report_buffers';
      payload: {
        files: Array<{ fileName: string; buffer: ArrayBuffer; sheetName?: string }>;
        recipe: ReportRecipe;
        customMappings?: Record<string, ColumnMapping>;
      };
    }
  | {
      id: number;
      type: 'monthly_report_sheets';
      payload: {
        sheets: ParsedTabularSheet[];
        recipe: ReportRecipe;
        customMappings?: Record<string, ColumnMapping>;
      };
    }
  | {
      id: number;
      type: 'monthly_report_apply_dialect';
      payload: {
        current: MonthlyReportResult;
        patch: { dateSlashFormat?: 'dd/mm/yyyy' | 'mm/dd/yyyy'; numberLocale?: 'de-DE' | 'en-GB' };
      };
    };

export async function handleWorkerRequest(req: WorkerRequest): Promise<unknown> {
  switch (req.type) {
    case 'cleanup_buffer': {
      const sheet = await parseSpreadsheetBuffer(req.payload.buffer, req.payload.fileName, {
        sheetName: req.payload.sheetName,
      });
      const result = runSpreadsheetCleanup(sheet, undefined, req.payload.options);
      return { sheet, result };
    }
    case 'cleanup_csv_text': {
      const sheet = parseCsvText(req.payload.rawText, req.payload.fileName);
      const result = runSpreadsheetCleanup(sheet, undefined, req.payload.options);
      return { sheet, result };
    }
    case 'cleanup_rerun': {
      const result = runSpreadsheetCleanup(req.payload.sheet, req.payload.mapping, req.payload.options);
      return { sheet: req.payload.sheet, result };
    }
    case 'cleanup_resolve_row': {
      return applyExceptionResolution(req.payload.current, req.payload.patch, req.payload.toleranceCents);
    }
    case 'cleanup_apply_dialect': {
      return applyColumnDialectToExceptions(
        req.payload.current,
        req.payload.patch,
        req.payload.toleranceCents
      );
    }
    case 'pdf_extract_items': {
      return extractTableFromPositionedItems(req.payload.items, {
        totalPages: req.payload.totalPages,
        scannedPagesDetected: req.payload.scannedPagesDetected,
        vectorLines: req.payload.vectorLines,
        userOverride: req.payload.userOverride,
        skewAnglesByPage: req.payload.skewAnglesByPage,
        wasTruncatedByPageLimit: req.payload.wasTruncatedByPageLimit,
      });
    }
    case 'monthly_report_buffers': {
      const sheets = await Promise.all(
        req.payload.files.map((f) =>
          parseSpreadsheetBuffer(f.buffer, f.fileName, { sheetName: f.sheetName })
        )
      );
      const report = buildMonthlyReportWithArquero(sheets, req.payload.recipe, req.payload.customMappings);
      return { sheets, report };
    }
    case 'monthly_report_sheets': {
      const report = buildMonthlyReportWithArquero(
        req.payload.sheets,
        req.payload.recipe,
        req.payload.customMappings
      );
      return { sheets: req.payload.sheets, report };
    }
    case 'monthly_report_apply_dialect': {
      return applyColumnDialectToReport(req.payload.current, req.payload.patch);
    }
  }
}

if (
  typeof window === 'undefined' &&
  typeof self !== 'undefined' &&
  typeof (self as { postMessage?: unknown }).postMessage === 'function'
) {
  self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
    const req = event.data;
    try {
      const data = await handleWorkerRequest(req);
      self.postMessage({ id: req.id, ok: true, data });
    } catch (error) {
      self.postMessage({
        id: req.id,
        ok: false,
        error: error instanceof Error ? error.message : 'worker_processing_failed',
      });
    }
  };
}

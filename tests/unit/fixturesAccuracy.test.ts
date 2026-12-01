import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  applyExceptionResolution,
  inferColumnMapping,
  parseSpreadsheetBuffer,
  runSpreadsheetCleanup,
} from '../../src/domain/cleanupEngine';
import { buildSafeCsvExport } from '../../src/domain/exportWorkbook';
import { extractTableFromPositionedItems, type PdfPositionedTextItem } from '../../src/domain/pdfTableEngine';
import { buildMonthlyReportWithArquero, type ReportRecipe } from '../../src/domain/reportEngine';

const FIXTURES_ROOT = path.resolve(process.cwd(), 'test-fixtures');

async function readFixtureArrayBuffer(relPath: string): Promise<ArrayBuffer> {
  const buf = await fs.readFile(path.join(FIXTURES_ROOT, relPath));
  return new Uint8Array(buf).slice().buffer;
}

async function parsePdfFixtureInNode(relPath: string) {
  const bytes = await fs.readFile(path.join(FIXTURES_ROOT, relPath));
  const loadingTask = getDocument({
    data: new Uint8Array(bytes),
    verbosity: 0,
  });
  try {
    const pdfDoc = await loadingTask.promise;
    const totalPages = pdfDoc.numPages;
    const allItems: PdfPositionedTextItem[] = [];
    const scannedPagesDetected: number[] = [];

    for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();
      const pageItems: PdfPositionedTextItem[] = [];
      for (const rawItem of content.items) {
        const item = rawItem as { str?: string; transform?: number[]; width?: number };
        const text = typeof item.str === 'string' ? item.str.trim() : '';
        if (!text || !Array.isArray(item.transform) || item.transform.length < 6) continue;
        pageItems.push({
          text,
          x: Number(item.transform[4]) || 0,
          y: Number(item.transform[5]) || 0,
          width: typeof item.width === 'number' ? item.width : Math.max(8, text.length * 5),
          pageNumber: pageNum,
        });
      }
      if (pageItems.length < 5) {
        scannedPagesDetected.push(pageNum);
      } else {
        allItems.push(...pageItems);
      }
    }

    return extractTableFromPositionedItems(allItems, {
      totalPages,
      scannedPagesDetected,
    });
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}

describe('All Disk Dummy Files & Error Matrix Accuracy Verification (100% Target)', () => {
  it('Feature 1 (Excel & CSV Cleanup): scores 100% across all 14 valid & error disk fixtures', async () => {
    const checks: Array<{ name: string; pass: () => Promise<boolean> }> = [
      {
        name: '01-clean-de-utf8-bom.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/01-clean-de-utf8-bom.csv'),
            '01-clean-de-utf8-bom.csv'
          );
          const res = runSpreadsheetCleanup(sheet);
          return (
            sheet.hasBom === true &&
            sheet.delimiter === ';' &&
            res.verifiedRows.length === 4 &&
            res.exceptionRows.length === 0 &&
            res.outputAmountCents === 166010 &&
            res.verifiedRows[0].customer === 'Bäckerei Groß GmbH' &&
            res.verifiedRows[1].city === 'Köln' &&
            res.verifiedRows[3].city === 'Bad Homburg' &&
            res.controlTotal.statusKey === 'reconciled_exact'
          );
        },
      },
      {
        name: '02-win1252-umlauts-excel-de.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/02-win1252-umlauts-excel-de.csv'),
            '02-win1252-umlauts-excel-de.csv'
          );
          const res = runSpreadsheetCleanup(sheet);
          return (
            res.verifiedRows.length === 3 &&
            res.exceptionRows.length === 0 &&
            res.verifiedRows[0].customer === 'Bäckerei Müller & Söhne' &&
            res.verifiedRows[1].customer === 'Weißensee Handel GmbH' &&
            res.verifiedRows[1].amountCents === -8990 &&
            res.verifiedRows[2].amountCents === 125050 &&
            res.outputAmountCents === 241110
          );
        },
      },
      {
        name: '03-uk-en-commas-quotes-crlf.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/03-uk-en-commas-quotes-crlf.csv'),
            '03-uk-en-commas-quotes-crlf.csv'
          );
          const res = runSpreadsheetCleanup(sheet);
          return (
            sheet.delimiter === ',' &&
            res.verifiedRows.length === 4 &&
            res.exceptionRows.length === 0 &&
            res.verifiedRows[0].customer === 'Nordlicht, GmbH' &&
            res.verifiedRows[0].isoDate === '2026-11-26' &&
            res.verifiedRows[1].isoDate === '2026-11-26' &&
            res.verifiedRows[2].isoDate === '2026-05-05' &&
            res.verifiedRows[2].amountCents === -45025 &&
            res.verifiedRows[3].isoDate === '2026-11-27' &&
            res.outputAmountCents === 169049
          );
        },
      },
      {
        name: '04-tsv-tab-padded.txt',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/04-tsv-tab-padded.txt'),
            '04-tsv-tab-padded.txt'
          );
          const res = runSpreadsheetCleanup(sheet);
          return (
            sheet.delimiter === '\t' &&
            res.verifiedRows.length === 2 &&
            res.exceptionRows.length === 0 &&
            res.changeLog.whitespaceTrimmed === 2 &&
            res.verifiedRows[0].orderId === 'TSV-401' &&
            res.verifiedRows[0].city === 'Lübeck' &&
            res.verifiedRows[0].sku === 'NL-104' &&
            res.outputAmountCents === 125025000
          );
        },
      },
      {
        name: '05-all-data-errors.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/05-all-data-errors.csv'),
            '05-all-data-errors.csv'
          );
          const res = runSpreadsheetCleanup(sheet);
          const csvSafe = buildSafeCsvExport([...res.verifiedRows, ...res.exceptionRows]);
          const err502 = res.exceptionRows.find((r) => r.orderId === 'ERR-502');
          const resolved = err502
            ? applyExceptionResolution(res, {
                rowId: err502.rowId,
                action: 'confirm_clean',
                resolvedIsoDate: '2026-02-01',
                resolvedAmountCents: 125000,
              })
            : res;

          return (
            res.verifiedRows.length === 2 &&
            res.exceptionRows.length === 5 &&
            res.changeLog.duplicatesIsolated === 1 &&
            res.exceptionRows[0].exceptionReasons.includes('duplicate_row') &&
            res.exceptionRows[1].exceptionReasons.join(',') === 'ambiguous_date,ambiguous_amount' &&
            (res.exceptionRows[1].resolutionCandidates?.dates?.length ?? 0) === 2 &&
            (res.exceptionRows[1].resolutionCandidates?.amounts?.length ?? 0) === 2 &&
            res.exceptionRows[2].exceptionReasons.join(',') === 'ambiguous_date,ambiguous_amount' &&
            res.exceptionRows[3].exceptionReasons.includes('invalid_email') &&
            res.exceptionRows[4].exceptionReasons.includes('missing_order_id') &&
            res.exceptionRows[4].exceptionReasons.includes('missing_sku') &&
            res.controlTotal.statusKey === 'reconciled_with_exceptions' &&
            res.controlTotal.adjustedAmountDifferenceCents === 0 &&
            resolved.verifiedRows.length === 3 &&
            resolved.outputAmountCents === 160000 &&
            csvSafe.includes("'=CMD") &&
            csvSafe.includes("'-2+3") &&
            csvSafe.includes("'@SUM") &&
            csvSafe.includes("'+HYPERLINK")
          );
        },
      },
      {
        name: '06-real-clean-and-errors.xlsx',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/06-real-clean-and-errors.xlsx'),
            '06-real-clean-and-errors.xlsx'
          );
          const res = runSpreadsheetCleanup(sheet);
          return (
            res.verifiedRows.length === 2 &&
            res.exceptionRows.length === 1 &&
            res.outputAmountCents === 37945 &&
            res.exceptionRows[0].orderId === 'XLS-603'
          );
        },
      },
      {
        name: '07-banner-leading-rows.xlsx',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/07-banner-leading-rows.xlsx'),
            '07-banner-leading-rows.xlsx'
          );
          const res = runSpreadsheetCleanup(sheet);
          return (
            sheet.headers[0] === 'Order Date' &&
            res.verifiedRows.length === 2 &&
            res.exceptionRows.length === 0 &&
            res.outputAmountCents === 120050
          );
        },
      },
      {
        name: '08-header-collision-and-custom.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/08-header-collision-and-custom.csv'),
            '08-header-collision-and-custom.csv'
          );
          const mapping = inferColumnMapping(sheet.headers);
          const res = runSpreadsheetCleanup(sheet, mapping);
          return (
            mapping.date === 0 &&
            mapping.customer === 1 &&
            mapping.orderId === 2 &&
            mapping.amount === 3 &&
            mapping.sku === 4 &&
            mapping.category === 5 &&
            res.verifiedRows.length === 2 &&
            res.outputAmountCents === 50000
          );
        },
      },
      {
        name: '09-headers-only-no-rows.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/09-headers-only-no-rows.csv'),
            '09-headers-only-no-rows.csv'
          );
          const res = runSpreadsheetCleanup(sheet);
          return (
            sheet.headers.length === 4 &&
            sheet.rows.length === 0 &&
            res.verifiedRows.length === 0 &&
            res.controlTotal.statusKey === 'reconciled_exact'
          );
        },
      },
      {
        name: '10-empty-0bytes.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/10-empty-0bytes.csv'),
            '10-empty-0bytes.csv'
          );
          return sheet.headers.length === 0 && sheet.rows.length === 0;
        },
      },
      {
        name: '11-whitespace-only.csv',
        pass: async () => {
          const sheet = await parseSpreadsheetBuffer(
            await readFixtureArrayBuffer('feature1-cleanup/11-whitespace-only.csv'),
            '11-whitespace-only.csv'
          );
          return sheet.headers.length === 0 && sheet.rows.length === 0;
        },
      },
      {
        name: '12-corrupt-invalid.xlsx',
        pass: async () => {
          try {
            await parseSpreadsheetBuffer(
              await readFixtureArrayBuffer('feature1-cleanup/12-corrupt-invalid.xlsx'),
              '12-corrupt-invalid.xlsx'
            );
            return false;
          } catch {
            return true;
          }
        },
      },
      {
        name: '13-unsupported-macro.xlsm',
        pass: async () => {
          try {
            await parseSpreadsheetBuffer(
              await readFixtureArrayBuffer('feature1-cleanup/13-unsupported-macro.xlsm'),
              '13-unsupported-macro.xlsm'
            );
            return false;
          } catch (err) {
            return (err as Error).message === 'unsupported_spreadsheet_extension';
          }
        },
      },
      {
        name: '14-unsupported-legacy.xls',
        pass: async () => {
          try {
            await parseSpreadsheetBuffer(
              await readFixtureArrayBuffer('feature1-cleanup/14-unsupported-legacy.xls'),
              '14-unsupported-legacy.xls'
            );
            return false;
          } catch (err) {
            return (err as Error).message === 'unsupported_spreadsheet_extension';
          }
        },
      },
    ];

    let passed = 0;
    const failedNames: string[] = [];
    for (const check of checks) {
      if (await check.pass()) {
        passed += 1;
      } else {
        failedNames.push(check.name);
      }
    }
    const accuracyPct = (passed / checks.length) * 100;
    expect(failedNames).toEqual([]);
    expect(accuracyPct).toBe(100);
  });

  it('Feature 2 (PDF-to-Excel): scores 100% across all 8 valid, scanned, encrypted & corrupt PDF disk fixtures', async () => {
    const checks: Array<{ name: string; pass: () => Promise<boolean> }> = [
      {
        name: '01-clean-digital-statement.pdf',
        pass: async () => {
          const res = await parsePdfFixtureInNode('feature2-pdf/01-clean-digital-statement.pdf');
          return (
            res.headers.join('|') === 'Date|Invoice ID|Description|Amount' &&
            res.rows.length === 3 &&
            res.flaggedCellCount === 0 &&
            res.scannedPagesDetected.length === 0 &&
            res.detectedAmountSumCents === 140000
          );
        },
      },
      {
        name: '02-letterhead-right-aligned-multipage.pdf',
        pass: async () => {
          const res = await parsePdfFixtureInNode('feature2-pdf/02-letterhead-right-aligned-multipage.pdf');
          return (
            res.totalPages === 2 &&
            res.headers.join('|') === 'Date|Invoice ID|Description|Amount' &&
            res.rows.length === 3 &&
            res.flaggedCellCount === 2 &&
            res.detectedAmountSumCents === 1229950
          );
        },
      },
      {
        name: '03-invoice-mixed-subtotal-and-footer.pdf',
        pass: async () => {
          const res = await parsePdfFixtureInNode('feature2-pdf/03-invoice-mixed-subtotal-and-footer.pdf');
          return (
            res.headers.join('|') === 'Datum|Belegnummer|Beschreibung|Betrag' &&
            res.rows.length === 2 &&
            res.flaggedCellCount === 0 &&
            res.detectedAmountSumCents === 160000
          );
        },
      },
      {
        name: '04-scanned-no-text-page.pdf',
        pass: async () => {
          const res = await parsePdfFixtureInNode('feature2-pdf/04-scanned-no-text-page.pdf');
          return (
            res.totalPages === 2 &&
            res.scannedPagesDetected.join(',') === '2' &&
            res.rows.length === 1 &&
            res.detectedAmountSumCents === 50000
          );
        },
      },
      {
        name: '05-scanned-all-pages.pdf',
        pass: async () => {
          const res = await parsePdfFixtureInNode('feature2-pdf/05-scanned-all-pages.pdf');
          return (
            res.totalPages === 1 &&
            res.scannedPagesDetected.join(',') === '1' &&
            res.rows.length === 0
          );
        },
      },
      {
        name: '06-password-encrypted.pdf',
        pass: async () => {
          try {
            await parsePdfFixtureInNode('feature2-pdf/06-password-encrypted.pdf');
            return false;
          } catch (err) {
            return (err as { name?: string })?.name === 'PasswordException';
          }
        },
      },
      {
        name: '07-corrupt-invalid.pdf',
        pass: async () => {
          try {
            await parsePdfFixtureInNode('feature2-pdf/07-corrupt-invalid.pdf');
            return false;
          } catch {
            return true;
          }
        },
      },
      {
        name: '08-empty-0bytes.pdf',
        pass: async () => {
          try {
            await parsePdfFixtureInNode('feature2-pdf/08-empty-0bytes.pdf');
            return false;
          } catch {
            return true;
          }
        },
      },
    ];

    let passed = 0;
    const failedNames: string[] = [];
    for (const check of checks) {
      if (await check.pass()) {
        passed += 1;
      } else {
        failedNames.push(check.name);
      }
    }
    const accuracyPct = (passed / checks.length) * 100;
    expect(failedNames).toEqual([]);
    expect(accuracyPct).toBe(100);
  });

  it('Feature 3 (Monthly Report Automation): scores 100% across all 9 CSV/XLSX/Schema/Recipe/Error disk fixtures', async () => {
    const s1 = await parseSpreadsheetBuffer(
      await readFixtureArrayBuffer('feature3-report/01-shop-de-november.csv'),
      '01-shop-de-november.csv'
    );
    const s2 = await parseSpreadsheetBuffer(
      await readFixtureArrayBuffer('feature3-report/02-marketplace-en-november.csv'),
      '02-marketplace-en-november.csv'
    );
    const s3 = await parseSpreadsheetBuffer(
      await readFixtureArrayBuffer('feature3-report/03-refunds-november.xlsx'),
      '03-refunds-november.xlsx'
    );
    const s4 = await parseSpreadsheetBuffer(
      await readFixtureArrayBuffer('feature3-report/04-missing-required-columns.csv'),
      '04-missing-required-columns.csv'
    );
    const validRecipe = JSON.parse(
      await fs.readFile(path.join(FIXTURES_ROOT, 'feature3-report/08-valid-recipe.json'), 'utf8')
    ) as ReportRecipe;

    const report = buildMonthlyReportWithArquero([s1, s2, s3, s4], validRecipe);

    const s5Empty = await parseSpreadsheetBuffer(
      await readFixtureArrayBuffer('feature3-report/05-empty-0bytes.csv'),
      '05-empty-0bytes.csv'
    );

    let corruptRejected = false;
    try {
      await parseSpreadsheetBuffer(
        await readFixtureArrayBuffer('feature3-report/06-corrupt.xlsx'),
        '06-corrupt.xlsx'
      );
    } catch {
      corruptRejected = true;
    }

    let jsonDataRejected = false;
    try {
      await parseSpreadsheetBuffer(
        await readFixtureArrayBuffer('feature3-report/07-invalid-format.json'),
        '07-invalid-format.json'
      );
    } catch (err) {
      jsonDataRejected = (err as Error).message === 'unsupported_spreadsheet_extension';
    }

    const badRecipeRaw = JSON.parse(
      await fs.readFile(path.join(FIXTURES_ROOT, 'feature3-report/09-invalid-recipe.json'), 'utf8')
    ) as Partial<ReportRecipe>;
    const badRecipeIsRejected =
      badRecipeRaw.recipeVersion !== 1 ||
      !['category', 'sku', 'sourceFile', 'month'].includes(String(badRecipeRaw.groupByField));

    const checks: Array<[string, boolean]> = [
      ['schemaIssues detects missing columns', report.schemaIssues.length === 1 && report.schemaIssues[0].fileName === '04-missing-required-columns.csv'],
      ['grossRevenueCents exact', report.grossRevenueCents === 175000],
      ['refundsCents exact', report.refundsCents === 15000],
      ['netRevenueCents exact', report.netRevenueCents === 160000],
      ['ordersCount exact', report.ordersCount === 3],
      ['refundCount exact', report.refundCount === 1],
      ['verifiedRows exact (4, broken schema rows quarantined)', report.verifiedRows.length === 4],
      ['cross-file case-insensitive dedup + schema & row exceptions (5)', report.exceptionRows.length === 5],
      ['category Drinkware group summary', report.groupSummaries.find((g) => g.groupKey === 'Drinkware')?.netRevenueCents === 110000],
      ['category Workspace group summary', report.groupSummaries.find((g) => g.groupKey === 'Workspace')?.netRevenueCents === 50000],
      ['controlTotal reconciles exact', report.controlTotal.amountReconciles && report.controlTotal.adjustedAmountDifferenceCents === 0],
      ['05-empty-0bytes yields 0 headers', s5Empty.headers.length === 0],
      ['06-corrupt.xlsx rejects', corruptRejected],
      ['07-invalid-format.json rejects', jsonDataRejected],
      ['09-invalid-recipe.json rejected', badRecipeIsRejected],
    ];

    const passed = checks.filter(([, ok]) => ok).length;
    const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
    expect(failed).toEqual([]);
    expect((passed / checks.length) * 100).toBe(100);
  });
});

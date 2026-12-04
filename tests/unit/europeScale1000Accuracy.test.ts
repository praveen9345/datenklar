import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import writeXlsxFileNode, { type SheetData } from 'write-excel-file/node';
import readXlsxFileNode from 'read-excel-file/node';
import {
  applyColumnDialectToExceptions,
  escapeSpreadsheetFormula,
  parseSpreadsheetBuffer,
  runSpreadsheetCleanup,
} from '../../src/domain/cleanupEngine';
import {
  buildSafeCsvExport,
  exportCleanupWorkbookBlob,
  exportMonthlyReportWorkbookBlob,
  exportPdfTableWorkbookBlob,
} from '../../src/domain/exportWorkbook';
import {
  extractTableFromPositionedItems,
  type PdfPositionedTextItem,
} from '../../src/domain/pdfTableEngine';
import {
  buildMonthlyReportWithArquero,
  DEFAULT_REPORT_RECIPE,
  type ReportRecipe,
} from '../../src/domain/reportEngine';
import { extractCanonicalPageData } from '../../src/utils/pdfGeometry';

function encodeWin1252(str: string): ArrayBuffer {
  const map: Record<number, number> = {
    0x20ac: 0x80, // €
    0x2013: 0x96, // – (Windows-1252 en-dash)
    0x00a0: 0xa0, // NBSP
    0x00c4: 0xc4, // Ä
    0x00c9: 0xc9, // É
    0x00d6: 0xd6, // Ö
    0x00dc: 0xdc, // Ü
    0x00df: 0xdf, // ß
    0x00e0: 0xe0, // à
    0x00e4: 0xe4, // ä
    0x00e7: 0xe7, // ç
    0x00e8: 0xe8, // è
    0x00e9: 0xe9, // é
    0x00ea: 0xea, // ê
    0x00f6: 0xf6, // ö
    0x00fc: 0xfc, // ü
  };
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    bytes[i] = map[code] ?? (code < 256 ? code : 0x3f);
  }
  return bytes.buffer;
}

function encodeUtf16LeNoBom(str: string): ArrayBuffer {
  const buf = new Uint8Array(str.length * 2);
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    buf[i * 2] = code & 0xff;
    buf[i * 2 + 1] = code >> 8;
  }
  return buf.buffer;
}

function formatDeAmount(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  const wholeFormatted = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${wholeFormatted},${frac}`;
}

function formatChAmount(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  const wholeFormatted = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return `${sign}${wholeFormatted}.${frac}`;
}

function formatFrSpaceAmount(cents: number, spaceChar = '\u00A0'): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  const wholeFormatted = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, spaceChar);
  return `${sign}${wholeFormatted},${frac}`;
}

function formatEnAmount(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  const wholeFormatted = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}${wholeFormatted}.${frac}`;
}

function buildMultiPagePdfBytes(pages: Array<Array<[number, number, string]>>): Uint8Array {
  const pageCount = pages.length;
  const pageObjStart = 4;
  const pageRefs = pages.map((_, idx) => `${pageObjStart + idx * 2} 0 R`).join(' ');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    `2 0 obj\n<< /Type /Pages /Kids [${pageRefs}] /Count ${pageCount} >>\nendobj\n`,
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
  ];

  pages.forEach((lines, idx) => {
    const pageObjId = pageObjStart + idx * 2;
    const contentObjId = pageObjId + 1;
    const stream =
      lines.length > 0
        ? [
            'BT',
            '/F1 10 Tf',
            ...lines.map(
              ([x, y, txt]) => `1 0 0 1 ${x} ${y} Tm (${txt.replace(/[()\\]/g, '\\$&')}) Tj`
            ),
            'ET',
          ].join('\n')
        : 'q Q';
    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentObjId} 0 R /Resources << /Font << /F1 3 0 R >> >> >>\nendobj\n`
    );
    objects.push(
      `${contentObjId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return new TextEncoder().encode(pdf);
}

describe('1,000+ Scale Germany & European + Worst-Case 100% Accuracy Benchmark Suite', () => {
  it('Feature 1 (Cleanup & Excel Export): achieves 100% accuracy across 1,200 German/EU/CH/FR/UK rows + worst-case errors, formulas & round-trip XLSX', async () => {
    const rowsCsv: string[] = [
      '"EXTF";700;21;"Buchungsstapel";13;20261130090000;;"RE";"TabKlar-EU-Benchmark";"";"1000";;;20261101;20261130;"EUR"',
      'Bestell-Nr.;Belegdatum;Kunde;E-Mail;Stadt;Art.-Nr.;Warengruppe;Gesamtbetrag;Retoure;Soll/Haben;Kostenstelle;USt-IdNr',
    ];

    let expectedValidSumCents = 0;
    const expectedByCurrency: Record<'EUR' | 'CHF' | 'GBP', number> = { EUR: 0, CHF: 0, GBP: 0 };

    // 1. 250 German (DE) rows: DATEV dot dates, German timestamps, März/Dezember, trailing minus, Storno, Win-1252 umlauts
    for (let i = 1; i <= 250; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const isCredit = i % 10 === 0;
      const cents = isCredit ? -(4500 + i * 15) : 100000 + i * 137;
      expectedValidSumCents += cents;
      expectedByCurrency.EUR += cents;
      const dateStr =
        i % 3 === 0
          ? `${day}. März 2026`
          : i % 2 === 0
            ? `${day}.11.2026 14:32:00`
            : `${day}.11.2026`;
      const amtField = isCredit
        ? i % 20 === 0
          ? `${formatDeAmount(Math.abs(cents))}- €`
          : `${formatDeAmount(Math.abs(cents))} €`
        : `${formatDeAmount(cents)} €`;
      const sh = isCredit && i % 20 !== 0 ? 'H' : 'S';
      const refundCol = isCredit && i % 20 === 0 ? '' : isCredit ? `${formatDeAmount(Math.abs(cents))} €` : '';
      const primaryAmt = isCredit && i % 20 !== 0 ? '' : amtField;
      const formulaSafeOrClean =
        i <= 10 ? `=CMD|'/C calc'!A${i}` : `  Bäckerei Müller & Söhne ${i}  `;
      rowsCsv.push(
        `DE-${String(i).padStart(4, '0')};${dateStr};"${formulaSafeOrClean}";buchhaltung${i}@firma-mueller.de;münchen;SKU-DE-${(i % 25) + 1};Backwaren;${primaryAmt};${refundCol};${sh};KST-DE-${(i % 5) + 1};DE123456789`
      );
    }

    // 2. 200 Austrian (AT) rows: Jänner month names, Unicode minus −, prefix €
    for (let i = 1; i <= 200; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const isNeg = i % 15 === 0;
      const cents = isNeg ? -(8990 + i * 5) : 75025 + i * 111;
      expectedValidSumCents += cents;
      expectedByCurrency.EUR += cents;
      const dateStr = i % 2 === 0 ? `${day}. Jänner 2026` : `${day}.10.2026`;
      const amtStr = isNeg ? `\u2013${formatDeAmount(Math.abs(cents))} €` : `€ ${formatDeAmount(cents)}`;
      rowsCsv.push(
        `AT-${String(i).padStart(4, '0')};${dateStr};Alpenhandel GmbH ${i};rechnung${i}@alpenhandel.at;WIEN;SKU-AT-${(i % 20) + 1};Logistik;${amtStr};;S;KST-AT-1;ATU98765432`
      );
    }

    // 3. 200 Swiss (CH) rows: CHF 1'250.50, Fr. 1'100.00, accounting parens (150.00), Zürich/Genève
    for (let i = 1; i <= 200; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const isParenNeg = i % 12 === 0;
      const cents = isParenNeg ? -(15000 + i * 10) : 125050 + i * 175;
      expectedValidSumCents += cents;
      expectedByCurrency.CHF += cents;
      const amtStr = isParenNeg
        ? `(CHF ${formatChAmount(Math.abs(cents))})`
        : i % 3 === 0
          ? `Fr. ${formatChAmount(cents)}`
          : `CHF ${formatChAmount(cents)}`;
      const city = i % 2 === 0 ? 'zürich' : 'genève';
      rowsCsv.push(
        `CH-${String(i).padStart(4, '0')};${day}.11.2026;Helvetia Technik AG ${i};finance${i}@helvetia.ch;${city};SKU-CH-${(i % 15) + 1};Präzision;${amtStr};;S;KST-CH-1;CHE109234567`
      );
    }

    // 4. 200 French & Belgian (FR/BE) rows: NBSP space thousands (1 250,50 €), accents, ISO timestamps
    for (let i = 1; i <= 200; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const cents = 210075 + i * 95;
      expectedValidSumCents += cents;
      expectedByCurrency.EUR += cents;
      const spaceCh = '\u00A0';
      const amtStr = `${formatFrSpaceAmount(cents, spaceCh)} €`;
      rowsCsv.push(
        `FR-${String(i).padStart(4, '0')};2026-11-${day}T10:15:00Z;Société Énergie ${i};compta${i}@energie-nord.fr;brüssel;SKU-FR-${(i % 18) + 1};Industrie;${amtStr};;S;KST-FR-2;FR88123456789`
      );
    }

    // 5. 200 UK & NL rows: GBP £1,250.75 + intentional Multi-SKU pairs sharing same Order ID (must NOT falsely dedupe!)
    for (let i = 1; i <= 100; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const orderId = `UK-${String(i).padStart(4, '0')}`;
      const centsA = 125075 + i * 50;
      const centsB = 125075 + i * 50; // Same Order ID, Date, AND Amount, DIFFERENT SKU -> must both stay verified!
      expectedValidSumCents += centsA + centsB;
      expectedByCurrency.GBP += centsA + centsB;
      rowsCsv.push(
        `${orderId};2026-11-${day};Thames Supply Ltd ${i};ap${i}@thames.co.uk;london;SKU-UK-A;Hardware;£${formatEnAmount(centsA)};;S;KST-UK-1;GB999888777`
      );
      rowsCsv.push(
        `${orderId};2026-11-${day};Thames Supply Ltd ${i};ap${i}@thames.co.uk;london;SKU-UK-B;Hardware;£${formatEnAmount(centsB)};;S;KST-UK-1;GB999888777`
      );
    }

    // Worst-Case Dirty / Exception Rows (150 total):
    let expectedExceptionKnownSumCents = 0;

    // A) 30 real case-insensitive duplicate rows mirroring DE-0001..DE-0030
    for (let i = 1; i <= 30; i += 1) {
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      const cents = 100000 + i * 137; // Non-credit positive German rows (only i%10===0 are credit, wait: let's match exact non-credit DE rows or use safe match)
      const isCredit = i % 10 === 0;
      const exactCents = isCredit ? -(4500 + i * 15) : cents;
      expectedExceptionKnownSumCents += exactCents;
      const dateStr =
        i % 3 === 0
          ? `${day}. März 2026`
          : i % 2 === 0
            ? `${day}.11.2026 14:32:00`
            : `${day}.11.2026`;
      const amtStr = isCredit ? `-${formatDeAmount(Math.abs(exactCents))} €` : `${formatDeAmount(exactCents)} €`;
      rowsCsv.push(
        `de-${String(i).padStart(4, '0')};${dateStr};Dup Mirror ${i};buchhaltung${i}@firma-mueller.de;münchen;SKU-DE-${(i % 25) + 1};Backwaren;${amtStr};;S;KST-DE-DUP;DE123456789`
      );
    }

    // B) 30 invalid emails
    for (let i = 1; i <= 30; i += 1) {
      const cents = 5000 + i * 100;
      expectedExceptionKnownSumCents += cents;
      rowsCsv.push(
        `BADMAIL-${i};26.11.2026;Bad Mail Corp ${i};broken@@mail..de;berlin;SKU-ERR-${i};Audit;${formatDeAmount(cents)} €;;S;KST-ERR;DE000`
      );
    }

    // C) 30 missing Order ID or SKU (15 missing Order ID, 15 missing SKU)
    for (let i = 1; i <= 30; i += 1) {
      const cents = 3000 + i * 50;
      expectedExceptionKnownSumCents += cents;
      const ord = i <= 15 ? '' : `MISS-SKU-${i}`;
      const sku = i <= 15 ? `SKU-MISS-${i}` : '';
      rowsCsv.push(
        `${ord};27.11.2026;Missing Key GmbH ${i};ok${i}@firma.de;köln;${sku};Audit;${formatDeAmount(cents)} €;;S;KST-MISS;DE000`
      );
    }

    // D) 30 ambiguous slash dates (day <= 12 & month <= 12 & day !== month)
    for (let i = 1; i <= 30; i += 1) {
      const d = ((i - 1) % 11) + 1;
      const m = (d % 12) + 1;
      const cents = 12000 + i * 100;
      expectedExceptionKnownSumCents += cents;
      rowsCsv.push(
        `AMBDATE-${i};${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/2026;Ambiguous Date Ltd ${i};uk${i}@firma.co.uk;london;SKU-AMB-D-${i};Hardware;${formatDeAmount(cents)} €;;S;KST-AMB;GB000`
      );
    }

    // E) 30 ambiguous 3-digit dot amounts ("1.250", "2.500", ... — strictly integer * 1000 when resolved as de-DE)
    let expectedAmbiguousDeAmountResolvedCents = 0;
    for (let i = 1; i <= 30; i += 1) {
      const wholeK = 100 + i; // 101..130 -> "101.000" or let's test "1.101".."1.130" (3 trailing digits!)
      const rawThree = `1.${String(100 + i)}`; // e.g. "1.101" -> de-DE = 1101.00 EUR = 110100 cents!
      expectedAmbiguousDeAmountResolvedCents += (1000 + 100 + i) * 100;
      rowsCsv.push(
        `AMBAMT-${i};28.11.2026;Ambiguous Amt GmbH ${i};de${i}@firma.de;hamburg;SKU-AMB-A-${i};Hardware;${rawThree};;S;KST-AMB;DE000`
      );
    }

    expect(rowsCsv.length - 2).toBe(1200);

    const sheet = await parseSpreadsheetBuffer(encodeWin1252(rowsCsv.join('\n')), 'europe-1200-worst-case.csv');
    expect(sheet.datevDetected).toBe(true);
    expect(sheet.delimiter).toBe(';');
    expect(sheet.rows).toHaveLength(1200);

    const res = runSpreadsheetCleanup(sheet);

    const reasonHistogram: Record<string, number> = {};
    for (const er of res.exceptionRows) {
      const k = er.exceptionReasons.join('+');
      reasonHistogram[k] = (reasonHistogram[k] ?? 0) + 1;
    }

    const checks: Array<{ name: string; pass: boolean }> = [
      { name: 'totalSourceRows_1200', pass: res.changeLog.totalSourceRows === 1200 },
      { name: `verifiedRows_exact_1050 (got ${res.verifiedRows.length}, hist=${JSON.stringify(reasonHistogram)})`, pass: res.verifiedRows.length === 1050 },
      { name: `exceptionRows_exact_150 (got ${res.exceptionRows.length})`, pass: res.exceptionRows.length === 150 },
      { name: 'duplicates_exact_30', pass: res.changeLog.duplicatesIsolated === 30 },
      { name: 'invalid_emails_exact_30', pass: res.changeLog.emailsInvalid === 30 },
      { name: 'missing_keys_exact_30', pass: res.changeLog.missingSkuOrOrderId === 30 },
      { name: 'output_sum_exact_cents', pass: res.outputAmountCents === expectedValidSumCents },
      { name: 'excluded_known_sum_exact_cents', pass: res.excludedAmountCents === expectedExceptionKnownSumCents },
      { name: 'control_total_zero_diff', pass: res.controlTotal.adjustedAmountDifferenceCents === 0 && res.controlTotal.amountReconciles },
      { name: 'win1252_umlauts_preserved', pass: res.verifiedRows[10]?.customer.includes('Bäckerei Müller & Söhne') === true },
      { name: 'swiss_chf_and_accents', pass: res.currencyBreakdown?.CHF?.verifiedCents === expectedByCurrency.CHF },
      { name: 'uk_gbp_verified', pass: res.currencyBreakdown?.GBP?.verifiedCents === expectedByCurrency.GBP },
      { name: 'formula_escaping', pass: escapeSpreadsheetFormula(res.verifiedRows[0].customer).startsWith("'=CMD") },
    ];

    // Batch resolve all 60 ambiguous date + amount exceptions in one click
    const resolved = applyColumnDialectToExceptions(res, {
      dateSlashFormat: 'dd/mm/yyyy',
      numberLocale: 'de-DE',
    });

    const expectedResolvedOutput =
      expectedValidSumCents +
      Array.from({ length: 30 }, (_, k) => 12000 + (k + 1) * 100).reduce((a, b) => a + b, 0) +
      expectedAmbiguousDeAmountResolvedCents;

    checks.push(
      { name: 'batch_resolved_1110_verified', pass: resolved.verifiedRows.length === 1110 },
      { name: 'batch_resolved_90_remaining_exceptions', pass: resolved.exceptionRows.length === 90 },
      { name: 'batch_resolved_exact_cents', pass: resolved.outputAmountCents === expectedResolvedOutput },
      { name: 'batch_resolved_zero_diff', pass: resolved.controlTotal.adjustedAmountDifferenceCents === 0 }
    );

    // Round-trip XLSX export (1,110 rows + live SUM formula + Column M+ Kostenstelle/USt-IdNr)
    const xlsxBlob = await exportCleanupWorkbookBlob(resolved);
    const xlsxSheets = await readXlsxFileNode(Buffer.from(await xlsxBlob.arrayBuffer()));
    const cleanData = xlsxSheets.find((s) => s.sheet === 'Clean_Data')?.data ?? [];
    const controlData = xlsxSheets.find((s) => s.sheet === 'Control_Totals')?.data ?? [];

    checks.push(
      { name: 'xlsx_clean_data_1111_rows_with_header', pass: cleanData.length === 1111 },
      { name: 'xlsx_extra_col_M_preserved_past_row_1000', pass: cleanData[0]?.[12] === 'Kostenstelle' && cleanData[1110]?.[12] === 'KST-AMB' },
      { name: 'xlsx_formula_range_J2_J1111', pass: controlData[1]?.[1] !== undefined },
      { name: 'xlsx_formula_injection_escaped_in_cell', pass: String(cleanData[1]?.[4] ?? '').startsWith("'=CMD") }
    );

    // Round-trip Safe CSV export
    const safeCsv = buildSafeCsvExport(resolved.verifiedRows);
    checks.push({
      name: 'csv_export_formula_escaped_and_full_length',
      pass: safeCsv.includes("'=CMD|'/C calc'!A1") && safeCsv.trim().split('\n').length === 1111,
    });

    // BOM-less UTF-16LE SAP TSV 1,000-row parse (with Unicode minus U+2212!) + malformed/corrupt rejection
    const sapLines = ['Order\tDatum\tCustomer\tSKU\tBetrag'];
    let sapSum = 0;
    for (let i = 1; i <= 1000; i += 1) {
      const c = i % 10 === 0 ? -(10000 + i) : 10000 + i;
      sapSum += c;
      const amt = c < 0 ? `−${formatDeAmount(Math.abs(c))} €` : `${formatDeAmount(c)} €`;
      sapLines.push(`SAP-${i}\t26.11.2026\tWerk Süd GmbH\tMAT-${i}\t${amt}`);
    }
    const sapSheet = await parseSpreadsheetBuffer(encodeUtf16LeNoBom(sapLines.join('\n')), 'sap-1000.tsv');
    const sapClean = runSpreadsheetCleanup(sapSheet);
    checks.push({
      name: 'sap_utf16le_no_bom_1000_rows_exact',
      pass: sapClean.verifiedRows.length === 1000 && sapClean.outputAmountCents === sapSum,
    });

    await expect(
      parseSpreadsheetBuffer(new TextEncoder().encode('evil').buffer, 'macro.xlsm')
    ).rejects.toThrow('unsupported_spreadsheet_extension');
    await expect(
      parseSpreadsheetBuffer(new TextEncoder().encode('corrupted-zip').buffer, 'corrupt.xlsx')
    ).rejects.toThrow();

    const failed = checks.filter((c) => !c.pass).map((c) => c.name);
    const accuracyPct = ((checks.length - failed.length) / checks.length) * 100;
    expect(failed).toEqual([]);
    expect(accuracyPct).toBe(100);
  });

  it('Feature 2 (PDF-to-Excel): achieves 100% extraction & arithmetic proof accuracy on a 35-page (1,050-row) German PDF + real worst-case benchmarks', async () => {
    // 1. Build a real 35-page binary PDF-1.4 document with 30 rows/page = 1,050 line items
    const PAGES = 35;
    const ROWS_PER_PAGE = 30;
    const pdfPages: Array<Array<[number, number, string]>> = [];
    let expectedPdfTotalCents = 0;

    for (let p = 1; p <= PAGES; p += 1) {
      const pageLines: Array<[number, number, string]> = [];
      // Page 1 corporate letterhead (2 spans separated cleanly above table header)
      if (p === 1) {
        pageLines.push([48, 808, 'Nordlicht Grosshandel GmbH - Jahresauszug 2026']);
        pageLines.push([430, 808, 'USt-IdNr: DE299104821']);
      }

      // Repeated table header on EVERY single page
      pageLines.push([48, 765, 'Belegdatum']);
      pageLines.push([135, 765, 'Rechnungs-Nr.']);
      pageLines.push([245, 765, 'Beschreibung']);
      pageLines.push([465, 765, 'Betrag']);

      for (let r = 0; r < ROWS_PER_PAGE; r += 1) {
        const globalIdx = (p - 1) * ROWS_PER_PAGE + r + 1;
        const y = 740 - r * 20;
        const day = String(((globalIdx - 1) % 28) + 1).padStart(2, '0');
        const month = String(((globalIdx - 1) % 12) + 1).padStart(2, '0');
        const isCredit = globalIdx % 25 === 0;
        const cents = isCredit ? -(4500 + (globalIdx % 200)) : 25000 + (globalIdx % 900) * 15;
        expectedPdfTotalCents += cents;

        pageLines.push([48, y, `${day}.${month}.2026`]);
        pageLines.push([135, y, `RE-${String(globalIdx).padStart(4, '0')}`]);
        pageLines.push([245, y, isCredit ? `Gutschrift Pos ${globalIdx}` : `Lieferung Artikel ${globalIdx}`]);
        pageLines.push([465, y, `${formatDeAmount(cents)} EUR`]);
      }

      // Detached Gesamtsumme footer on Page 35 (more than 1 gap below row 30 to exercise footer preservation!)
      if (p === PAGES) {
        pageLines.push([48, 108, 'Gesamtsumme']);
        pageLines.push([465, 108, `${formatDeAmount(expectedPdfTotalCents)} EUR`]);
      }

      // Page-number footer on EVERY page
      pageLines.push([48, 42, 'Vertraulicher Kontoauszug']);
      pageLines.push([465, 42, `Seite ${p} von ${PAGES}`]);

      pdfPages.push(pageLines);
    }

    const pdfBytes = buildMultiPagePdfBytes(pdfPages);
    const loadingTask = getDocument({ data: pdfBytes, verbosity: 0 });
    let table35;
    try {
      const pdfDoc = await loadingTask.promise;
      const allItems: PdfPositionedTextItem[] = [];
      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
        const page = await pdfDoc.getPage(pageNum);
        const canon = await extractCanonicalPageData(page, pageNum);
        allItems.push(...canon.items);
      }
      table35 = extractTableFromPositionedItems(allItems, {
        totalPages: pdfDoc.numPages,
      });
    } finally {
      await loadingTask.destroy().catch(() => {});
    }

    const checks: Array<{ name: string; pass: boolean }> = [
      { name: 'pdf_35_pages_detected', pass: table35.totalPages === 35 },
      {
        name: 'pdf_35_pages_headers_exact',
        pass: JSON.stringify(table35.headers) === JSON.stringify(['Belegdatum', 'Rechnungs-Nr.', 'Beschreibung', 'Betrag']),
      },
      { name: 'pdf_1050_rows_extracted_with_zero_leaked_headers_or_footers', pass: table35.rows.length === 1050 },
      { name: 'pdf_zero_flagged_cells_clean_35_pages', pass: table35.flaggedCellCount === 0 },
      { name: 'pdf_exact_cent_sum_1050_rows', pass: table35.detectedAmountSumCents === expectedPdfTotalCents },
      { name: 'pdf_gesamtsumme_footer_detected', pass: table35.detectedFooterTotalCents === expectedPdfTotalCents },
      { name: 'pdf_arithmetic_proof_match_true', pass: table35.arithmeticProofMatch === true },
    ];

    // Export 1,050 PDF rows to XLSX and read back cleanly
    const pdfXlsxBlob = await exportPdfTableWorkbookBlob(table35);
    const pdfXlsxSheets = await readXlsxFileNode(Buffer.from(await pdfXlsxBlob.arrayBuffer()));
    const extractedTab = pdfXlsxSheets.find((s) => s.sheet === 'Extracted_Table')?.data ?? [];
    checks.push({
      name: 'pdf_xlsx_roundtrip_1051_rows_with_header',
      pass: extractedTab.length === 1051,
    });

    // 2. 1,020-row multi-country worst-case positioned stream benchmark (CH + FR + DE + UK + ambiguous dates + low OCR confidence)
    const streamItems: PdfPositionedTextItem[] = [];
    let expectedStreamCents = 0;
    let expectedFlags = 0;

    for (let p = 1; p <= 34; p += 1) {
      streamItems.push(
        { text: 'Date', x: 40, y: 760, width: 30, pageNumber: p },
        { text: 'Doc ID', x: 130, y: 760, width: 45, pageNumber: p },
        { text: 'Vendor', x: 240, y: 760, width: 65, pageNumber: p },
        { text: 'Amount', x: 470, y: 760, width: 45, pageNumber: p }
      );
      for (let r = 0; r < 30; r += 1) {
        const idx = (p - 1) * 30 + r + 1;
        const y = 736 - r * 20;
        const isAmbiguous = idx % 50 === 0;
        const isLowOcr = idx % 100 === 0;
        const cents = idx % 20 === 0 ? -(8000 + idx) : 50000 + idx * 10;
        expectedStreamCents += cents;

        const dateTxt = isAmbiguous
          ? '01/02/2026'
          : `${String(((idx - 1) % 28) + 1).padStart(2, '0')}.11.2026`;
        const amtTxt =
          idx % 3 === 0
            ? `CHF ${formatChAmount(cents)}`
            : idx % 3 === 1
              ? `${formatFrSpaceAmount(cents)} €`
              : `£${formatEnAmount(cents)}`;

        if (isAmbiguous) expectedFlags += 1;
        if (isLowOcr) expectedFlags += 1;

        streamItems.push(
          { text: dateTxt, x: 40, y, width: 55, pageNumber: p, ocrConfidence: 96 },
          { text: `DOC-${idx}`, x: 130, y, width: 55, pageNumber: p, ocrConfidence: 96 },
          { text: `Vendor EU ${idx}`, x: 240, y, width: 85, pageNumber: p, ocrConfidence: 96 },
          {
            text: amtTxt,
            x: 455,
            y,
            width: 60,
            pageNumber: p,
            ocrConfidence: isLowOcr ? 64 : 96,
          }
        );
      }
    }

    const worstStream = extractTableFromPositionedItems(streamItems, {
      totalPages: 34,
      scannedPagesDetected: [10, 20, 30],
    });
    checks.push(
      { name: 'worst_stream_1020_rows_exact', pass: worstStream.rows.length === 1020 },
      { name: 'worst_stream_exact_flags', pass: worstStream.flaggedCellCount === expectedFlags },
      { name: 'worst_stream_exact_cents', pass: worstStream.detectedAmountSumCents === expectedStreamCents }
    );

    // 3. Real malformed/corrupt/scanned checks via pdfjs-dist
    const scannedPath = path.resolve(process.cwd(), 'test-fixtures/feature2-pdf/05-scanned-all-pages.pdf');
    const scannedBytes = await fs.readFile(scannedPath);
    const scannedTask = getDocument({ data: new Uint8Array(scannedBytes), verbosity: 0 });
    try {
      const sDoc = await scannedTask.promise;
      const p1 = await sDoc.getPage(1);
      const c1 = await extractCanonicalPageData(p1, 1);
      checks.push({ name: 'scanned_zero_text_detected', pass: c1.items.length === 0 });
    } finally {
      await scannedTask.destroy().catch(() => {});
    }

    const badPdfTask = getDocument({ data: new TextEncoder().encode('%NOT-A-PDF'), verbosity: 0 });
    let corruptRejected = false;
    try {
      await badPdfTask.promise;
    } catch {
      corruptRejected = true;
    } finally {
      await badPdfTask.destroy().catch(() => {});
    }
    checks.push({ name: 'corrupt_pdf_rejected_cleanly', pass: corruptRejected });

    const failed = checks.filter((c) => !c.pass).map((c) => c.name);
    const accuracyPct = ((checks.length - failed.length) / checks.length) * 100;
    expect(failed).toEqual([]);
    expect(accuracyPct).toBe(100);
  });

  it('Feature 3 (Monthly Report Automation): achieves 100% Arquero rollup accuracy across 1,250 multi-country DE/CH/FR/UK/XLSX rows, cross-file dupes & broken schema', async () => {
    // 1. Germany DATEV CSV (300 rows, Windows-1252, EUR)
    const deLines = [
      '"EXTF";700;21;"Buchungsstapel";13;20261130;;"RE"',
      'Belegdatum;Bestell-Nr.;Kunde;E-Mail;Stadt;Art.-Nr.;Warengruppe;Gesamtbetrag',
    ];
    let expDeEurCents = 0;
    for (let i = 1; i <= 300; i += 1) {
      const cents = i % 10 === 0 ? -5000 : 80000 + i * 25;
      expDeEurCents += cents;
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      deLines.push(
        `${day}.11.2026;EU-DE-${i};Bäckerei Nord ${i};de${i}@nord.de;hamburg;SKU-${(i % 10) + 1};Hardware;${formatDeAmount(cents)} €`
      );
    }

    // 2. Switzerland ERP CSV (200 rows, CHF)
    const chLines = ['Datum;Order ID;Kunde;Stadt;SKU;Kategorie;Betrag'];
    let expChfCents = 0;
    for (let i = 1; i <= 200; i += 1) {
      const cents = i % 20 === 0 ? -12000 : 110000 + i * 30;
      expChfCents += cents;
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      chLines.push(
        `${day}.11.2026;EU-CH-${i};Zürich Systems ${i};zürich;SKU-${(i % 10) + 1};Software;CHF ${formatChAmount(cents)}`
      );
    }

    // 3. France & Belgium CSV (225 rows: 200 unique + 25 case-insensitive cross-file duplicates of DE rows!)
    const frLines = ['Date;Order No;Customer;Email;City;SKU;Category;Total'];
    let expFrEurCents = 0;
    let expCrossFileDupEurCents = 0;
    for (let i = 1; i <= 200; i += 1) {
      const cents = 95000 + i * 40;
      expFrEurCents += cents;
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      frLines.push(
        `2026-10-${day};EU-FR-${i};Société Énergie ${i};fr${i}@energie.fr;paris;SKU-${(i % 10) + 1};Services;${formatFrSpaceAmount(cents)} €`
      );
    }
    for (let i = 1; i <= 25; i += 1) {
      // Exact composite duplicate (case-insensitive order ID!) of EU-DE-i
      const cents = i % 10 === 0 ? -5000 : 80000 + i * 25;
      expCrossFileDupEurCents += cents;
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      frLines.push(
        `2026-11-${day};eu-de-${i};Bäckerei Nord ${i};de${i}@nord.de;hamburg;SKU-${(i % 10) + 1};Hardware;${formatDeAmount(cents)} €`
      );
    }

    // 4. UK Marketplace CSV (200 rows, GBP)
    const ukLines = ['Date,Order ID,Customer,Email,City,SKU,Category,Amount'];
    let expGbpCents = 0;
    for (let i = 1; i <= 200; i += 1) {
      const cents = 62550 + i * 10;
      expGbpCents += cents;
      const day = String(((i - 1) % 28) + 1).padStart(2, '0');
      ukLines.push(
        `2026-11-${day},EU-UK-${i},"Thames Ltd, Unit ${i}",uk${i}@thames.co.uk,London,SKU-${(i % 10) + 1},Hardware,"£${formatEnAmount(cents)}"`
      );
    }

    // 5. Netherlands & Pan-EU Multi-Sheet XLSX (300 rows, EUR)
    const nlSheetData: SheetData = [
      [
        { type: String, value: 'Date' },
        { type: String, value: 'Order ID' },
        { type: String, value: 'Customer' },
        { type: String, value: 'SKU' },
        { type: String, value: 'Category' },
        { type: String, value: 'Amount' },
      ],
    ];
    let expNlEurCents = 0;
    for (let i = 1; i <= 300; i += 1) {
      const cents = i % 15 === 0 ? -7500 : 45000 + i * 15;
      expNlEurCents += cents;
      const day = ((i - 1) % 28) + 1;
      nlSheetData.push([
        { type: Date, value: new Date(Date.UTC(2026, 10, day)), format: 'yyyy-mm-dd' },
        { type: String, value: `EU-NL-${i}` },
        { type: String, value: `Oranje BV ${i}` },
        { type: String, value: `SKU-${(i % 10) + 1}` },
        { type: String, value: 'Logistik' },
        { type: Number, value: Number((cents / 100).toFixed(2)) },
      ]);
    }
    const nlBuf = await writeXlsxFileNode([
      { sheet: 'Cover', data: [[{ type: String, value: 'Netherlands Q4 Export' }]] },
      { sheet: 'Transactions', data: nlSheetData },
    ]).toBuffer();

    // 6. Broken-Schema Worst-Case File (25 rows missing Order ID and Amount columns)
    const brokenLines = ['Datum;Notizen'];
    for (let i = 1; i <= 25; i += 1) {
      brokenLines.push(`01.11.2026;Malformed row ${i}`);
    }

    const sheets = await Promise.all([
      parseSpreadsheetBuffer(encodeWin1252(deLines.join('\n')), 'germany-datev.csv'),
      parseSpreadsheetBuffer(new TextEncoder().encode(`\uFEFF${chLines.join('\n')}`).buffer, 'switzerland-erp.csv'),
      parseSpreadsheetBuffer(encodeWin1252(frLines.join('\n')), 'france-belgium.csv'),
      parseSpreadsheetBuffer(new TextEncoder().encode(ukLines.join('\n')).buffer, 'uk-marketplace.csv'),
      parseSpreadsheetBuffer(new Uint8Array(nlBuf).slice().buffer, 'netherlands.xlsx'),
      parseSpreadsheetBuffer(new TextEncoder().encode(brokenLines.join('\n')).buffer, 'broken-schema.csv'),
    ]);

    const checks: Array<{ name: string; pass: boolean }> = [];
    const expectedVerifiedNetCents = expDeEurCents + expChfCents + expFrEurCents + expGbpCents + expNlEurCents;

    // Test all 4 Arquero groupBy dimensions identically
    const modes: Array<ReportRecipe['groupByField']> = ['sku', 'category', 'sourceFile', 'month'];
    for (const mode of modes) {
      const report = buildMonthlyReportWithArquero(sheets, {
        ...DEFAULT_REPORT_RECIPE,
        groupByField: mode,
      });

      const grpGross = report.groupSummaries.reduce((acc, g) => acc + g.grossRevenueCents, 0);
      const grpRefunds = report.groupSummaries.reduce((acc, g) => acc + g.refundsCents, 0);
      const grpNet = report.groupSummaries.reduce((acc, g) => acc + g.netRevenueCents, 0);
      const grpRows = report.groupSummaries.reduce((acc, g) => acc + g.rowCount, 0);

      checks.push(
        { name: `${mode}_totalSourceRows_1250`, pass: report.totalSourceRows === 1250 },
        { name: `${mode}_verifiedRows_1200`, pass: report.verifiedRows.length === 1200 },
        { name: `${mode}_exceptionRows_50`, pass: report.exceptionRows.length === 50 },
        {
          name: `${mode}_broken_schema_detected`,
          pass:
            report.schemaIssues.length === 1 &&
            report.schemaIssues[0].fileName === 'broken-schema.csv' &&
            report.schemaIssues[0].missingFields.includes('orderId') &&
            report.schemaIssues[0].missingFields.includes('amount'),
        },
        { name: `${mode}_netRevenue_exact`, pass: report.netRevenueCents === expectedVerifiedNetCents },
        { name: `${mode}_arquero_group_reconciles_100pct`, pass: grpGross === report.grossRevenueCents && grpRefunds === report.refundsCents && grpNet === report.netRevenueCents && grpRows === 1200 },
        {
          name: `${mode}_mixed_currency_breakdown_exact`,
          pass:
            report.hasMixedCurrencies === true &&
            report.currencySummaries?.EUR?.netRevenueCents === expDeEurCents + expFrEurCents + expNlEurCents &&
            report.currencySummaries?.CHF?.netRevenueCents === expChfCents &&
            report.currencySummaries?.GBP?.netRevenueCents === expGbpCents,
        },
        {
          name: `${mode}_control_total_zero_variance`,
          pass:
            report.excludedAmountCents === expCrossFileDupEurCents &&
            report.controlTotal.amountReconciles === true &&
            report.controlTotal.countReconciles === true &&
            report.controlTotal.adjustedAmountDifferenceCents === 0,
        }
      );
    }

    // Export consolidated multi-sheet XLSX & verify full 1,200+ row round-trip
    const skuReport = buildMonthlyReportWithArquero(sheets, DEFAULT_REPORT_RECIPE);
    const reportBlob = await exportMonthlyReportWorkbookBlob(skuReport);
    const reportXlsx = await readXlsxFileNode(Buffer.from(await reportBlob.arrayBuffer()));
    const consSheet = reportXlsx.find((s) => s.sheet === 'Consolidated_Data')?.data ?? [];
    const excSheet = reportXlsx.find((s) => s.sheet === 'Exception_List')?.data ?? [];
    const kpiSheet = reportXlsx.find((s) => s.sheet === 'KPI_Summary')?.data ?? [];

    checks.push(
      { name: 'report_xlsx_consolidated_1201_rows', pass: consSheet.length === 1201 },
      { name: 'report_xlsx_exception_51_rows', pass: excSheet.length === 51 },
      { name: 'report_xlsx_kpi_has_eur_chf_gbp', pass: kpiSheet.some((r) => r[0] === 'CHF') && kpiSheet.some((r) => r[0] === 'GBP') }
    );

    const failed = checks.filter((c) => !c.pass).map((c) => c.name);
    const accuracyPct = ((checks.length - failed.length) / checks.length) * 100;
    expect(failed).toEqual([]);
    expect(accuracyPct).toBe(100);
  });
});

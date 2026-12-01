import fs from 'node:fs/promises';
import path from 'node:path';
import writeXlsxFileNode, { type SheetData } from 'write-excel-file/node';

const ROOT = path.resolve(process.cwd(), 'test-fixtures');

function encodeWin1252(str: string): Uint8Array {
  const map: Record<number, number> = {
    0x20ac: 0x80, // €
    0x00e4: 0xe4, // ä
    0x00f6: 0xf6, // ö
    0x00fc: 0xfc, // ü
    0x00c4: 0xc4, // Ä
    0x00d6: 0xd6, // Ö
    0x00dc: 0xdc, // Ü
    0x00df: 0xdf, // ß
  };
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    bytes[i] = map[code] ?? (code < 256 ? code : 0x3f);
  }
  return bytes;
}

function escapePdfText(text: string): string {
  return text.replace(/[()\\]/g, '\\$&');
}

function buildSyntheticPdf(
  pages: Array<Array<[number, number, string]>>,
  options?: { encrypted?: boolean }
): Uint8Array {
  const pageCount = pages.length;
  const pageObjStart = 4; // 1=Catalog, 2=Pages, 3=Helvetica Font
  const pageRefs = pages.map((_, idx) => `${pageObjStart + idx * 2} 0 R`).join(' ');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    `2 0 obj\n<< /Type /Pages /Kids [${pageRefs}] /Count ${pageCount} >>\nendobj\n`,
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  pages.forEach((lines, idx) => {
    const pageObjId = pageObjStart + idx * 2;
    const contentObjId = pageObjId + 1;
    const stream =
      lines.length > 0
        ? [
            'BT',
            '/F1 10 Tf',
            ...lines.map(([x, y, txt]) => `1 0 0 1 ${x} ${y} Tm (${escapePdfText(txt)}) Tj`),
            'ET',
          ].join('\n')
        : 'q Q';
    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentObjId} 0 R /Resources << /Font << /F1 3 0 R >> >> >>\nendobj\n`
    );
    objects.push(`${contentObjId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);
  });

  let encryptRef = '';
  if (options?.encrypted) {
    const encryptObjId = pageObjStart + pages.length * 2;
    objects.push(
      `${encryptObjId} 0 obj\n<< /Filter /Standard /V 1 /R 2 /O (00000000000000000000000000000000) /U (00000000000000000000000000000000) /P -4 >>\nendobj\n`
    );
    encryptRef = ` /Encrypt ${encryptObjId} 0 R`;
  }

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
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R${encryptRef} >>\nstartxref\n${xrefPos}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

async function generateFeature1Fixtures(dir: string) {
  await fs.mkdir(dir, { recursive: true });

  // 01: Clean DE UTF-8 BOM + Umlauts + Semicolon
  await fs.writeFile(
    path.join(dir, '01-clean-de-utf8-bom.csv'),
    '\uFEFF' +
      [
        'Bestelldatum;Bestellnummer;Kunde;E-Mail;Stadt;Artikelnummer;Warengruppe;Gesamtbetrag',
        '26.11.2026;DE-1001;Bäckerei Groß GmbH;einkauf@gross.example;münchen;NL-104;Drinkware;1.250,50 €',
        '27.11.2026;DE-1002;Straße & Hof KG;order@strassehof.example;KÖLN;NL-209;Workspace;499,50 EUR',
        '28.11.2026;DE-1003;Elbhandel OHG;buchhaltung@elbhandel.example;hamburg;NL-104;Drinkware;-89,90 €',
        '28.11.2026;DE-1004;Alpenlogistik AG;rechnungen@alpen.example;bad homburg;NL-315;Workspace;0,00 €',
      ].join('\n'),
    'utf8'
  );

  // 02: Windows-1252 encoded German Excel CSV (umlauts, ß, €, trailing minus, NBSP thousands)
  await fs.writeFile(
    path.join(dir, '02-win1252-umlauts-excel-de.csv'),
    encodeWin1252(
      [
        'Bestelldatum;Bestellnummer;Kunde;E-Mail;Stadt;Artikelnummer;Warengruppe;Gesamtbetrag',
        '26.11.2026;WIN-201;Bäckerei Müller & Söhne;info@mueller.example;münchen;NL-104;Backwaren;1.250,50 €',
        '27.11.2026;WIN-202;Weißensee Handel GmbH;mail@weissensee.example;würzburg;NL-209;Büro;89,90-',
        '28.11.2026;WIN-203;Kästner Technik AG;billing@kaestner.example;köln;NL-315;Technik;1\u00A0250,50 €',
      ].join('\n')
    )
  );

  // 03: UK/EN comma CSV, quoted commas, CRLF, UK/US unambiguous dates, accounting parens, GBP/USD, ISO timestamp
  await fs.writeFile(
    path.join(dir, '03-uk-en-commas-quotes-crlf.csv'),
    [
      'Order Date,Order ID,Customer,Email,City,SKU,Category,Amount',
      '26/11/2026,UK-301,"Nordlicht, GmbH",ops@nordlicht.example,london,NL-104,Drinkware,"1,250.50"',
      '11/26/2026,US-302,"Studio, Berlin",team@studio.example,berlin,NL-209,Workspace,"£840.25"',
      '05/05/2026,UK-303,Harbour Ltd,pay@harbour.example,bristol,NL-315,Workspace,"(450.25)"',
      '2026-11-27T14:22:00Z,ISO-304,Thames Co,fin@thames.example,oxford,NL-104,Drinkware,"$ 49.99"',
    ].join('\r\n'),
    'utf8'
  );

  // 04: Tab-delimited .txt with padded whitespace and CHF multi-group thousands
  await fs.writeFile(
    path.join(dir, '04-tsv-tab-padded.txt'),
    [
      'Order Date\tOrder ID\tCustomer\tEmail\tCity\tSKU\tCategory\tAmount',
      '26.11.2026\t  TSV-401  \t  Hanse Kontor GmbH  \tinfo@hanse.example\t  lübeck  \tnl-104\tLogistics\tCHF 1.250.000',
      '27.11.2026\tTSV-402\t  Zürich AG  \tfin@zuerich.example\tzürich\tnl-209\tLogistics\t250.00',
    ].join('\n'),
    'utf8'
  );

  // 05: Stress-test CSV with EVERY data & security error
  await fs.writeFile(
    path.join(dir, '05-all-data-errors.csv'),
    [
      'Order Date;Order ID;Customer;Email;City;SKU;Category;Amount',
      // Row 1: clean baseline
      '26.11.2026;ERR-501;Sauber GmbH;sauber@example.de;hamburg;NL-104;Drinkware;100,00 €',
      // Row 2: case-insensitive duplicate (identical date & amount, lowercase ID)
      '2026-11-26;err-501;Sauber GmbH;sauber@example.de;hamburg;NL-104;Drinkware;100.00',
      // Row 3: ambiguous slash date + ambiguous dot amount
      '01/02/2026;ERR-502;Ambiguous Kunde;ambig@example.de;berlin;NL-209;Workspace;1.250',
      // Row 4: ambiguous short dot date (10.11.12) + ambiguous comma amount (1,250)
      '10.11.12;ERR-503;Short Year GmbH;short@example.de;köln;NL-315;Workspace;1,250',
      // Row 5: impossible calendar date + non-numeric amount + invalid email
      '31.02.2026;ERR-504;Bad Date AG;bad@@mail.de;bremen;NL-104;Drinkware;TBD',
      // Row 6: missing Order ID + missing SKU + blank amount
      '28.11.2026;;No ID Kunde;ok@example.de;bonn;;Misc;',
      // Row 7: CSV formula injection payloads across columns (must escape cleanly on export!)
      '28.11.2026;ERR-506;=CMD("calc");sec@example.de;-2+3;@SUM(A1);+HYPERLINK("http://evil");250,00 €',
    ].join('\n'),
    'utf8'
  );

  // 06: Real .xlsx with native Date, native Number, blank top row, and 1 exception row
  const xlsx06Rows: SheetData = [
    [],
    [
      { type: String, value: 'Order Date' },
      { type: String, value: 'Order ID' },
      { type: String, value: 'Customer' },
      { type: String, value: 'City' },
      { type: String, value: 'SKU' },
      { type: String, value: 'Amount' },
    ],
    [
      { type: Date, value: new Date(Date.UTC(2026, 10, 26)), format: 'yyyy-mm-dd' },
      { type: String, value: 'XLS-601' },
      { type: String, value: 'Nordlicht GmbH' },
      { type: String, value: 'münchen' },
      { type: String, value: 'nl-104' },
      { type: Number, value: 499.95 },
    ],
    [
      { type: Date, value: new Date(Date.UTC(2026, 10, 27)), format: 'yyyy-mm-dd' },
      { type: String, value: 'XLS-602' },
      { type: String, value: 'Nordlicht GmbH' },
      { type: String, value: 'hamburg' },
      { type: String, value: 'nl-209' },
      { type: Number, value: -120.5 },
    ],
    [
      { type: String, value: '01/02/2026' },
      { type: String, value: 'XLS-603' },
      { type: String, value: 'Alpen Studio' },
      { type: String, value: 'basel' },
      { type: String, value: 'nl-315' },
      { type: String, value: '1.250' },
    ],
  ];
  await fs.writeFile(path.join(dir, '06-real-clean-and-errors.xlsx'), await writeXlsxFileNode(xlsx06Rows).toBuffer());

  // 07: Real .xlsx with banner/metadata rows before real 5-col table headers
  const xlsx07Rows: SheetData = [
    [{ type: String, value: 'Monthly Export November 2026' }],
    [{ type: String, value: 'Generated by ERP' }, { type: String, value: '2026-11-28' }],
    [],
    [
      { type: String, value: 'Order Date' },
      { type: String, value: 'Order ID' },
      { type: String, value: 'Customer' },
      { type: String, value: 'SKU' },
      { type: String, value: 'Amount' },
    ],
    [
      { type: Date, value: new Date(Date.UTC(2026, 10, 25)), format: 'yyyy-mm-dd' },
      { type: String, value: 'BANNER-701' },
      { type: String, value: 'Küste Handel GmbH' },
      { type: String, value: 'NL-104' },
      { type: Number, value: 890.0 },
    ],
    [
      { type: Date, value: new Date(Date.UTC(2026, 10, 26)), format: 'yyyy-mm-dd' },
      { type: String, value: 'BANNER-702' },
      { type: String, value: 'Spree Logistics AG' },
      { type: String, value: 'NL-209' },
      { type: Number, value: 310.5 },
    ],
  ];
  await fs.writeFile(path.join(dir, '07-banner-leading-rows.xlsx'), await writeXlsxFileNode(xlsx07Rows).toBuffer());

  // 08: Header collision test ("Invoice Date" + "Customer ID" must NOT steal orderId from "Bestellnummer")
  await fs.writeFile(
    path.join(dir, '08-header-collision-and-custom.csv'),
    [
      'Invoice Date;Customer ID;Bestellnummer;Rechnungsbetrag;Artikelnummer;Warengruppe',
      '2026-11-24;CUST-99;ORD-801;340,00 €;SKU-10;Hardware',
      '2026-11-25;CUST-100;ORD-802;160,00 €;SKU-20;Software',
    ].join('\n'),
    'utf8'
  );

  // 09: Headers only, 0 data rows
  await fs.writeFile(
    path.join(dir, '09-headers-only-no-rows.csv'),
    'Order Date;Order ID;Customer;Amount\n',
    'utf8'
  );

  // 10: Empty 0-byte file
  await fs.writeFile(path.join(dir, '10-empty-0bytes.csv'), Buffer.alloc(0));

  // 11: Whitespace-only non-zero byte CSV
  await fs.writeFile(path.join(dir, '11-whitespace-only.csv'), '   \n  \t  \n', 'utf8');

  // 12: Corrupt .xlsx (invalid ZIP/OOXML bytes)
  await fs.writeFile(path.join(dir, '12-corrupt-invalid.xlsx'), Buffer.from('NOT_A_VALID_XLSX_ZIP_ARCHIVE', 'utf8'));

  // 13 & 14: Unsupported legacy/macro extensions
  await fs.writeFile(path.join(dir, '13-unsupported-macro.xlsm'), Buffer.from('fake-macro-workbook', 'utf8'));
  await fs.writeFile(path.join(dir, '14-unsupported-legacy.xls'), Buffer.from('fake-legacy-xls', 'utf8'));
}

async function generateFeature2Fixtures(dir: string) {
  await fs.mkdir(dir, { recursive: true });

  // 01: Clean 1-page digital statement (0 flagged cells)
  await fs.writeFile(
    path.join(dir, '01-clean-digital-statement.pdf'),
    buildSyntheticPdf([
      [
        [48, 760, 'Clean Statement - Zero Exceptions'],
        [48, 725, 'Date'],
        [140, 725, 'Invoice ID'],
        [250, 725, 'Description'],
        [470, 725, 'Amount'],
        [48, 700, '26.11.2026'],
        [140, 700, 'CLN-101'],
        [250, 700, 'Stainless Bottle 750ml'],
        [455, 700, '1.250,50 EUR'],
        [48, 680, '27/11/2026'],
        [140, 680, 'CLN-102'],
        [250, 680, 'Bamboo Desk Stand'],
        [462, 680, '249,50 EUR'],
        [48, 660, '2026-11-28'],
        [140, 660, 'CLN-103'],
        [250, 660, 'Credit Memo'],
        [465, 660, '-100,00 EUR'],
      ],
    ])
  );

  // 02: Multi-page PDF with 2-col letterhead, right-aligned numbers, repeated page 2 header, and ambiguous page 2 row
  await fs.writeFile(
    path.join(dir, '02-letterhead-right-aligned-multipage.pdf'),
    buildSyntheticPdf([
      [
        [48, 795, 'Nordlicht Handel GmbH'],
        [450, 795, 'Page 1 of 2'],
        [48, 730, 'Date'],
        [140, 730, 'Invoice ID'],
        [250, 730, 'Description'],
        [480, 730, 'Amount'],
        [48, 705, '26.11.2026'],
        [140, 705, 'MP-201'],
        [250, 705, 'Server Rack Setup'],
        [456, 705, '12.450,00 EUR'],
        [48, 685, '27.11.2026'],
        [140, 685, 'MP-202'],
        [250, 685, 'Credit Adjustment'],
        [474, 685, '-150,50 EUR'],
      ],
      [
        [48, 795, 'Nordlicht Handel GmbH'],
        [450, 795, 'Page 2 of 2'],
        [48, 730, 'Date'],
        [140, 730, 'Invoice ID'],
        [250, 730, 'Description'],
        [480, 730, 'Amount'],
        [48, 705, '01/02/2026'],
        [140, 705, 'MP-203'],
        [250, 705, 'Ambiguous Service Item'],
        [486, 705, '1.250'],
      ],
    ])
  );

  // 03: Invoice with 2-column trailing subtotal line ("Gesamtsumme" + "1.600,00 EUR") that MUST NOT double-count
  await fs.writeFile(
    path.join(dir, '03-invoice-mixed-subtotal-and-footer.pdf'),
    buildSyntheticPdf([
      [
        [48, 790, 'Alpen Tech GmbH - Rechnungsuebersicht'],
        [48, 730, 'Datum'],
        [140, 730, 'Belegnummer'],
        [250, 730, 'Beschreibung'],
        [470, 730, 'Betrag'],
        [48, 705, '25.11.2026'],
        [140, 705, 'SUB-301'],
        [250, 705, 'Consulting Package A'],
        [460, 705, '1.000,00 EUR'],
        [48, 685, '26.11.2026'],
        [140, 685, 'SUB-302'],
        [250, 685, 'Hardware Dock'],
        [468, 685, '600,00 EUR'],
        [48, 640, 'Gesamtsumme'],
        [460, 640, '1.600,00 EUR'],
      ],
    ])
  );

  // 04: Mixed digital (Page 1) + Scanned 0-text (Page 2)
  await fs.writeFile(
    path.join(dir, '04-scanned-no-text-page.pdf'),
    buildSyntheticPdf([
      [
        [48, 730, 'Date'],
        [140, 730, 'Invoice ID'],
        [250, 730, 'Description'],
        [470, 730, 'Amount'],
        [48, 705, '26.11.2026'],
        [140, 705, 'SCN-401'],
        [250, 705, 'Digital Page Item'],
        [468, 705, '500,00 EUR'],
      ],
      [], // Page 2 has 0 selectable text items -> scannedPagesDetected = [2]
    ])
  );

  // 05: Entire PDF has 0 selectable text spans -> scannedPagesDetected = [1]
  await fs.writeFile(path.join(dir, '05-scanned-all-pages.pdf'), buildSyntheticPdf([[]]));

  // 06: Password-encrypted PDF (/Encrypt dictionary)
  await fs.writeFile(
    path.join(dir, '06-password-encrypted.pdf'),
    buildSyntheticPdf(
      [
        [
          [48, 730, 'Date'],
          [140, 730, 'Amount'],
        ],
      ],
      { encrypted: true }
    )
  );

  // 07: Corrupt PDF
  await fs.writeFile(path.join(dir, '07-corrupt-invalid.pdf'), Buffer.from('NOT_A_VALID_PDF_FILE_12345', 'utf8'));

  // 08: Empty 0-byte PDF
  await fs.writeFile(path.join(dir, '08-empty-0bytes.pdf'), Buffer.alloc(0));
}

async function generateFeature3Fixtures(dir: string) {
  await fs.mkdir(dir, { recursive: true });

  // 01: DE Shop CSV with BOM
  await fs.writeFile(
    path.join(dir, '01-shop-de-november.csv'),
    '\uFEFF' +
      [
        'Buchungstag;Rechnungsnummer;Kunde;Email;Stadt;Artikelnummer;Warengruppe;Gesamtbetrag',
        '02.11.2026;RPT-9001;Musterbau Nord GmbH;einkauf@musterbau.example;hamburg;NL-104;Drinkware;1.000,00 €',
        '05.11.2026;RPT-9002;Alpenlogistik AG;buchhaltung@alpen.example;MÜNCHEN;NL-209;Workspace;500,00 €',
      ].join('\n'),
    'utf8'
  );

  // 02: EN Marketplace CSV with cross-file case-insensitive duplicate (rpt-9001) + new verified + error row
  await fs.writeFile(
    path.join(dir, '02-marketplace-en-november.csv'),
    [
      'Date,Order No,Customer,Email,City,SKU,Category,Total',
      '2026-11-02,rpt-9001,Musterbau Nord GmbH,einkauf@musterbau.example,Hamburg,NL-104,Drinkware,1000.00',
      '2026-11-12,RPT-9003,Hanse Versand GmbH,versand@hanse.example,Lübeck,NL-104,Drinkware,250.00',
      '2026-11-14,RPT-9004,Delta Co,bad@@email,Berlin,NL-315,Workspace,1.250',
    ].join('\n'),
    'utf8'
  );

  // 03: Real .xlsx Refunds with negative values + 1 missing-SKU exception row
  const refundsRows: SheetData = [
    [
      { type: String, value: 'Date' },
      { type: String, value: 'Order ID' },
      { type: String, value: 'Customer' },
      { type: String, value: 'SKU' },
      { type: String, value: 'Category' },
      { type: String, value: 'Amount' },
    ],
    [
      { type: Date, value: new Date(Date.UTC(2026, 10, 18)), format: 'yyyy-mm-dd' },
      { type: String, value: 'RPT-9001-R' },
      { type: String, value: 'Musterbau Nord GmbH' },
      { type: String, value: 'NL-104' },
      { type: String, value: 'Drinkware' },
      { type: Number, value: -150.0 },
    ],
    [
      { type: Date, value: new Date(Date.UTC(2026, 10, 20)), format: 'yyyy-mm-dd' },
      { type: String, value: 'RPT-9005-R' },
      { type: String, value: 'Unknown Return' },
      { type: String, value: '' },
      { type: String, value: 'Drinkware' },
      { type: Number, value: -50.0 },
    ],
  ];
  await fs.writeFile(path.join(dir, '03-refunds-november.xlsx'), await writeXlsxFileNode(refundsRows).toBuffer());

  // 04: Missing required columns (Notes;Owner)
  await fs.writeFile(
    path.join(dir, '04-missing-required-columns.csv'),
    ['Notes;Owner', 'Check refund queue;Operations', 'Follow up SKU mapping;Finance'].join('\n'),
    'utf8'
  );

  // 05: Empty 0-byte file
  await fs.writeFile(path.join(dir, '05-empty-0bytes.csv'), Buffer.alloc(0));

  // 06: Corrupt .xlsx
  await fs.writeFile(path.join(dir, '06-corrupt.xlsx'), Buffer.from('CORRUPT_REPORT_XLSX', 'utf8'));

  // 07: Unsupported JSON uploaded as data source
  await fs.writeFile(path.join(dir, '07-invalid-format.json'), '{"not":"tabular"}\n', 'utf8');

  // 08: Valid ReportRecipe JSON (groupBy category, order_id_only dedupe)
  await fs.writeFile(
    path.join(dir, '08-valid-recipe.json'),
    JSON.stringify(
      {
        recipeVersion: 1,
        recipeName: 'Monthly Category Consolidation',
        requiredLogicalFields: ['date', 'orderId', 'amount'],
        groupByField: 'category',
        dedupeKey: 'order_date_amount',
        toleranceCents: 0,
      },
      null,
      2
    ),
    'utf8'
  );

  // 09: Invalid ReportRecipe JSON (bad groupByField & wrong recipeVersion)
  await fs.writeFile(
    path.join(dir, '09-invalid-recipe.json'),
    JSON.stringify({ recipeVersion: 99, groupByField: 'hacked_field' }, null, 2),
    'utf8'
  );
}

async function main() {
  await generateFeature1Fixtures(path.join(ROOT, 'feature1-cleanup'));
  await generateFeature2Fixtures(path.join(ROOT, 'feature2-pdf'));
  await generateFeature3Fixtures(path.join(ROOT, 'feature3-report'));
  console.log(`Generated all test fixtures in ${ROOT}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

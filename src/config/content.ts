export interface SyntheticRawRow {
  rowNumber: number;
  orderDate: string;
  orderId: string;
  customerName: string;
  email: string;
  city: string;
  productCode: string;
  amountRaw: string;
  note: string;
}

export interface SyntheticCleanRow {
  rowNumber: number;
  isoDate: string;
  orderId: string;
  customerName: string;
  email: string;
  city: string;
  productCode: string;
  amountCents: number;
  status: 'verified' | 'exception';
  exceptionReasonKey?: string;
}

export const SYNTHETIC_RAW_ROWS: readonly SyntheticRawRow[] = [
  { rowNumber: 1, orderDate: '26.11.2026', orderId: 'ORD-1041', customerName: 'Musterbau Nord GmbH', email: 'einkauf@musterbau.example', city: 'hamburg', productCode: 'SKU-204', amountRaw: '1.250,50 €', note: '' },
  { rowNumber: 2, orderDate: '2026-11-26', orderId: 'ORD-1041', customerName: 'Musterbau Nord GmbH', email: 'einkauf@musterbau.example', city: 'Hamburg', productCode: 'SKU-204', amountRaw: '1.250,50 €', note: 'Duplicate export line' },
  { rowNumber: 3, orderDate: '24/11/2026', orderId: 'ORD-1042', customerName: 'Alpenlogistik AG', email: 'buchhaltung@alpenlogistik.example', city: 'MÜNCHEN', productCode: 'SKU-118', amountRaw: '1,250.50', note: '' },
  { rowNumber: 4, orderDate: '22.11.26', orderId: 'ORD-1043', customerName: 'Rheinwerk Service KG', email: 'rechnungen@@rheinwerk.example', city: 'Köln', productCode: 'SKU-309', amountRaw: '420,00 €', note: '' },
  { rowNumber: 5, orderDate: '2026-11-21', orderId: 'ORD-1044', customerName: 'Elbhandel OHG', email: 'order@elbhandel.example', city: 'bremen', productCode: '', amountRaw: '310,75 €', note: '' },
  { rowNumber: 6, orderDate: '20.11.2026', orderId: 'ORD-1045', customerName: 'Südwest Teile GmbH', email: 'office@suedwest.example', city: 'Stuttgart', productCode: 'SKU-501', amountRaw: '-89,90 €', note: 'Refund' },
  { rowNumber: 7, orderDate: '01/02/2026', orderId: 'ORD-1046', customerName: 'Klarform Studio', email: 'info@klarform.example', city: 'Berlin', productCode: 'SKU-112', amountRaw: '1.250', note: 'Uncertain date & separator' },
  { rowNumber: 8, orderDate: '18.11.2026', orderId: 'ORD-1047', customerName: 'Hanse Versand GmbH', email: 'versand@hanse.example', city: 'Lübeck', productCode: 'SKU-204', amountRaw: '640,00 €', note: '' },
  { rowNumber: 9, orderDate: '17.11.2026', orderId: 'ORD-1048', customerName: 'Donau Technik GmbH', email: 'team@donau.example', city: 'Regensburg', productCode: 'SKU-410', amountRaw: '895,20 €', note: '' },
  { rowNumber: 10, orderDate: '2026-11-16', orderId: 'ORD-1049', customerName: 'Bergmann Praxisbedarf', email: 'bestellung@bergmann.example', city: 'leipzig', productCode: 'SKU-309', amountRaw: '215.40', note: '' },
  { rowNumber: 11, orderDate: '15.11.2026', orderId: 'ORD-1050', customerName: 'Nordsee Werkmarkt', email: 'einkauf@nordsee.example', city: 'Kiel', productCode: 'SKU-118', amountRaw: '1.120,00 €', note: '' },
  { rowNumber: 12, orderDate: '14.11.2026', orderId: 'ORD-1051', customerName: 'Taunus Büroservice', email: 'service@taunus.example', city: 'Frankfurt', productCode: 'SKU-501', amountRaw: '530,00 €', note: '' },
];

export const SYNTHETIC_CLEAN_ROWS: readonly SyntheticCleanRow[] = [
  { rowNumber: 1, isoDate: '2026-11-26', orderId: 'ORD-1041', customerName: 'Musterbau Nord GmbH', email: 'einkauf@musterbau.example', city: 'Hamburg', productCode: 'SKU-204', amountCents: 125050, status: 'verified' },
  { rowNumber: 2, isoDate: '2026-11-26', orderId: 'ORD-1041', customerName: 'Musterbau Nord GmbH', email: 'einkauf@musterbau.example', city: 'Hamburg', productCode: 'SKU-204', amountCents: 125050, status: 'exception', exceptionReasonKey: 'duplicate_row' },
  { rowNumber: 3, isoDate: '2026-11-24', orderId: 'ORD-1042', customerName: 'Alpenlogistik AG', email: 'buchhaltung@alpenlogistik.example', city: 'München', productCode: 'SKU-118', amountCents: 125050, status: 'verified' },
  { rowNumber: 4, isoDate: '2026-11-22', orderId: 'ORD-1043', customerName: 'Rheinwerk Service KG', email: 'rechnungen@@rheinwerk.example', city: 'Köln', productCode: 'SKU-309', amountCents: 42000, status: 'exception', exceptionReasonKey: 'invalid_email' },
  { rowNumber: 5, isoDate: '2026-11-21', orderId: 'ORD-1044', customerName: 'Elbhandel OHG', email: 'order@elbhandel.example', city: 'Bremen', productCode: '—', amountCents: 31075, status: 'exception', exceptionReasonKey: 'missing_product_id' },
  { rowNumber: 6, isoDate: '2026-11-20', orderId: 'ORD-1045', customerName: 'Südwest Teile GmbH', email: 'office@suedwest.example', city: 'Stuttgart', productCode: 'SKU-501', amountCents: -8990, status: 'verified', exceptionReasonKey: 'refund_negative' },
  { rowNumber: 7, isoDate: '01/02/2026', orderId: 'ORD-1046', customerName: 'Klarform Studio', email: 'info@klarform.example', city: 'Berlin', productCode: 'SKU-112', amountCents: 0, status: 'exception', exceptionReasonKey: 'ambiguous_date_and_number' },
  { rowNumber: 8, isoDate: '2026-11-18', orderId: 'ORD-1047', customerName: 'Hanse Versand GmbH', email: 'versand@hanse.example', city: 'Lübeck', productCode: 'SKU-204', amountCents: 64000, status: 'verified' },
  { rowNumber: 9, isoDate: '2026-11-17', orderId: 'ORD-1048', customerName: 'Donau Technik GmbH', email: 'team@donau.example', city: 'Regensburg', productCode: 'SKU-410', amountCents: 89520, status: 'verified' },
  { rowNumber: 10, isoDate: '2026-11-16', orderId: 'ORD-1049', customerName: 'Bergmann Praxisbedarf', email: 'bestellung@bergmann.example', city: 'Leipzig', productCode: 'SKU-309', amountCents: 21540, status: 'verified' },
  { rowNumber: 11, isoDate: '2026-11-15', orderId: 'ORD-1050', customerName: 'Nordsee Werkmarkt', email: 'einkauf@nordsee.example', city: 'Kiel', productCode: 'SKU-118', amountCents: 112000, status: 'verified' },
  { rowNumber: 12, isoDate: '2026-11-14', orderId: 'ORD-1051', customerName: 'Taunus Büroservice', email: 'service@taunus.example', city: 'Frankfurt', productCode: 'SKU-501', amountCents: 53000, status: 'verified' },
];

export interface FictionalMonthData {
  id: '2026-09' | '2026-10' | '2026-11';
  revenueCents: number;
  ordersCount: number;
  refundsCents: number;
  feesCents: number;
  netRevenueCents: number;
  dataIssuesCount: number;
  sourceTotalCents: number;
  reconciledOutputCents: number;
  topProducts: Array<{ sku: string; nameKey: string; revenueCents: number; units: number }>;
  transactions: Array<{
    orderId: string;
    sourceFile: 'shop-orders.csv' | 'marketplace-orders.xlsx' | 'refunds.csv';
    isoDate: string;
    grossCents: number;
    feeCents: number;
    netCents: number;
  }>;
  exceptions: Array<{
    rowNumber: number;
    sourceFile: 'shop-orders.csv' | 'marketplace-orders.xlsx' | 'refunds.csv';
    issueKey: string;
    amountCents: number;
  }>;
}

export const NORDLICHT_CASE_STUDY_MONTHS: readonly FictionalMonthData[] = [
  {
    id: '2026-09',
    revenueCents: 4285000,
    ordersCount: 512,
    refundsCents: 184000,
    feesCents: 492500,
    netRevenueCents: 3608500,
    dataIssuesCount: 11,
    sourceTotalCents: 4285000,
    reconciledOutputCents: 4285000,
    topProducts: [
      { sku: 'NL-104', nameKey: 'product_thermal_flask', revenueCents: 1140000, units: 380 },
      { sku: 'NL-209', nameKey: 'product_desk_organiser', revenueCents: 895000, units: 215 },
      { sku: 'NL-315', nameKey: 'product_cable_sleeve', revenueCents: 642000, units: 428 },
    ],
    transactions: [
      { orderId: 'NL-9012', sourceFile: 'shop-orders.csv', isoDate: '2026-09-28', grossCents: 14900, feeCents: 432, netCents: 14468 },
      { orderId: 'NL-9013', sourceFile: 'marketplace-orders.xlsx', isoDate: '2026-09-28', grossCents: 28900, feeCents: 4335, netCents: 24565 },
      { orderId: 'NL-8977', sourceFile: 'refunds.csv', isoDate: '2026-09-27', grossCents: -6400, feeCents: 0, netCents: -6400 },
      { orderId: 'NL-9014', sourceFile: 'shop-orders.csv', isoDate: '2026-09-26', grossCents: 9850, feeCents: 286, netCents: 9564 },
    ],
    exceptions: [
      { rowNumber: 114, sourceFile: 'marketplace-orders.xlsx', issueKey: 'duplicate_order_line', amountCents: 8900 },
      { rowNumber: 22, sourceFile: 'refunds.csv', issueKey: 'unmatched_refund_id', amountCents: -4200 },
    ],
  },
  {
    id: '2026-10',
    revenueCents: 4892000,
    ordersCount: 589,
    refundsCents: 215000,
    feesCents: 561000,
    netRevenueCents: 4116000,
    dataIssuesCount: 14,
    sourceTotalCents: 4892000,
    reconciledOutputCents: 4892000,
    topProducts: [
      { sku: 'NL-104', nameKey: 'product_thermal_flask', revenueCents: 1320000, units: 440 },
      { sku: 'NL-209', nameKey: 'product_desk_organiser', revenueCents: 1045000, units: 251 },
      { sku: 'NL-402', nameKey: 'product_modular_tray', revenueCents: 785000, units: 190 },
    ],
    transactions: [
      { orderId: 'NL-9401', sourceFile: 'shop-orders.csv', isoDate: '2026-10-30', grossCents: 18400, feeCents: 534, netCents: 17866 },
      { orderId: 'NL-9402', sourceFile: 'marketplace-orders.xlsx', isoDate: '2026-10-29', grossCents: 34500, feeCents: 5175, netCents: 29325 },
      { orderId: 'NL-9350', sourceFile: 'refunds.csv', isoDate: '2026-10-29', grossCents: -11900, feeCents: 0, netCents: -11900 },
      { orderId: 'NL-9403', sourceFile: 'shop-orders.csv', isoDate: '2026-10-28', grossCents: 12600, feeCents: 365, netCents: 12235 },
    ],
    exceptions: [
      { rowNumber: 88, sourceFile: 'shop-orders.csv', issueKey: 'mixed_date_format', amountCents: 12400 },
      { rowNumber: 19, sourceFile: 'refunds.csv', issueKey: 'unmatched_refund_id', amountCents: -7500 },
    ],
  },
  {
    id: '2026-11',
    revenueCents: 5648000,
    ordersCount: 674,
    refundsCents: 249000,
    feesCents: 649500,
    netRevenueCents: 4749500,
    dataIssuesCount: 9,
    sourceTotalCents: 5648000,
    reconciledOutputCents: 5648000,
    topProducts: [
      { sku: 'NL-104', nameKey: 'product_thermal_flask', revenueCents: 1580000, units: 526 },
      { sku: 'NL-402', nameKey: 'product_modular_tray', revenueCents: 1210000, units: 293 },
      { sku: 'NL-209', nameKey: 'product_desk_organiser', revenueCents: 990000, units: 238 },
    ],
    transactions: [
      { orderId: 'NL-9810', sourceFile: 'shop-orders.csv', isoDate: '2026-11-25', grossCents: 21500, feeCents: 624, netCents: 20876 },
      { orderId: 'NL-9811', sourceFile: 'marketplace-orders.xlsx', isoDate: '2026-11-24', grossCents: 41200, feeCents: 6180, netCents: 35020 },
      { orderId: 'NL-9764', sourceFile: 'refunds.csv', isoDate: '2026-11-23', grossCents: -8900, feeCents: 0, netCents: -8900 },
      { orderId: 'NL-9812', sourceFile: 'marketplace-orders.xlsx', isoDate: '2026-11-22', grossCents: 17900, feeCents: 2685, netCents: 15215 },
    ],
    exceptions: [
      { rowNumber: 412, sourceFile: 'marketplace-orders.xlsx', issueKey: 'decimal_separator_conflict', amountCents: 19900 },
      { rowNumber: 14, sourceFile: 'refunds.csv', issueKey: 'unmatched_refund_id', amountCents: -5900 },
    ],
  },
] as const;

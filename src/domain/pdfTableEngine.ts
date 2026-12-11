import { parseLocaleDate, parseLocaleMoney, type CurrencyCode } from './moneyAndDates';

export interface PdfPositionedTextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  pageNumber: number;
  ocrConfidence?: number;
}

export interface PdfVectorLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  pageNumber: number;
  isRectEdge?: boolean;
}

export interface PdfTableUserOverride {
  cropTopY?: number;
  cropBottomY?: number;
  columnSplitsX?: number[];
  activeTableIndex?: number;
}

export interface PdfExtractedCell {
  raw: string;
  normalised: string;
  type: 'text' | 'number' | 'date';
  cents: number | null;
  currency?: CurrencyCode;
  needsConfirmation: boolean;
  ocrConfidence?: number;
}

export interface PdfExtractedRow {
  rowId: string;
  pageNumber: number;
  y?: number;
  cells: PdfExtractedCell[];
  hasFlaggedCell: boolean;
}

export interface PdfTableSegment {
  tableIndex: number;
  pageNumber: number;
  headers: string[];
  rows: PdfExtractedRow[];
  columnBoundariesX: number[];
  yMin: number;
  yMax: number;
  detectedAmountSumCents: number;
  detectedFooterTotalCents: number | null;
  arithmeticProofMatch: boolean | null;
  extractionMode: 'lattice' | 'stream' | 'user_grid';
}

export interface PdfTableExtractionResult {
  headers: string[];
  rows: PdfExtractedRow[];
  totalPages: number;
  scannedPagesDetected: number[];
  flaggedCellCount: number;
  detectedAmountSumCents: number;
  detectedFooterTotalCents?: number | null;
  arithmeticProofMatch?: boolean | null;
  columnBoundariesX?: number[];
  segments?: PdfTableSegment[];
  activeTableIndex?: number;
  extractionMode?: 'lattice' | 'stream' | 'user_grid';
  wasTruncatedByPageLimit?: boolean;
  skewAnglesByPage?: Record<number, number>;
  vectorLines?: PdfVectorLine[];
  rawItems?: PdfPositionedTextItem[];
}

interface LineCluster {
  pageNumber: number;
  y: number;
  items: PdfPositionedTextItem[];
  spans: PdfPositionedTextItem[];
}

interface ColumnInterval {
  minX: number;
  maxX: number;
  center: number;
}

const FOOTER_LABEL_RE =
  /^(?:gesamtsumme|zwischensumme|summe|rechnungsbetrag|total|subtotal|grand\s+total|net\s+total|übertrag|endbetrag|bruttosumme|nettosumme|balance\s+due)\b/i;

const PAGE_NUMBER_LINE_RE =
  /^(?:page|seite|p\.)\s+\d+(?:\s*(?:of|von|\/)\s*\d+)?$/i;

const HEADER_KEYWORD_RE =
  /dat|datum|time|zeit|invoice|rechn|beleg|desc|beschr|artikel|sku|menge|qty|amount|betrag|preis|price|sum|total|wert|name|city|stadt|unit|rate|balance/i;

function computeMedian(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function estimateWordAndKerningGaps(
  items: PdfPositionedTextItem[],
  explicitMinGap?: number
): { wordGap: number; intraWordGap: number } {
  const charWidths: number[] = [];
  for (const item of items) {
    if (item.text.length >= 2 && item.width > 1) {
      const cw = item.width / item.text.length;
      if (cw >= 2 && cw <= 14) charWidths.push(cw);
    }
  }
  const medianChar = computeMedian(charWidths, 5.0);
  // Word spacing is typically ~0.35-0.8x char width; distinct PDF column gutters are typically >= 1.4x char width.
  // Intra-word glyph kerning splits (e.g. "Betr"+"ag") have gaps well below ~0.22x char width.
  const wordGap = explicitMinGap !== undefined ? explicitMinGap : Math.max(4.0, Math.min(12.5, medianChar * 1.4));
  const intraWordGap = Math.max(0.8, Math.min(1.4, medianChar * 0.22));
  return { wordGap, intraWordGap };
}

function isStandaloneNumberToken(text: string): boolean {
  return /^\(?[+-]?[\d.,'’]+-?\)?%?$/.test(text.trim());
}

function buildLineSpans(
  items: PdfPositionedTextItem[],
  yTolerance: number,
  explicitMinGap?: number,
  vectorLines?: PdfVectorLine[]
): LineCluster[] {
  const byPage = new Map<number, PdfPositionedTextItem[]>();
  for (const item of items) {
    const arr = byPage.get(item.pageNumber) ?? [];
    arr.push(item);
    byPage.set(item.pageNumber, arr);
  }

  const verticalRulesByPage = new Map<number, Array<{ x: number; minY: number; maxY: number }>>();
  if (vectorLines) {
    for (const seg of vectorLines) {
      if (Math.abs(seg.x1 - seg.x2) > 2.5) continue;
      const minY = Math.min(seg.y1, seg.y2);
      const maxY = Math.max(seg.y1, seg.y2);
      if (maxY - minY < 10) continue;
      const arr = verticalRulesByPage.get(seg.pageNumber) ?? [];
      arr.push({ x: (seg.x1 + seg.x2) / 2, minY, maxY });
      verticalRulesByPage.set(seg.pageNumber, arr);
    }
  }

  const lines: Array<{
    pageNumber: number;
    y: number;
    items: PdfPositionedTextItem[];
    pageGap: number;
    intraWordGap: number;
  }> = [];
  const sortedPages = Array.from(byPage.keys()).sort((a, b) => a - b);

  for (const pageNum of sortedPages) {
    const rawPageItems = byPage.get(pageNum) ?? [];
    const { wordGap: pageGap, intraWordGap } = estimateWordAndKerningGaps(rawPageItems, explicitMinGap);
    const pageItems = [...rawPageItems].sort((a, b) => b.y - a.y || a.x - b.x);
    const pageLines: Array<{
      pageNumber: number;
      y: number;
      items: PdfPositionedTextItem[];
      pageGap: number;
      intraWordGap: number;
    }> = [];
    for (const item of pageItems) {
      const existing = pageLines.find((l) => Math.abs(l.y - item.y) <= yTolerance);
      if (existing) {
        existing.items.push(item);
      } else {
        pageLines.push({ pageNumber: pageNum, y: item.y, items: [item], pageGap, intraWordGap });
      }
    }
    lines.push(...pageLines);
  }

  return lines.map((line) => {
    const sorted = [...line.items].sort((a, b) => a.x - b.x);
    const pageRules = verticalRulesByPage.get(line.pageNumber) ?? [];
    const merged: PdfPositionedTextItem[] = [];
    for (const item of sorted) {
      const prev = merged[merged.length - 1];
      const prevRight = prev ? prev.x + prev.width : 0;
      const gap = prev ? item.x - prevRight : Infinity;
      const prevCenter = prev ? prev.x + prev.width / 2 : 0;
      const itemCenter = item.x + item.width / 2;
      const crossesVerticalDivider =
        prev !== undefined &&
        pageRules.some(
          (r) =>
            line.y >= r.minY - 6 &&
            line.y <= r.maxY + 6 &&
            prevCenter < r.x - 0.5 &&
            itemCenter > r.x + 0.5 &&
            prevRight <= r.x + 3 &&
            item.x >= r.x - 3
        );
      const numericPairBoundary =
        prev &&
        isStandaloneNumberToken(prev.text) &&
        isStandaloneNumberToken(item.text) &&
        gap >= Math.max(2.5, line.pageGap * 0.55);
      if (prev && gap < line.pageGap && !numericPairBoundary && !crossesVerticalDivider) {
        const hasExplicitSpace = /\s$/.test(prev.text) || /^\s/.test(item.text);
        const isKerningContinuation =
          !hasExplicitSpace &&
          gap <= line.intraWordGap &&
          /[A-Za-zÄÖÜäöüß0-9.,-]$/i.test(prev.text) &&
          /^[A-Za-zÄÖÜäöüß0-9.,-]/i.test(item.text);
        prev.text = isKerningContinuation
          ? `${prev.text}${item.text}`.trim()
          : `${prev.text} ${item.text}`.trim();
        prev.width = Math.max(prev.width, item.x + item.width - prev.x);
        if (item.ocrConfidence !== undefined) {
          prev.ocrConfidence =
            prev.ocrConfidence !== undefined
              ? Math.min(prev.ocrConfidence, item.ocrConfidence)
              : item.ocrConfidence;
        }
      } else {
        merged.push({ ...item });
      }
    }
    return { pageNumber: line.pageNumber, y: line.y, items: line.items, spans: merged };
  });
}

function blockSpanSignature(lines: LineCluster[]): {
  medianSpans: number;
  maxSpans: number;
  sampleSpans: PdfPositionedTextItem[];
} {
  // Sample bounded recent/leading lines so 35+ page merges stay O(pages) rather than quadratic
  const boundedLines = lines.length > 80 ? [...lines.slice(0, 40), ...lines.slice(-40)] : lines;
  const counts = boundedLines.map((l) => l.spans.length);
  const medianSpans = computeMedian(counts, 2);
  const maxSpans = Math.max(...counts, 0);
  const denseLines = boundedLines.filter(
    (l) => l.spans.length >= Math.max(2, Math.floor(maxSpans * 0.7))
  );
  return {
    medianSpans,
    maxSpans,
    sampleSpans: (denseLines.length > 0 ? denseLines : boundedLines).flatMap((l) => l.spans),
  };
}

function blocksShareColumnStructure(prevBlk: LineCluster[], curBlk: LineCluster[]): boolean {
  const prevSig = blockSpanSignature(prevBlk);
  const curSig = blockSpanSignature(curBlk);
  const medianDiff = Math.abs(prevSig.medianSpans - curSig.medianSpans);

  if (medianDiff > 0.8) {
    // Allow unification despite sparse optional columns (e.g. blank Employer cells shifting median)
    // ONLY when peak column count is identical AND top header text repeats cleanly on the continuation page.
    if (prevSig.maxSpans !== curSig.maxSpans || prevSig.maxSpans < 3) return false;
    const prevTopHeader = prevBlk
      .slice(0, 3)
      .map((l) => l.spans.map((s) => s.text.trim().toLowerCase()).join('|'))
      .filter(Boolean);
    const curFirstHeader = curBlk[0]?.spans.map((s) => s.text.trim().toLowerCase()).join('|') ?? '';
    const repeatsHeader = curFirstHeader.length > 0 && prevTopHeader.includes(curFirstHeader);
    if (!repeatsHeader) return false;
  }
  if (prevSig.sampleSpans.length === 0 || curSig.sampleSpans.length === 0) return false;

  // Check fraction of curBlk span ranges overlapping or within 12pt of prevBlk span ranges
  let alignedCount = 0;
  for (const s of curSig.sampleSpans) {
    const s0 = s.x;
    const s1 = s.x + Math.max(6, s.width);
    const matched = prevSig.sampleSpans.some(
      (p) => s0 <= p.x + Math.max(6, p.width) + 12 && s1 >= p.x - 12
    );
    if (matched) alignedCount += 1;
  }
  return alignedCount / curSig.sampleSpans.length >= 0.78;
}

function isFooterSummaryLine(line: LineCluster): boolean {
  return line.spans.some((s) => FOOTER_LABEL_RE.test(s.text.trim()));
}

function isPageMetadataLine(line: LineCluster): boolean {
  return line.spans.some((s) => PAGE_NUMBER_LINE_RE.test(s.text.trim()));
}

function segmentMultiTableBlocks(allLines: LineCluster[]): LineCluster[][] {
  // Keep multi-span candidate lines while excluding pure Page-X-of-Y header/footer lines
  const multiSpan = allLines.filter((l) => l.spans.length >= 2 && !isPageMetadataLine(l));
  if (multiSpan.length === 0) {
    return allLines.length > 0 ? [allLines] : [];
  }

  const diffs: number[] = [];
  for (let i = 1; i < multiSpan.length; i += 1) {
    if (multiSpan[i].pageNumber === multiSpan[i - 1].pageNumber) {
      const dy = multiSpan[i - 1].y - multiSpan[i].y;
      if (dy > 4 && dy < 60) diffs.push(dy);
    }
  }
  const medianPitch = computeMedian(diffs, 16);
  const gapThreshold = Math.max(28, medianPitch * 2.4);

  const rawBlocks: LineCluster[][] = [];
  let current: LineCluster[] = [multiSpan[0]];

  for (let i = 1; i < multiSpan.length; i += 1) {
    const prev = multiSpan[i - 1];
    const cur = multiSpan[i];
    const pageChanged = cur.pageNumber !== prev.pageNumber;
    const largeGap = !pageChanged && prev.y - cur.y > gapThreshold;
    if (pageChanged || largeGap) {
      rawBlocks.push(current);
      current = [cur];
      continue;
    }
    current.push(cur);
  }
  rawBlocks.push(current);

  // Filter out sparse <=2-span letterhead/page-header fragments when richer tables exist,
  // but NEVER drop detached summary footer lines (Gesamtsumme / Balance Due / Total).
  const maxSpansGlobal = multiSpan.reduce((m, l) => Math.max(m, l.spans.length), 0);
  const validBlocks: LineCluster[][] = [];
  for (const blk of rawBlocks) {
    const isFooterBlk = blk.every((l) => isFooterSummaryLine(l));
    const isSparseSingleLetterhead =
      !isFooterBlk &&
      blk.length === 1 &&
      rawBlocks.length > 1 &&
      blk[0].spans.length <= 2 &&
      maxSpansGlobal >= 3;
    if (isSparseSingleLetterhead) {
      continue;
    }
    validBlocks.push(blk);
  }
  if (validBlocks.length === 0) return [multiSpan];

  // Unify consecutive cross-page blocks sharing the same column geometry,
  // and keep same-page detached summary footer rows attached to the preceding table for arithmetic proof.
  const mergedBlocks: LineCluster[][] = [validBlocks[0]];
  for (let i = 1; i < validBlocks.length; i += 1) {
    const prevBlk = mergedBlocks[mergedBlocks.length - 1];
    const curBlk = validBlocks[i];
    const prevLastPage = prevBlk[prevBlk.length - 1].pageNumber;
    const curFirstPage = curBlk[0].pageNumber;
    const curIsFooterOnly = curBlk.length <= 2 && curBlk.every((l) => isFooterSummaryLine(l));

    if (curIsFooterOnly && curFirstPage === prevLastPage) {
      prevBlk.push(...curBlk);
    } else if (curFirstPage > prevLastPage && blocksShareColumnStructure(prevBlk, curBlk)) {
      prevBlk.push(...curBlk);
    } else if (
      !prevBlk.some((l) => l.pageNumber !== curFirstPage) &&
      curBlk.length === 1 &&
      prevBlk.length === 1 &&
      curBlk[0].spans.length >= 3 &&
      blocksShareColumnStructure(prevBlk, curBlk)
    ) {
      prevBlk.push(...curBlk);
    } else {
      mergedBlocks.push(curBlk);
    }
  }

  return mergedBlocks;
}

function detectLatticeVerticalDividers(
  vectorLines: PdfVectorLine[],
  pageNumbers: Set<number>,
  tableMinY: number,
  tableMaxY: number,
  tableMinX: number,
  tableMaxX: number
): number[] {
  const rawEntries: Array<{ x: number; pageNumber: number }> = [];
  const tableHeight = Math.max(20, tableMaxY - tableMinY);

  for (const seg of vectorLines) {
    if (!pageNumbers.has(seg.pageNumber)) continue;
    if (Math.abs(seg.x1 - seg.x2) > 2.5) continue;
    const minY = Math.min(seg.y1, seg.y2);
    const maxY = Math.max(seg.y1, seg.y2);
    const overlapY = Math.min(maxY, tableMaxY + 12) - Math.max(minY, tableMinY - 12);
    if (overlapY >= Math.min(20, tableHeight * 0.35)) {
      rawEntries.push({ x: (seg.x1 + seg.x2) / 2, pageNumber: seg.pageNumber });
    }
  }

  if (rawEntries.length < 3) return [];
  rawEntries.sort((a, b) => a.x - b.x);

  // Cluster X dividers within 3pt tolerance while tracking page coverage
  const clusters: Array<{ x: number; pages: Set<number> }> = [];
  for (const entry of rawEntries) {
    const last = clusters[clusters.length - 1];
    if (!last || entry.x - last.x > 3) {
      clusters.push({ x: entry.x, pages: new Set([entry.pageNumber]) });
    } else {
      last.pages.add(entry.pageNumber);
    }
  }

  // On multi-page tables, discard one-off footer summary box dividers that appear on only a minority of pages
  const minPagesRequired =
    pageNumbers.size >= 2 ? Math.max(2, Math.ceil(pageNumbers.size * 0.45)) : 1;
  const clustered = clusters.filter((c) => c.pages.size >= minPagesRequired).map((c) => c.x);

  // Must have at least 1 interior divider separating columns (not just outer page border!)
  const interior = clustered.filter((x) => x > tableMinX + 8 && x < tableMaxX - 8);
  if (interior.length < 1 || clustered.length < 3) return [];
  return clustered;
}

function buildIntervalsFromBoundaries(boundaries: number[]): ColumnInterval[] {
  const sorted = [...boundaries].sort((a, b) => a - b);
  const intervals: ColumnInterval[] = [];
  for (let i = 0; i < sorted.length - 1; i += 1) {
    intervals.push({
      minX: sorted[i],
      maxX: sorted[i + 1],
      center: (sorted[i] + sorted[i + 1]) / 2,
    });
  }
  return intervals;
}

function extractSegmentTable(
  blockLines: LineCluster[],
  segmentIndex: number,
  options: {
    vectorLines?: PdfVectorLine[];
    vectorColumnBoundaries?: number[];
    userOverride?: PdfTableUserOverride;
    yTolerance: number;
  }
): PdfTableSegment {
  const maxSpanCount = blockLines.reduce((m, l) => Math.max(m, l.spans.length), 0);
  const minDenseSpans = maxSpanCount >= 3 ? Math.min(3, maxSpanCount) : 2;
  const denseLines = blockLines.filter((l) => l.spans.length >= minDenseSpans);
  const anchorSource = denseLines.length >= 2 ? denseLines : blockLines;
  const pageSet = new Set(anchorSource.map((l) => l.pageNumber));

  // Normalize alternating-page book margins (recto/verso gutter shifts up to 36pt)
  const pageShiftMap = new Map<number, number>();
  if (pageSet.size > 1) {
    const firstPage = Math.min(...pageSet);
    const leftsByPage = new Map<number, number[]>();
    for (const l of anchorSource) {
      if (l.spans.length === 0) continue;
      const arr = leftsByPage.get(l.pageNumber) ?? [];
      arr.push(l.spans[0].x);
      leftsByPage.set(l.pageNumber, arr);
    }
    const baseLeft = computeMedian(leftsByPage.get(firstPage) ?? [], 0);
    for (const p of pageSet) {
      if (p === firstPage) {
        pageShiftMap.set(p, 0);
      } else {
        const shift = computeMedian(leftsByPage.get(p) ?? [], baseLeft) - baseLeft;
        pageShiftMap.set(p, Math.abs(shift) > 4 && Math.abs(shift) <= 36 ? shift : 0);
      }
    }
  }

  const shiftedX = (span: PdfPositionedTextItem): number => span.x - (pageShiftMap.get(span.pageNumber) ?? 0);

  const allSpans = anchorSource.flatMap((l) => l.spans);
  const tableMinY = Math.min(...anchorSource.map((l) => l.y));
  const tableMaxY = Math.max(...anchorSource.map((l) => l.y));
  const tableMinX = Math.min(...allSpans.map((s) => shiftedX(s)));
  const tableMaxX = Math.max(...allSpans.map((s) => shiftedX(s) + Math.max(8, s.width)));

  let extractionMode: PdfTableSegment['extractionMode'] = 'stream';
  let colIntervals: ColumnInterval[] = [];

  if (options.userOverride?.columnSplitsX && options.userOverride.columnSplitsX.length >= 1) {
    extractionMode = 'user_grid';
    const splits = [...options.userOverride.columnSplitsX].sort((a, b) => a - b);
    const bounds = [Math.min(tableMinX - 20, splits[0] - 80), ...splits, Math.max(tableMaxX + 20, splits[splits.length - 1] + 80)];
    colIntervals = buildIntervalsFromBoundaries(bounds);
  } else if (options.vectorColumnBoundaries && options.vectorColumnBoundaries.length >= 2) {
    extractionMode = 'lattice';
    colIntervals = [...options.vectorColumnBoundaries]
      .sort((a, b) => a - b)
      .map((x) => ({ minX: x, maxX: x + 40, center: x + 20 }));
  } else {
    const latticeDividers =
      options.vectorLines && options.vectorLines.length > 0
        ? detectLatticeVerticalDividers(
            options.vectorLines,
            pageSet,
            tableMinY,
            tableMaxY,
            tableMinX,
            tableMaxX
          )
        : [];

    if (latticeDividers.length >= 3) {
      extractionMode = 'lattice';
      colIntervals = buildIntervalsFromBoundaries(latticeDividers);
    } else {
      // Stream interval clustering: prefer numeric-dense high-column data rows (prevents overhanging headers/colspans from bridging columns!)
      const highColThreshold = maxSpanCount >= 4 ? Math.max(minDenseSpans, Math.ceil(maxSpanCount * 0.72)) : minDenseSpans;
      const columnDriverLines = anchorSource.filter((l) => l.spans.length >= highColThreshold);
      const numericDriverLines = columnDriverLines.filter((l) => {
        const numCount = l.spans.filter((s) => isStandaloneNumberToken(s.text)).length;
        return numCount >= Math.max(2, Math.floor(l.spans.length * 0.45));
      });
      const driverSource =
        numericDriverLines.length >= 3
          ? numericDriverLines
          : columnDriverLines.length >= 2
          ? columnDriverLines
          : anchorSource;
      const driverSpans = driverSource.flatMap((l) => l.spans);
      const spanBoxes = driverSpans
        .map((s) => {
          const sx = shiftedX(s);
          return {
            x0: sx,
            x1: sx + Math.max(6, s.width),
          };
        })
        .sort((a, b) => a.x0 - b.x0);

      const overlapTolerance = 2.5;
      for (const box of spanBoxes) {
        const matching = colIntervals.find(
          (col) => box.x0 <= col.maxX + overlapTolerance && box.x1 >= col.minX - overlapTolerance
        );
        if (matching) {
          matching.minX = Math.min(matching.minX, box.x0);
          matching.maxX = Math.max(matching.maxX, box.x1);
          matching.center = (matching.minX + matching.maxX) / 2;
        } else {
          colIntervals.push({ minX: box.x0, maxX: box.x1, center: (box.x0 + box.x1) / 2 });
        }
      }
      colIntervals.sort((a, b) => a.minX - b.minX);
    }
  }

  if (colIntervals.length === 0) {
    colIntervals = [{ minX: 0, maxX: 100, center: 50 }];
  }

  const snapColumnIndex = (x: number, width: number): number => {
    const s0 = x;
    const s1 = x + Math.max(2, width);
    const spanCenter = (s0 + s1) / 2;

    if (extractionMode === 'lattice' || extractionMode === 'user_grid') {
      const insideIdx = colIntervals.findIndex((c) => spanCenter >= c.minX && spanCenter <= c.maxX);
      if (insideIdx !== -1) return insideIdx;
    }

    let bestOverlapIdx = -1;
    let bestOverlap = 0;
    for (let i = 0; i < colIntervals.length; i += 1) {
      const col = colIntervals[i];
      const overlap = Math.min(s1, col.maxX) - Math.max(s0, col.minX);
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        bestOverlapIdx = i;
      }
    }
    if (bestOverlapIdx !== -1) return bestOverlapIdx;

    let bestIdx = 0;
    let bestDist = Math.abs(spanCenter - colIntervals[0].center);
    for (let i = 1; i < colIntervals.length; i += 1) {
      const dist = Math.abs(spanCenter - colIntervals[i].center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  // Preserve footer keyword lines even if fewer than minDenseSpans so we can isolate & prove arithmetic totals cleanly
  const candidateLines = blockLines.filter(
    (l) =>
      l.spans.length >= minDenseSpans ||
      l.spans.some((s) => FOOTER_LABEL_RE.test(s.text.trim()))
  );
  const tabularLines = candidateLines.length >= 2 ? candidateLines : anchorSource;

  let rawTable = tabularLines.map((line) => {
    const rowCells: Array<{ text: string; ocrConfidence?: number }> = Array.from(
      { length: colIntervals.length },
      () => ({ text: '' })
    );
    for (const span of line.spans) {
      const sx = extractionMode === 'lattice' || extractionMode === 'user_grid' ? span.x : shiftedX(span);
      const colIdx = snapColumnIndex(sx, span.width);
      const cell = rowCells[colIdx];
      cell.text = cell.text ? `${cell.text} ${span.text}` : span.text;
      if (span.ocrConfidence !== undefined) {
        cell.ocrConfidence =
          cell.ocrConfidence !== undefined
            ? Math.min(cell.ocrConfidence, span.ocrConfidence)
            : span.ocrConfidence;
      }
    }
    return {
      pageNumber: line.pageNumber,
      y: line.y,
      cells: rowCells,
    };
  });

  // In lattice mode, strip 100%-empty border/padding sliver columns produced by double-ruled cell boxes
  if (extractionMode === 'lattice' && colIntervals.length > 1) {
    const activeColIndices: number[] = [];
    for (let c = 0; c < colIntervals.length; c += 1) {
      const hasAnyText = rawTable.some((r) => r.cells[c]?.text.trim().length > 0);
      if (hasAnyText) activeColIndices.push(c);
    }
    if (activeColIndices.length > 0 && activeColIndices.length < colIntervals.length) {
      colIntervals = activeColIndices.map((idx) => colIntervals[idx]);
      rawTable = rawTable.map((r) => ({
        ...r,
        cells: activeColIndices.map((idx) => r.cells[idx]),
      }));
    }
  }

  // Find true header row (never treat a numeric/decimal data row as headers!)
  let headerRowIdx = rawTable.findIndex((row) => {
    const nonEmpty = row.cells.map((c) => c.text.trim()).filter(Boolean);
    const numericCount = nonEmpty.filter((t) => /^\(?[+-]?[\d., ]+-?\)?$/.test(t)).length;
    if (numericCount >= Math.max(2, Math.ceil(nonEmpty.length * 0.5))) return false;
    const keywordHits = nonEmpty.filter((t) => HEADER_KEYWORD_RE.test(t)).length;
    return keywordHits >= 2 || nonEmpty.length === colIntervals.length;
  });

  let headers: string[];
  let dataSliceStart: number;
  if (headerRowIdx === -1) {
    const firstNonEmpty = rawTable[0]?.cells.map((c) => c.text.trim()).filter(Boolean) ?? [];
    const firstNumericCount = firstNonEmpty.filter((t) => /^\(?[+-]?[\d., ]+-?\)?$/.test(t)).length;
    if (firstNumericCount >= Math.max(1, Math.floor(firstNonEmpty.length * 0.4))) {
      headers = colIntervals.map((_, idx) => `Column_${idx + 1}`);
      dataSliceStart = 0;
    } else {
      headers = rawTable[0].cells.map((c, idx) => c.text.trim() || `Column_${idx + 1}`);
      dataSliceStart = 1;
    }
  } else {
    headers = rawTable[headerRowIdx].cells.map((c, idx) => c.text.trim() || `Column_${idx + 1}`);
    dataSliceStart = headerRowIdx + 1;
  }

  // Filter repeated multi-page headers, separate footer/subtotal proof rows, and coalesce wrapped multi-line rows
  const dataLinesRaw = rawTable.slice(dataSliceStart).filter((line) => {
    const lineTexts = line.cells.map((c) => c.text.trim());
    return !lineTexts.every((t, i) => t === headers[i]);
  });

  let detectedFooterTotalCents: number | null = null;
  const nonFooterLines: typeof dataLinesRaw = [];

  for (const line of dataLinesRaw) {
    const nonEmpty = line.cells.map((c) => c.text.trim()).filter(Boolean);
    const hasFooterLabel = nonEmpty.some((txt) => FOOTER_LABEL_RE.test(txt));
    const hasDateOrId = nonEmpty.some(
      (txt) => /^\d{1,4}[./-]\d{1,2}[./-]\d{2,4}$/.test(txt) || /^[A-Z]{2,6}-\d+/i.test(txt)
    );
    if (hasFooterLabel && !hasDateOrId) {
      // Extract monetary value on the footer row as the document's declared total
      for (let c = nonEmpty.length - 1; c >= 0; c -= 1) {
        const parsedFooter = parseLocaleMoney(nonEmpty[c]);
        if (!parsedFooter.ambiguous && parsedFooter.cents !== null) {
          detectedFooterTotalCents = parsedFooter.cents;
          break;
        }
      }
      continue;
    }
    nonFooterLines.push(line);
  }

  // Wrapped multi-line row coalescing (only merge narrow 1-cell text continuations tightly under same parent page row)
  const coalescedLines: typeof nonFooterLines = [];
  const lineDySamples: number[] = [];
  for (let i = 1; i < nonFooterLines.length; i += 1) {
    if (nonFooterLines[i].pageNumber === nonFooterLines[i - 1].pageNumber) {
      const dy = nonFooterLines[i - 1].y - nonFooterLines[i].y;
      if (dy > 0 && dy < 60) lineDySamples.push(dy);
    }
  }
  const medianRowPitch = computeMedian(lineDySamples, 18);

  for (const line of nonFooterLines) {
    const prev = coalescedLines[coalescedLines.length - 1];
    const populatedIndices = line.cells
      .map((c, idx) => (c.text.trim().length > 0 ? idx : -1))
      .filter((idx) => idx !== -1);

    if (
      prev &&
      prev.pageNumber === line.pageNumber &&
      populatedIndices.length === 1 &&
      prev.y - line.y <= Math.max(15, medianRowPitch * 0.92)
    ) {
      const colIdx = populatedIndices[0];
      const txt = line.cells[colIdx].text.trim();
      const isDateOrMoney =
        /^\d{1,4}[./-]\d{1,2}[./-]\d{2,4}$/.test(txt) ||
        /^\(?[+-]?[\d., ]+-?\)?\s*(?:€|EUR|GBP|USD|CHF|£|\$)?$/i.test(txt) ||
        /^[A-Z]{2,6}-\d+/i.test(txt);
      if (!isDateOrMoney && prev.cells[colIdx].text.trim().length > 0) {
        prev.cells[colIdx].text = `${prev.cells[colIdx].text.trim()} ${txt}`;
        continue;
      }
    }
    coalescedLines.push({
      ...line,
      cells: line.cells.map((c) => ({ ...c })),
    });
  }

  let activeHeaders = headers;
  let activeCoalesced = coalescedLines;
  if (extractionMode === 'lattice' && colIntervals.length > 1) {
    const keptColIndices: number[] = [];
    for (let c = 0; c < colIntervals.length; c += 1) {
      const hasHeaderText = !/^Column_\d+$/.test(activeHeaders[c] ?? '');
      const hasDataText = activeCoalesced.some((l) => (l.cells[c]?.text.trim().length ?? 0) > 0);
      if (hasHeaderText || hasDataText) {
        keptColIndices.push(c);
      }
    }
    if (keptColIndices.length > 0 && keptColIndices.length < colIntervals.length) {
      colIntervals = keptColIndices.map((idx) => colIntervals[idx]);
      activeHeaders = keptColIndices.map((idx, newIdx) => {
        const h = activeHeaders[idx] ?? '';
        return /^Column_\d+$/.test(h) ? `Column_${newIdx + 1}` : h;
      });
      activeCoalesced = activeCoalesced.map((line) => ({
        ...line,
        cells: keptColIndices.map((idx) => line.cells[idx]),
      }));
    }
  }
  headers = activeHeaders;

  let detectedAmountSumCents = 0;

  const rows: PdfExtractedRow[] = activeCoalesced.map((line, rIdx) => {
    let hasFlaggedCell = false;
    const cells: PdfExtractedCell[] = line.cells.map((rawCell, cIdx) => {
      const text = rawCell.text.trim();
      const ocrLow = rawCell.ocrConfidence !== undefined && rawCell.ocrConfidence < 80;
      if (!text) {
        return {
          raw: '',
          normalised: '',
          type: 'text',
          cents: null,
          needsConfirmation: ocrLow,
          ocrConfidence: rawCell.ocrConfidence,
        };
      }

      const headerHint = (headers[cIdx] ?? '').toLowerCase();
      const hasDateHeader = /dat|zeit|time/.test(headerHint);
      const hasAmountHeader = /betrag|amount|preis|price|sum|umsatz|total|net|gross|eur|chf|usd|gbp|€|rate/.test(
        headerHint
      );
      const looksLikeDateText = /^\d{1,4}[./-]\d{1,2}[./-]\d{2,4}$/.test(text);
      const looksLikeCurrencyText = /[€$£]|eur|gbp|usd|chf/i.test(text);

      const isDateCell =
        (hasDateHeader && !hasAmountHeader && !looksLikeCurrencyText) ||
        (looksLikeDateText && !hasAmountHeader && !looksLikeCurrencyText);
      const looksLikeAmount =
        !isDateCell &&
        (hasAmountHeader || /^\(?[+-]?[\d.,'’ ]+-?\)?\s*(?:€|EUR|GBP|USD|CHF|£|\$)?$/i.test(text));

      if (isDateCell) {
        const parsedDate = parseLocaleDate(text);
        const needsConfirmation = parsedDate.ambiguous || ocrLow;
        if (needsConfirmation) hasFlaggedCell = true;
        return {
          raw: text,
          normalised: parsedDate.isoDate ?? text,
          type: 'date',
          cents: null,
          needsConfirmation,
          ocrConfidence: rawCell.ocrConfidence,
        };
      }

      if (looksLikeAmount && /\d/.test(text) && !/^[A-Z]{2,5}-\d+/i.test(text)) {
        const parsedMoney = parseLocaleMoney(text);
        if (!parsedMoney.ambiguous && parsedMoney.cents !== null) {
          detectedAmountSumCents += parsedMoney.cents;
          if (ocrLow) hasFlaggedCell = true;
          return {
            raw: text,
            normalised: (parsedMoney.cents / 100).toFixed(2),
            type: 'number',
            cents: parsedMoney.cents,
            currency: parsedMoney.currency,
            needsConfirmation: ocrLow,
            ocrConfidence: rawCell.ocrConfidence,
          };
        }
        hasFlaggedCell = true;
        return {
          raw: text,
          normalised: text,
          type: 'number',
          cents: null,
          currency: parsedMoney.currency,
          needsConfirmation: true,
          ocrConfidence: rawCell.ocrConfidence,
        };
      }

      if (ocrLow) {
        hasFlaggedCell = true;
      }

      return {
        raw: text,
        normalised: text,
        type: 'text',
        cents: null,
        needsConfirmation: ocrLow,
        ocrConfidence: rawCell.ocrConfidence,
      };
    });

    return {
      rowId: `pdf-row-${rIdx + 1}`,
      pageNumber: line.pageNumber,
      y: line.y,
      cells,
      hasFlaggedCell,
    };
  });

  const columnBoundariesX = [
    colIntervals[0].minX,
    ...colIntervals.slice(1).map((col, idx) => (colIntervals[idx].maxX + col.minX) / 2),
    colIntervals[colIntervals.length - 1].maxX,
  ];

  const arithmeticProofMatch =
    detectedFooterTotalCents !== null ? detectedAmountSumCents === detectedFooterTotalCents : null;

  return {
    tableIndex: segmentIndex,
    pageNumber: anchorSource[0]?.pageNumber ?? 1,
    headers,
    rows,
    columnBoundariesX,
    yMin: tableMinY,
    yMax: tableMaxY,
    detectedAmountSumCents,
    detectedFooterTotalCents,
    arithmeticProofMatch,
    extractionMode,
  };
}

/**
 * Pure deterministic Dual Lattice + Stream PDF coordinate clustering engine (shared between Browser & Node/Vitest).
 */
export function extractTableFromPositionedItems(
  items: PdfPositionedTextItem[],
  options?: {
    totalPages?: number;
    scannedPagesDetected?: number[];
    yTolerance?: number;
    minColumnGap?: number;
    vectorColumnBoundaries?: number[];
    vectorLines?: PdfVectorLine[];
    userOverride?: PdfTableUserOverride;
    skewAnglesByPage?: Record<number, number>;
    wasTruncatedByPageLimit?: boolean;
  }
): PdfTableExtractionResult {
  const yTolerance = options?.yTolerance ?? 4;
  const scannedPagesDetected = options?.scannedPagesDetected ?? [];
  const totalPages = options?.totalPages ?? Math.max(1, ...items.map((i) => i.pageNumber), 1);

  let nonEmpty = items
    .map((item) => ({ ...item, text: item.text.trim() }))
    .filter((item) => item.text.length > 0);

  if (options?.userOverride?.cropTopY !== undefined || options?.userOverride?.cropBottomY !== undefined) {
    const topY = options.userOverride.cropTopY ?? Infinity;
    const bottomY = options.userOverride.cropBottomY ?? -Infinity;
    nonEmpty = nonEmpty.filter((it) => it.y <= topY && it.y >= bottomY);
  }

  if (nonEmpty.length === 0) {
    return {
      headers: [],
      rows: [],
      totalPages,
      scannedPagesDetected,
      flaggedCellCount: 0,
      detectedAmountSumCents: 0,
      detectedFooterTotalCents: null,
      arithmeticProofMatch: null,
      segments: [],
      rawItems: items,
      vectorLines: options?.vectorLines,
      skewAnglesByPage: options?.skewAnglesByPage,
      wasTruncatedByPageLimit: options?.wasTruncatedByPageLimit,
    };
  }

  const lineSpans = buildLineSpans(nonEmpty, yTolerance, options?.minColumnGap, options?.vectorLines);
  const tableBlocks = segmentMultiTableBlocks(lineSpans);

  const segments: PdfTableSegment[] = tableBlocks.map((block, idx) =>
    extractSegmentTable(block, idx, {
      vectorLines: options?.vectorLines,
      vectorColumnBoundaries: options?.vectorColumnBoundaries,
      userOverride:
        idx === (options?.userOverride?.activeTableIndex ?? 0) ? options?.userOverride : undefined,
      yTolerance,
    })
  );

  const scoreSegment = (seg: PdfTableSegment): number => {
    const latticeBonus = seg.extractionMode === 'lattice' ? 40 : 0;
    const colScore = Math.min(seg.headers.length, 10) * 6;
    const rowScore = Math.min(seg.rows.length, 40) * 2;
    const numericHits = seg.rows.reduce(
      (sum, r) => sum + r.cells.filter((c) => c.type === 'number' || c.type === 'date').length,
      0
    );
    const prosePenalty = seg.headers.some((h) => h.length > 48) ? -25 : 0;
    return latticeBonus + colScore + rowScore + Math.min(numericHits, 30) + prosePenalty;
  };

  let bestDefaultIdx = 0;
  let bestScore = -1e9;
  segments.forEach((seg, idx) => {
    const sc = scoreSegment(seg);
    if (sc > bestScore) {
      bestScore = sc;
      bestDefaultIdx = idx;
    }
  });

  const requestedIdx = options?.userOverride?.activeTableIndex ?? bestDefaultIdx;
  const activeIdx = requestedIdx >= 0 && requestedIdx < segments.length ? requestedIdx : 0;
  const active = segments[activeIdx];

  if (!active) {
    return {
      headers: [],
      rows: [],
      totalPages,
      scannedPagesDetected,
      flaggedCellCount: 0,
      detectedAmountSumCents: 0,
      detectedFooterTotalCents: null,
      arithmeticProofMatch: null,
      segments: [],
      rawItems: items,
      vectorLines: options?.vectorLines,
      skewAnglesByPage: options?.skewAnglesByPage,
      wasTruncatedByPageLimit: options?.wasTruncatedByPageLimit,
    };
  }

  const flaggedCellCount = active.rows.reduce(
    (sum, r) => sum + r.cells.filter((c) => c.needsConfirmation).length,
    0
  );

  return {
    headers: active.headers,
    rows: active.rows,
    totalPages,
    scannedPagesDetected,
    flaggedCellCount,
    detectedAmountSumCents: active.detectedAmountSumCents,
    detectedFooterTotalCents: active.detectedFooterTotalCents,
    arithmeticProofMatch: active.arithmeticProofMatch,
    columnBoundariesX: active.columnBoundariesX,
    segments,
    activeTableIndex: activeIdx,
    extractionMode: active.extractionMode,
    wasTruncatedByPageLimit: options?.wasTruncatedByPageLimit,
    skewAnglesByPage: options?.skewAnglesByPage,
    vectorLines: options?.vectorLines,
    rawItems: items,
  };
}

/**
 * Generates a valid, self-contained synthetic 1-page PDF with selectable tabular rows
 * so users can test real PDF extraction locally with one click.
 */
export function generateSampleInvoicePdfBytes(): Uint8Array {
  const lines: Array<[number, number, string]> = [
    [48, 760, 'TabKlar Synthetic Supplier Statement (Fictional Demo)'],
    [48, 725, 'Date'],
    [140, 725, 'Invoice ID'],
    [250, 725, 'Description'],
    [440, 725, 'Amount'],
    [48, 702, '26.11.2026'],
    [140, 702, 'INV-401'],
    [250, 702, 'Thermal Flask Nord 750ml'],
    [440, 702, '1.250,50 EUR'],
    [48, 682, '24/11/2026'],
    [140, 682, 'INV-402'],
    [250, 682, 'Oak Desk Organiser'],
    [440, 682, '840,00 EUR'],
    [48, 662, '01/02/2026'],
    [140, 662, 'INV-403'],
    [250, 662, 'Modular Cable Sleeve'],
    [440, 662, '1.250'],
    [48, 642, '20.11.2026'],
    [140, 642, 'INV-404'],
    [250, 642, 'Credit Note Adjustment'],
    [440, 642, '-89,90 EUR'],
  ];

  const streamCommands = [
    'BT',
    '/F1 10 Tf',
    ...lines.map(([x, y, txt]) => `1 0 0 1 ${x} ${y} Tm (${txt.replace(/[()\\]/g, '\\$&')}) Tj`),
    'ET',
  ].join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamCommands.length} >>\nstream\n${streamCommands}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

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

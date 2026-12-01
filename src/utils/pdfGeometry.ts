import type { PdfPositionedTextItem, PdfVectorLine } from '../domain/pdfTableEngine';

export interface PdfOpsConstants {
  save: number;
  restore: number;
  transform: number;
  constructPath: number;
  moveTo: number;
  lineTo: number;
  rectangle: number;
  stroke?: number;
  closeStroke?: number;
  fill?: number;
}

export const PDF_OPS_DEFAULT: PdfOpsConstants = {
  save: 10,
  restore: 11,
  transform: 12,
  constructPath: 91,
  moveTo: 13,
  lineTo: 14,
  rectangle: 19,
  stroke: 20,
  closeStroke: 21,
  fill: 22,
};

export interface PdfViewportLike {
  width: number;
  height: number;
  transform: number[];
}

export interface PdfPageLike {
  rotate?: number;
  getViewport: (opts: { scale: number }) => PdfViewportLike;
  getTextContent: () => Promise<{ items: unknown[] }>;
  getOperatorList?: () => Promise<{ fnArray: number[]; argsArray: unknown[] }>;
}

function multiplyAffine(m1: number[], m2: number[]): number[] {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ];
}

function applyAffine(m: number[], x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

function extractVectorLinesFromOpList(
  opList: { fnArray: number[]; argsArray: unknown[] },
  vpTransform: number[],
  vpHeight: number,
  pageNumber: number,
  ops: PdfOpsConstants
): PdfVectorLine[] {
  const lines: PdfVectorLine[] = [];
  const stack: number[][] = [];
  let ctm: number[] = [1, 0, 0, 1, 0, 0];

  const toCanonical = (px: number, py: number): [number, number] => {
    const [cx, cy] = applyAffine(ctm, px, py);
    const [vx, vy] = applyAffine(vpTransform, cx, cy);
    return [vx, vpHeight - vy];
  };

  for (let i = 0; i < opList.fnArray.length; i += 1) {
    const fn = opList.fnArray[i];
    const args = opList.argsArray[i] as unknown[];

    if (fn === ops.save) {
      stack.push([...ctm]);
    } else if (fn === ops.restore) {
      ctm = stack.pop() ?? [1, 0, 0, 1, 0, 0];
    } else if (fn === ops.transform && Array.isArray(args) && args.length >= 6) {
      ctm = multiplyAffine(ctm, args.slice(0, 6).map(Number));
    } else if (fn === ops.constructPath && Array.isArray(args) && args.length >= 2) {
      const arg0 = args[0];
      const arg1 = args[1];

      // pdfjs-dist v5 format: args[0] = paintOp number, args[1] = [Float32Array] with interleaved DrawOPS (0=moveTo,1=lineTo,2=curveTo,3=quad,4=closePath)
      if (typeof arg0 === 'number' && Array.isArray(arg1) && arg1.length > 0 && arg1[0] && typeof (arg1[0] as ArrayLike<number>).length === 'number') {
        for (const bufRaw of arg1) {
          const buf = bufRaw as ArrayLike<number>;
          let iBuf = 0;
          let curX = 0;
          let curY = 0;
          let subStartX = 0;
          let subStartY = 0;

          while (iBuf < buf.length) {
            const drawOp = buf[iBuf];
            iBuf += 1;
            if (drawOp === 0 && iBuf + 1 < buf.length) {
              // moveTo(x, y)
              curX = Number(buf[iBuf]);
              curY = Number(buf[iBuf + 1]);
              subStartX = curX;
              subStartY = curY;
              iBuf += 2;
            } else if (drawOp === 1 && iBuf + 1 < buf.length) {
              // lineTo(x, y)
              const nx = Number(buf[iBuf]);
              const ny = Number(buf[iBuf + 1]);
              iBuf += 2;
              const [x1, y1] = toCanonical(curX, curY);
              const [x2, y2] = toCanonical(nx, ny);
              if (Math.hypot(x2 - x1, y2 - y1) >= 6) {
                lines.push({ x1, y1, x2, y2, pageNumber });
              }
              curX = nx;
              curY = ny;
            } else if (drawOp === 2 && iBuf + 5 < buf.length) {
              curX = Number(buf[iBuf + 4]);
              curY = Number(buf[iBuf + 5]);
              iBuf += 6;
            } else if (drawOp === 3 && iBuf + 3 < buf.length) {
              curX = Number(buf[iBuf + 2]);
              curY = Number(buf[iBuf + 3]);
              iBuf += 4;
            } else if (drawOp === 4) {
              // closePath -> line back to subpath start
              const [x1, y1] = toCanonical(curX, curY);
              const [x2, y2] = toCanonical(subStartX, subStartY);
              if (Math.hypot(x2 - x1, y2 - y1) >= 6) {
                lines.push({ x1, y1, x2, y2, pageNumber });
              }
              curX = subStartX;
              curY = subStartY;
            } else {
              break;
            }
          }
        }
        continue;
      }

      // Legacy pdfjs format fallback: args[0] = subOps[], args[1] = flat coords[]
      const subOpsRaw = arg0;
      const coordsRaw = arg1 as ArrayLike<number> | null | undefined;
      if (!coordsRaw) continue;

      const subOps: number[] = Array.isArray(subOpsRaw)
        ? subOpsRaw.map(Number)
        : typeof subOpsRaw === 'number'
          ? [subOpsRaw]
          : [];
      let cIdx = 0;
      let curX = 0;
      let curY = 0;

      for (const subOp of subOps) {
        if (subOp === ops.moveTo && cIdx + 1 < coordsRaw.length) {
          curX = Number(coordsRaw[cIdx]);
          curY = Number(coordsRaw[cIdx + 1]);
          cIdx += 2;
        } else if (subOp === ops.lineTo && cIdx + 1 < coordsRaw.length) {
          const nx = Number(coordsRaw[cIdx]);
          const ny = Number(coordsRaw[cIdx + 1]);
          cIdx += 2;
          const [x1, y1] = toCanonical(curX, curY);
          const [x2, y2] = toCanonical(nx, ny);
          const len = Math.hypot(x2 - x1, y2 - y1);
          if (len >= 6) {
            lines.push({ x1, y1, x2, y2, pageNumber });
          }
          curX = nx;
          curY = ny;
        } else if (subOp === ops.rectangle && cIdx + 3 < coordsRaw.length) {
          const rx = Number(coordsRaw[cIdx]);
          const ry = Number(coordsRaw[cIdx + 1]);
          const rw = Number(coordsRaw[cIdx + 2]);
          const rh = Number(coordsRaw[cIdx + 3]);
          cIdx += 4;
          const [p1x, p1y] = toCanonical(rx, ry);
          const [p2x, p2y] = toCanonical(rx + rw, ry + rh);
          const minX = Math.min(p1x, p2x);
          const maxX = Math.max(p1x, p2x);
          const minY = Math.min(p1y, p2y);
          const maxY = Math.max(p1y, p2y);
          if (maxX - minX >= 6 || maxY - minY >= 6) {
            lines.push({ x1: minX, y1: minY, x2: maxX, y2: minY, pageNumber, isRectEdge: true });
            lines.push({ x1: minX, y1: maxY, x2: maxX, y2: maxY, pageNumber, isRectEdge: true });
            lines.push({ x1: minX, y1: minY, x2: minX, y2: maxY, pageNumber, isRectEdge: true });
            lines.push({ x1: maxX, y1: minY, x2: maxX, y2: maxY, pageNumber, isRectEdge: true });
          }
        } else if (subOp === 15) {
          cIdx += 6; // curveTo
        } else if (subOp === 16 || subOp === 17) {
          cIdx += 4; // curveTo2 / curveTo3
        }
      }
    }
  }

  return lines;
}

export async function extractCanonicalPageData(
  page: PdfPageLike,
  pageNumber: number,
  ops: PdfOpsConstants = PDF_OPS_DEFAULT
): Promise<{
  items: PdfPositionedTextItem[];
  vectorLines: PdfVectorLine[];
  width: number;
  height: number;
}> {
  const viewport = page.getViewport({ scale: 1.0 });
  const content = await page.getTextContent();

  let sidewaysVerticalPosCount = 0; // +90° (b > 0)
  let sidewaysVerticalNegCount = 0; // -90° (b < 0)
  const rawItems: Array<{
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }> = [];

  for (const rawItem of content.items) {
    const item = rawItem as { str?: string; transform?: number[]; width?: number; height?: number };
    const text = typeof item.str === 'string' ? item.str.trim() : '';
    if (!text || !Array.isArray(item.transform) || item.transform.length < 6) continue;

    // Combine item transform with viewport transform to account for PDF /Rotate and MediaBox origin
    const combined = multiplyAffine(viewport.transform, item.transform);
    const vx = combined[4];
    const vy = combined[5];
    const canonicalX = vx;
    const canonicalY = viewport.height - vy;

    // Detect upright orientation of glyph vector in viewport space (vy is downward, so upright a>0, b≈0)
    const a = combined[0];
    const b = -combined[1];
    if (Math.abs(b) > Math.abs(a) * 1.5) {
      if (b > 0) sidewaysVerticalPosCount += 1;
      else sidewaysVerticalNegCount += 1;
    }

    const spanW = typeof item.width === 'number' && item.width > 0 ? item.width : Math.max(8, text.length * 5);
    const spanH = typeof item.height === 'number' && item.height > 0 ? item.height : 10;

    rawItems.push({
      text,
      x: canonicalX,
      y: canonicalY,
      width: spanW,
      height: spanH,
    });
  }

  let vectorLines: PdfVectorLine[] = [];
  if (typeof page.getOperatorList === 'function') {
    try {
      const opList = await page.getOperatorList();
      vectorLines = extractVectorLinesFromOpList(opList, viewport.transform, viewport.height, pageNumber, ops);
    } catch {
      vectorLines = [];
    }
  }

  // If majority of page text is drawn 90° rotated inside an unrotated MediaBox (landscape table printed sideways),
  // rotate canonical coordinates into upright horizontal reading frame.
  let outW = viewport.width;
  let outH = viewport.height;
  const totalCount = rawItems.length;
  const sidewaysCount = sidewaysVerticalPosCount + sidewaysVerticalNegCount;

  if (totalCount >= 4 && sidewaysCount / totalCount >= 0.6) {
    const rotateCW = sidewaysVerticalNegCount >= sidewaysVerticalPosCount;
    const rotatePt = (px: number, py: number): [number, number] =>
      rotateCW ? [viewport.height - py, px] : [py, viewport.width - px];

    outW = viewport.height;
    outH = viewport.width;

    for (const it of rawItems) {
      const [rx, ry] = rotatePt(it.x, it.y);
      it.x = rx;
      it.y = ry;
    }
    for (const seg of vectorLines) {
      const [x1, y1] = rotatePt(seg.x1, seg.y1);
      const [x2, y2] = rotatePt(seg.x2, seg.y2);
      seg.x1 = x1;
      seg.y1 = y1;
      seg.x2 = x2;
      seg.y2 = y2;
    }
  }

  const items: PdfPositionedTextItem[] = rawItems.map((it) => ({
    text: it.text,
    x: it.x,
    y: it.y,
    width: it.width,
    height: it.height,
    pageNumber,
  }));

  return { items, vectorLines, width: outW, height: outH };
}

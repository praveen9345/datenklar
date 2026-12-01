import React, { useEffect, useRef, useState } from 'react';
import { Columns3, Plus, RotateCcw, Scissors, Trash2 } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import type { PdfTableExtractionResult, PdfTableUserOverride } from '../domain/pdfTableEngine';
import { renderPdfPageToCanvas } from '../utils/pdfProcessor';

interface PdfVisualGridOverlayProps {
  locale: SupportedLocale;
  pdfBuffer: ArrayBuffer;
  extraction: PdfTableExtractionResult;
  currentOverride?: PdfTableUserOverride;
  onApplyOverride: (override: PdfTableUserOverride) => void;
  onResetOverride: () => void;
}

export const PdfVisualGridOverlay: React.FC<PdfVisualGridOverlayProps> = ({
  locale,
  pdfBuffer,
  extraction,
  currentOverride,
  onApplyOverride,
  onResetOverride,
}) => {
  const isDe = locale === 'de-DE';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pdfDims, setPdfDims] = useState<{ width: number; height: number }>({ width: 595, height: 842 });
  const [splitsX, setSplitsX] = useState<number[]>([]);
  const [cropTopY, setCropTopY] = useState<number>(842);
  const [cropBottomY, setCropBottomY] = useState<number>(0);
  const [draggingSplitIdx, setDraggingSplitIdx] = useState<number | null>(null);
  const [addMode, setAddMode] = useState(false);

  // Sync initial detected boundaries whenever extraction or page changes
  useEffect(() => {
    const activeSeg = extraction.segments?.[extraction.activeTableIndex ?? 0];
    const detectedInner =
      currentOverride?.columnSplitsX ??
      (extraction.columnBoundariesX && extraction.columnBoundariesX.length >= 3
        ? extraction.columnBoundariesX.slice(1, -1)
        : []);
    setSplitsX(detectedInner);
    setCropTopY(currentOverride?.cropTopY ?? (activeSeg ? Math.min(pdfDims.height, activeSeg.yMax + 24) : pdfDims.height));
    setCropBottomY(currentOverride?.cropBottomY ?? (activeSeg ? Math.max(0, activeSeg.yMin - 24) : 0));
  }, [extraction, currentOverride, pdfDims.height]);

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderPdfPageToCanvas(pdfBuffer, pageNumber, canvas)
      .then((dims) => {
        if (!active) return;
        setPdfDims({ width: dims.pdfWidth, height: dims.pdfHeight });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pdfBuffer, pageNumber]);

  const activeTotalPages = Math.max(1, extraction.totalPages);

  const clientXToPdfX = (clientX: number, rect: DOMRect) => {
    const ratio = (clientX - rect.left) / Math.max(1, rect.width);
    return Math.max(0, Math.min(pdfDims.width, ratio * pdfDims.width));
  };

  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingSplitIdx === null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nextX = Number(clientXToPdfX(e.clientX, rect).toFixed(1));
    setSplitsX((prev) =>
      prev.map((x, idx) => (idx === draggingSplitIdx ? nextX : x)).sort((a, b) => a - b)
    );
  };

  const handleOverlayClick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!addMode || draggingSplitIdx !== null) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nextX = Number(clientXToPdfX(e.clientX, rect).toFixed(1));
    setSplitsX((prev) => [...prev, nextX].sort((a, b) => a - b));
    setAddMode(false);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-950 flex items-center gap-2">
            <Columns3 className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <span>{isDe ? 'Visueller Spalten- & Bereichseditor' : 'Visual Column & Crop Grid Editor'}</span>
          </h4>
          <p className="text-xs text-slate-600 mt-0.5">
            {isDe
              ? 'Ziehen Sie blaue Spaltentrenner, fügen Sie per Klick neue Trenner hinzu oder grenzen Sie den Tabellenbereich ein.'
              : 'Drag blue column dividers, click to add new dividers, or adjust the vertical table crop area.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTotalPages > 1 && (
            <div className="inline-flex items-center gap-1.5 text-xs">
              <label htmlFor="grid-page-select" className="font-semibold text-slate-600">
                {isDe ? 'Seite:' : 'Page:'}
              </label>
              <select
                id="grid-page-select"
                value={pageNumber}
                onChange={(e) => setPageNumber(Number(e.target.value))}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-900"
              >
                {Array.from({ length: activeTotalPages }, (_, i) => i + 1).map((p) => (
                  <option key={p} value={p}>
                    {p} / {activeTotalPages}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAddMode((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
              addMode
                ? 'border-blue-700 bg-blue-50 text-blue-800'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDe ? (addMode ? 'Jetzt klicken…' : 'Trenner hinzufügen') : addMode ? 'Click canvas…' : 'Add divider'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetOverride();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDe ? 'Auto-Raster' : 'Auto grid'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onApplyOverride({
                activeTableIndex: extraction.activeTableIndex ?? 0,
                columnSplitsX: splitsX,
                cropTopY,
                cropBottomY,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer"
          >
            <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDe ? 'Mit Raster neu extrahieren' : 'Re-extract with grid'}</span>
          </button>
        </div>
      </div>

      {/* Top/Bottom vertical crop controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 rounded-lg p-3 border border-slate-200">
        <label className="flex items-center justify-between gap-3">
          <span className="font-semibold text-slate-700 shrink-0">
            {isDe ? 'Tabellen-Start (oben):' : 'Table top bound:'}
          </span>
          <input
            type="range"
            min={Math.round(cropBottomY + 20)}
            max={Math.round(pdfDims.height)}
            value={Math.round(cropTopY)}
            onChange={(e) => setCropTopY(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
          <span className="font-mono text-slate-600 w-10 text-right">{Math.round(cropTopY)}</span>
        </label>
        <label className="flex items-center justify-between gap-3">
          <span className="font-semibold text-slate-700 shrink-0">
            {isDe ? 'Tabellen-Ende (unten):' : 'Table bottom bound:'}
          </span>
          <input
            type="range"
            min={0}
            max={Math.round(Math.max(20, cropTopY - 20))}
            value={Math.round(cropBottomY)}
            onChange={(e) => setCropBottomY(Number(e.target.value))}
            className="w-full accent-blue-700"
          />
          <span className="font-mono text-slate-600 w-10 text-right">{Math.round(cropBottomY)}</span>
        </label>
      </div>

      {/* Rendered PDF Page + Interactive Divider Lines */}
      <div
        className={`relative mx-auto w-full max-w-3xl overflow-hidden rounded-lg border border-slate-300 bg-slate-100 select-none ${
          addMode ? 'cursor-crosshair' : ''
        }`}
        onPointerMove={handleOverlayPointerMove}
        onPointerUp={() => setDraggingSplitIdx(null)}
        onPointerLeave={() => setDraggingSplitIdx(null)}
        onClick={handleOverlayClick}
      >
        <canvas ref={canvasRef} className="block w-full h-auto" />

        {/* Crop shaded outside regions */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bg-slate-900/20 border-b-2 border-dashed border-emerald-600"
          style={{
            height: `${Math.max(0, Math.min(100, ((pdfDims.height - cropTopY) / pdfDims.height) * 100))}%`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 bg-slate-900/20 border-t-2 border-dashed border-emerald-600"
          style={{
            height: `${Math.max(0, Math.min(100, (cropBottomY / pdfDims.height) * 100))}%`,
          }}
        />

        {/* Vertical Column Split Lines */}
        {splitsX.map((splitX, idx) => {
          const leftPct = (splitX / Math.max(1, pdfDims.width)) * 100;
          return (
            <div
              key={`${idx}-${Math.round(splitX)}`}
              style={{ left: `${leftPct}%` }}
              className="absolute inset-y-0 -ml-1.5 w-3 flex flex-col items-center group"
            >
              <button
                type="button"
                aria-label={isDe ? `Spaltentrenner ${idx + 1} verschieben` : `Drag column divider ${idx + 1}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDraggingSplitIdx(idx);
                }}
                className="h-full w-0.5 bg-blue-600 group-hover:w-1 cursor-ew-resize relative"
              >
                <span className="absolute top-2 -left-2 h-4 w-4 rounded-full bg-blue-700 border border-white shadow-xs" />
              </button>
              <button
                type="button"
                aria-label={isDe ? `Spaltentrenner ${idx + 1} entfernen` : `Remove column divider ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSplitsX((prev) => prev.filter((_, i) => i !== idx));
                }}
                className="absolute bottom-2 rounded-full bg-red-600 text-white p-0.5 shadow-xs hover:bg-red-700 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

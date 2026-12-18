import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Download, Eye, FileCheck2, Lock, Printer, Sparkles, Upload } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';
import { parseInvoiceForViewing, invoiceLinesToCsv, invoiceExcelRows, type ViewableInvoice } from '../features/einvoice/engine/invoiceViewer';
import { buildSampleXRechnungValidFile } from '../features/einvoice/samples/syntheticSamples';
import { SafeValidationException } from '../features/einvoice/engine/safeErrors';
import { trackSuccessfulUse } from '../utils/telemetryClient';
import { getRowsScaleBucket } from '../config/telemetry';

function download(content: BlobPart, mime: string, filename: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const fmtDate = (v?: string) => v && /^\d{8}$/.test(v) ? `${v.slice(0,4)}-${v.slice(4,6)}-${v.slice(6,8)}` : (v ?? '—');

export default function EInvoiceViewerPage({ locale }: { locale: SupportedLocale }) {
  const { t } = useTranslation('einvoice');
  const [inv, setInv] = useState<ViewableInvoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const m = inv?.model;
  const cur = m?.currencyCode ?? 'EUR';
  const money = (v?: string) => v === undefined ? '—' : `${v} ${cur}`;

  async function handle(file: File) {
    setError(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const parsed = await parseInvoiceForViewing({ bytes, filename: file.name, mimeType: file.type, locale });
      setInv(parsed);
      trackSuccessfulUse({ tool: 'einvoice', action: 'validate', locale, isSample: file.name.includes('sample'), scaleBucket: getRowsScaleBucket(parsed.model.lines.length) });
    } catch (e) {
      setInv(null);
      setError(e instanceof SafeValidationException ? e.safeError.fallbackMessage : String(e));
    }
  }
  async function downloadExcel() {
    if (!inv) return;
    const writeXlsxFile = (await import('write-excel-file/browser')).default;
    const rows = invoiceExcelRows(inv).map(r => r.map(c => typeof c === 'number' ? { type: Number, value: c } : { type: String, value: String(c).replace(/^[=+\-@]/, "'$&") }));
    const blob = await writeXlsxFile(rows as never, { sheet: 'Invoice' }).toBlob();
    download(blob, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', `tabklar-${m?.invoiceNumber ?? 'invoice'}.xlsx`);
  }
  const party = (name?: string, lines?: string[], postcode?: string, city?: string, country?: string, vat?: string) => (
    <div className="space-y-0.5 text-sm text-slate-800">
      <p className="font-bold text-slate-950">{name ?? '—'}</p>
      {(lines ?? []).map((l, i) => <p key={i}>{l}</p>)}
      <p>{[postcode, city].filter(Boolean).join(' ')}</p>
      {country && <p>{country}</p>}
      {vat && <p>{t('viewer.vatId')}: {vat}</p>}
    </div>);

  return (<>
    <SeoHead routeKey="einvoiceViewer" locale={locale} />
    <div className="py-10 sm:py-14 bg-slate-50 min-h-[70vh]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <header className="space-y-3 max-w-3xl print:hidden">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-900">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />{t('viewer.localIndicator')}</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">{t('viewer.heading')}</h1>
          <p className="text-base text-slate-700 leading-relaxed">{t('viewer.supporting')}</p>
          <p className="text-sm text-slate-600">{t('viewer.honestNote')}{' '}
            <Link className="font-semibold text-blue-800 underline" to={ROUTE_MAP.einvoiceValidator[locale]}>{t('viewer.checkLink')}</Link></p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-4 print:hidden">
          <label htmlFor="einvoice-viewer-input" className="block text-sm font-bold text-slate-950">{t('viewer.fileLabel')}</label>
          <input ref={inputRef} id="einvoice-viewer-input" type="file" accept=".xml,.pdf,application/xml,text/xml,application/pdf"
            onChange={e => e.target.files?.[0] && handle(e.target.files[0])}
            className="block w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-700 file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-white cursor-pointer" />
          <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f) handle(f); }}
            className={`rounded-xl border-2 border-dashed p-5 text-center ${drag ? 'border-blue-600 bg-blue-50' : 'border-slate-300 bg-slate-50/70'}`}>
            <Upload className="h-6 w-6 text-blue-700 mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm font-semibold">{t('viewer.dropzoneTitle')}</p>
            <p className="text-xs text-slate-600 mt-1">{t('viewer.dropzoneHint')}</p>
          </div>
          <button type="button" id="einvoice-viewer-sample" onClick={() => handle(buildSampleXRechnungValidFile())}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-50 cursor-pointer">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />{t('viewer.sample')}</button>
          {error && <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-950">
            <strong>{t('viewer.errorTitle')}:</strong> {error}</div>}
        </section>

        {inv && m && (
          <article id="invoice-view" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-950 flex items-center gap-2">
                  <Eye className="h-6 w-6 text-blue-700 print:hidden" aria-hidden="true" />
                  {m.documentType === 'CREDIT_NOTE' ? t('viewer.creditNote') : t('viewer.invoice')} {m.invoiceNumber ?? ''}</h2>
                <p className="text-sm text-slate-600">{inv.syntax} · {inv.profile}
                  {inv.extractedFromPdf && <> · {t('viewer.extractedFromPdf', { name: inv.extractedFromPdf.attachmentFilename })}</>}</p>
              </div>
              <dl className="text-sm text-slate-700 space-y-0.5">
                <div className="flex gap-2"><dt className="font-semibold">{t('viewer.issueDate')}:</dt><dd>{fmtDate(m.issueDate)}</dd></div>
                {m.dueDate && <div className="flex gap-2"><dt className="font-semibold">{t('viewer.dueDate')}:</dt><dd>{fmtDate(m.dueDate)}</dd></div>}
                {m.buyerReference && <div className="flex gap-2"><dt className="font-semibold">{t('viewer.buyerReference')}:</dt><dd>{m.buyerReference}</dd></div>}
              </dl>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              <section><h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">{t('viewer.seller')}</h3>
                {party(m.sellerName, m.sellerAddressLines, m.sellerPostcode, m.sellerCity, m.sellerCountryCode, m.sellerVatId)}</section>
              <section><h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">{t('viewer.buyer')}</h3>
                {party(m.buyerName, m.buyerAddressLines, m.buyerPostcode, m.buyerCity, m.buyerCountryCode, m.buyerVatId)}</section>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-300 text-left text-slate-600">
                  <th className="py-2 pr-2">{t('viewer.line')}</th><th className="py-2 pr-2">{t('viewer.description')}</th>
                  <th className="py-2 pr-2 text-right">{t('viewer.quantity')}</th><th className="py-2 pr-2 text-right">{t('viewer.unitPrice')}</th>
                  <th className="py-2 pr-2 text-right">{t('viewer.vat')}</th><th className="py-2 text-right">{t('viewer.netAmount')}</th></tr></thead>
                <tbody>{m.lines.map((l, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2 pr-2">{l.lineId}</td><td className="py-2 pr-2">{l.name ?? '—'}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{l.quantityLexical ?? '—'} {l.unitCode ?? ''}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{money(l.priceAmountLexical)}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{l.vatRatePercent ? `${l.vatRatePercent} %` : '—'}</td>
                    <td className="py-2 text-right tabular-nums font-semibold">{money(l.lineExtensionAmountLexical)}</td></tr>))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap justify-between gap-6">
              <section className="text-sm text-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">{t('viewer.payment')}</h3>
                {m.iban && <p>{t('viewer.iban')}: <span className="tabular-nums">{m.iban}</span></p>}
                {m.bic && <p>{t('viewer.bic')}: {m.bic}</p>}
              </section>
              <dl className="text-sm space-y-1 min-w-56">
                <div className="flex justify-between gap-8"><dt>{t('viewer.netTotal')}</dt><dd className="tabular-nums">{money(m.taxExclusiveAmountLexical)}</dd></div>
                {m.taxSubtotals.map((s, i) => <div key={i} className="flex justify-between gap-8 text-slate-600">
                  <dt>{t('viewer.vat')} {s.ratePercentLexical ?? ''} %</dt><dd className="tabular-nums">{money(s.taxAmountLexical)}</dd></div>)}
                <div className="flex justify-between gap-8"><dt>{t('viewer.vatTotal')}</dt><dd className="tabular-nums">{money(m.taxTotalAmountLexical)}</dd></div>
                <div className="flex justify-between gap-8 border-t border-slate-300 pt-1 font-extrabold text-slate-950">
                  <dt>{t('viewer.payable')}</dt><dd className="tabular-nums">{money(m.payableAmountLexical)}</dd></div>
              </dl>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer">
                <Printer className="h-4 w-4" aria-hidden="true" />{t('viewer.print')}</button>
              <button type="button" onClick={() => download(inv.xmlString, 'application/xml', inv.xmlFilename)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
                <Download className="h-4 w-4" aria-hidden="true" />{t('viewer.downloadXml')}</button>
              <button type="button" onClick={() => download(invoiceLinesToCsv(inv), 'text/csv;charset=utf-8', `tabklar-${m.invoiceNumber ?? 'invoice'}.csv`)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
                <Download className="h-4 w-4" aria-hidden="true" />{t('viewer.downloadCsv')}</button>
              <button type="button" onClick={downloadExcel} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
                <Download className="h-4 w-4" aria-hidden="true" />{t('viewer.downloadExcel')}</button>
              <Link to={ROUTE_MAP.einvoiceValidator[locale]} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3.5 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-50">
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />{t('viewer.checkLink')}</Link>
            </div>
          </article>
        )}

        <section className="space-y-3 print:hidden">
          <h2 className="text-xl font-bold text-slate-950">{t('viewer.faqTitle')}</h2>
          {(t('viewer.faq', { returnObjects: true }) as unknown as Array<{q:string;a:string}>).map((f, i) => (
            <details key={i} className="rounded-xl border border-slate-200 bg-white p-4">
              <summary className="font-semibold cursor-pointer">{f.q}</summary><p className="text-sm text-slate-700 mt-2">{f.a}</p></details>))}
        </section>
      </div>
    </div>
  </>);
}

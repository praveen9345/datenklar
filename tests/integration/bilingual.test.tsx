import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, beforeEach, vi, afterEach } from 'vitest';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../src/i18n/index';
import { AssessmentProvider } from '../../src/context/AssessmentContext';
import { AppRoutes } from '../../src/App';
import { ControlTotalDesigner } from '../../src/components/interactive/ControlTotalDesigner';
import { DataQualityPreview } from '../../src/components/interactive/DataQualityPreview';
import { EInvoiceDemo } from '../../src/components/interactive/EInvoiceDemo';

afterEach(() => { vi.unstubAllGlobals(); });

function renderAtRoute(initialPath: string) {
  window.localStorage.clear();
  return render(
    <I18nextProvider i18n={i18n}>
      <AssessmentProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <AppRoutes />
        </MemoryRouter>
      </AssessmentProvider>
    </I18nextProvider>
  );
}

describe('Bilingual Integration Tests', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.head.innerHTML = '';
  });

  it('preserves request form state across German to English language switch', async () => {
    renderAtRoute('/de/dateipruefung');

    const pdfOption = await screen.findByLabelText(/PDF-Tabelle in Excel übertragen/i);
    fireEvent.click(pdfOption);

    const companyInput = screen.getByLabelText(/Unternehmen \/ Organisation/i) as HTMLInputElement;
    fireEvent.change(companyInput, { target: { value: 'Bauer Logistik GmbH' } });

    const switchToEn = screen.getAllByRole('button', { name: /Zu Englisch wechseln/i })[0];
    fireEvent.click(switchToEn);

    const enPdfOption = (await screen.findByLabelText(/Transfer a PDF table to Excel/i)) as HTMLInputElement;
    expect(enPdfOption.checked).toBe(true);
    const enCompanyInput = screen.getByLabelText(/Company \/ organisation/i) as HTMLInputElement;
    expect(enCompanyInput.value).toBe('Bauer Logistik GmbH');
  });

  it('shows localized validation errors in English when privacy checkboxes are missing', async () => {
    renderAtRoute('/en/file-assessment');
    const submitBtn = await screen.findByRole('button', { name: /Submit non-binding file assessment/i });
    fireEvent.click(submitBtn);

    expect(await screen.findByText(/Please review the highlighted fields/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Please confirm all three privacy acknowledgements/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByLabelText(/I have removed or anonymised unnecessary personal data/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('renders localized Thank You page with project reference and target email recipient', async () => {
    renderAtRoute('/de/danke?ref=DK-2026-7777');
    const matches = await screen.findAllByText(/DK-2026-7777/);
    expect(matches.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/innerhalb von zwei Werktagen/i)).toBeInTheDocument();
    expect(screen.getAllByText(/gratis\.webseite26@gmail\.com/i).length).toBeGreaterThanOrEqual(1);
  });

  it('sets localized metadata, canonical, hreflang, and JSON-LD structured data', async () => {
    renderAtRoute('/en/pdf-to-excel');
    await screen.findByRole('heading', { level: 1, name: /PDF to Excel with Validation Checks/i });

    await waitFor(() => {
      expect(document.documentElement.lang).toBe('en-GB');
      expect(document.title).toContain('PDF Table to Excel');
      const deAlt = document.head.querySelector('link[hreflang="de-DE"]') as HTMLLinkElement | null;
      const atAlt = document.head.querySelector('link[hreflang="de-AT"]') as HTMLLinkElement | null;
      const chAlt = document.head.querySelector('link[hreflang="de-CH"]') as HTMLLinkElement | null;
      const enGenericAlt = document.head.querySelector('link[hreflang="en"]') as HTMLLinkElement | null;
      const enAlt = document.head.querySelector('link[hreflang="en-GB"]') as HTMLLinkElement | null;
      const canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      expect(deAlt?.href).toContain('/de/pdf-in-excel');
      expect(atAlt?.href).toContain('/de/pdf-in-excel');
      expect(chAlt?.href).toContain('/de/pdf-in-excel');
      expect(enGenericAlt?.href).toContain('/en/pdf-to-excel');
      expect(enAlt?.href).toContain('/en/pdf-to-excel');
      expect(canonical?.href).toContain('/en/pdf-to-excel');
      const ldScripts = document.head.querySelectorAll('script[data-tabklar-ld="true"]');
      expect(ldScripts.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('renders temporary 0 EUR launch promo with strikethrough regular prices, switches monthly/annual, and activates server-verified Pro license cleanly across DE/EN', async () => {
    const { container } = renderAtRoute('/de/preise');
    expect(await screen.findByRole('heading', { level: 1, name: /Klare, faire Preise|Start-Aktion/i })).toBeInTheDocument();
    expect(document.body.textContent).toContain('0 €');
    expect(document.body.textContent).toContain('5 €');
    expect(document.body.textContent).toContain('29 €');
    expect(container.querySelectorAll('del').length).toBeGreaterThanOrEqual(2);

    const annualBtnDe = screen.getByRole('button', { name: /Jährlich \(-20 %\)/i });
    fireEvent.click(annualBtnDe);
    expect(document.body.textContent).toContain('4 €');
    expect(document.body.textContent).toContain('23 €');
    fireEvent.click(screen.getByRole('button', { name: /^Monatlich$/i }));

    // Server-verified licensing: mock the Netlify verification function.
    const expiryIso = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString();
    vi.stubGlobal('fetch', vi.fn(async () =>
      new Response(JSON.stringify({ valid: true, tier: 'pro', expiry: expiryIso }), { status: 200 })
    ));
    const proKey = `TK1.pro.${Math.floor(Date.now() / 1000) + 365 * 24 * 3600}.testnonce1.${'A'.repeat(43)}`;
    const input = screen.getByPlaceholderText('TK1.pro.…');
    fireEvent.change(input, { target: { value: proKey } });
    fireEvent.click(screen.getByRole('button', { name: /Schlüssel aktivieren/i }));

    expect(await screen.findByText(/Pro-Pass auf diesem Gerät aktiv/i)).toBeInTheDocument();

    const switchToEn = screen.getAllByRole('button', { name: /Zu Englisch wechseln/i })[0];
    fireEvent.click(switchToEn);
    expect(await screen.findByRole('heading', { level: 1, name: /Transparent, Fair Pricing|Launch Offer/i })).toBeInTheDocument();
    expect(document.body.textContent).toContain('€0');
    expect(document.body.textContent).toContain('€5');
    expect(document.body.textContent).toContain('€29');
    expect(screen.getByText(/PRO PASS active on this device/i)).toBeInTheDocument();
  });

  it('handles unknown/malformed URL prefix via fallback language redirect and surfaces notice', async () => {
    renderAtRoute('/fr/invalid-page');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Excel-Berichte bereinigen|Clean spreadsheets/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Unbekanntes Sprachpräfix in der URL|Unrecognised URL language prefix/i)
    ).toBeInTheDocument();
  });

  it('preserves user-modified wizard choice when URL carries ?service= during language switch', async () => {
    renderAtRoute('/de/dateipruefung?service=excel_cleanup');

    const automationOption = (await screen.findByLabelText(/Wiederkehrenden Monatsbericht automatisieren/i)) as HTMLInputElement;
    fireEvent.click(automationOption);
    expect(automationOption.checked).toBe(true);

    const switchToEn = screen.getAllByRole('button', { name: /Zu Englisch wechseln/i })[0];
    fireEvent.click(switchToEn);

    const enAutomationOption = (await screen.findByLabelText(/Automate a recurring monthly report/i)) as HTMLInputElement;
    expect(enAutomationOption.checked).toBe(true);
  });

  it('renders English privacy page cleanly without German strings and redirects removed /en/legal-notice route', async () => {
    const privacyView = renderAtRoute('/en/privacy');
    expect(await screen.findByRole('heading', { level: 1, name: /Privacy Policy/i })).toBeInTheDocument();
    expect(document.body.textContent).toContain('Publication blocked');
    expect(document.body.textContent).not.toContain('PLATZHALTER');
    privacyView.unmount();

    renderAtRoute('/en/legal-notice');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /Clean spreadsheets|Excel-Berichte bereinigen/i,
      })
    ).toBeInTheDocument();
  });

  it('updates ControlTotalDesigner output and reconciliation status reactively across inputs', async () => {
    await i18n.changeLanguage('en-GB');
    render(
      <I18nextProvider i18n={i18n}>
        <ControlTotalDesigner locale="en-GB" />
      </I18nextProvider>
    );

    expect(document.body.textContent).toContain('€85,180.20');
    expect(screen.getByText(/Amount reconciles; three records are in the exception list/i)).toBeInTheDocument();

    const excludedInput = screen.getByLabelText(/Legitimately excluded amount/i);
    fireEvent.change(excludedInput, { target: { value: '249.98' } });
    expect(screen.getByText(/Difference exceeds acceptable tolerance/i)).toBeInTheDocument();

    const toleranceInput = screen.getByLabelText(/Acceptable rounding tolerance/i);
    fireEvent.change(toleranceInput, { target: { value: '0.05' } });
    expect(screen.getByText(/Amount reconciles; three records are in the exception list/i)).toBeInTheDocument();
  });

  it('renders locale-appropriate affectedRows and currency formats in DataQualityPreview', async () => {
    await i18n.changeLanguage('en-GB');
    const { rerender } = render(
      <I18nextProvider i18n={i18n}>
        <DataQualityPreview locale="en-GB" />
      </I18nextProvider>
    );
    fireEvent.click(screen.getByLabelText(/Source and output totals differ/i));
    expect(screen.getByText(/Batch summary \(-€1,250\.50\)/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('-1.250,50 €');

    await i18n.changeLanguage('de-DE');
    rerender(
      <I18nextProvider i18n={i18n}>
        <DataQualityPreview locale="de-DE" />
      </I18nextProvider>
    );
    expect(screen.getByText(/Stapelsumme \(-1\.250,50 €\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Zeile 2 \(ORD-1041\)/i)).toBeInTheDocument();
  });

  it('renders Guides hub filters and preserves matching guide article across DE/EN language switch with TechArticle JSON-LD', async () => {
    const hubView = renderAtRoute('/de/ratgeber');
    expect(
      await screen.findByRole('heading', { level: 1, name: /Ratgeber für automatisierte Excel-, CSV- & PDF-Prozesse/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'PDF & OCR' }));
    expect(screen.getByText(/PDF-Tabellen und Kontoauszüge DSGVO-freundlich/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'E-Rechnungen' }));
    expect(screen.getByText(/XRechnung lokal im Browser prüfen/i)).toBeInTheDocument();
    hubView.unmount();

    renderAtRoute('/de/ratgeber/datev-csv-excel-bereinigen-ohne-cloud');
    expect(
      await screen.findByRole('heading', { level: 1, name: /DATEV-, Lexware- & Shop-CSV-Dateien DSGVO-freundlich/i })
    ).toBeInTheDocument();

    await waitFor(() => {
      const ldTexts = Array.from(document.head.querySelectorAll('script[data-tabklar-ld="true"]')).map(
        (n) => n.textContent || ''
      );
      expect(ldTexts.some((t) => t.includes('"TechArticle"'))).toBe(true);
      expect(ldTexts.some((t) => t.includes('"HowTo"'))).toBe(true);
      expect(ldTexts.some((t) => t.includes('"FAQPage"'))).toBe(true);
    });

    const switchToEn = screen.getAllByRole('button', { name: /Zu Englisch wechseln/i })[0];
    fireEvent.click(switchToEn);
    expect(
      await screen.findByRole('heading', { level: 1, name: /How to Clean EU, UK & DATEV CSV Exports/i })
    ).toBeInTheDocument();
  });

  it('renders EInvoiceDemo across DE/EN, switches valid/faulty scenarios, and toggles inspection tabs', async () => {
    await i18n.changeLanguage('en-GB');
    render(
      <I18nextProvider i18n={i18n}>
        <MemoryRouter>
          <EInvoiceDemo locale="en-GB" />
        </MemoryRouter>
      </I18nextProvider>
    );

    expect(screen.getByText(/E-invoice validation with fictional XML data/i)).toBeInTheDocument();
    expect(screen.getAllByText(/DEMO-2026-01/).length).toBeGreaterThanOrEqual(1);

    // Switch to faulty scenario missing BT-10
    fireEvent.click(screen.getByRole('button', { name: /Faulty: Missing BT-10/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Rule findings/i }));
    expect(screen.getAllByText(/BR-DE-15/).length).toBeGreaterThanOrEqual(1);

    // Switch to decimal totals tab
    fireEvent.click(screen.getByRole('tab', { name: /Decimal totals/i }));
    expect(screen.getAllByText(/1,190\.00/).length).toBeGreaterThanOrEqual(1);

    // Switch to redacted evidence JSON tab
    fireEvent.click(screen.getByRole('tab', { name: /Evidence report/i }));
    expect(screen.getAllByText(/"extractedValuesIncluded": false/).length).toBeGreaterThanOrEqual(1);
  });
});

# TabKlar – Zweisprachige B2B-Datenservice- & Browser-Werkzeug-Anwendung (Deutsch)

Zweisprachige statische Webanwendung (`de-DE` & `en-GB`) mit automatisierter **Excel- & CSV-Bereinigung**, **PDF-zu-Excel-Konvertierung**, **Monatsbericht-Konsolidierung**, **Netlify-Forms-Anfrageerfassung** und konfigurierbaren **Mollie-Zahlungslinks**.

Alle Berechnungen, Bereinigungsregeln, Tabellenerkennungen, Konsolidierungen und Excel-Exporte laufen **rein regelbasiert direkt im Browser** über Web Worker und Open-Source-Bibliotheken — **ohne KI-APIs, ohne Server-Backend und ohne Datenbank-Geheimschlüssel**.

## 1. Schnellstart ohne manuelle Einrichtung

Voraussetzung ist **Node.js 22+**. Für den lokalen Start sind weder eine `.env`-Datei noch manuelle Schlüssel nötig:

```bash
npm install
npm run dev
```

Öffnen Sie `http://localhost:3000` und testen Sie die Werkzeuge direkt unter `/de/werkzeug` (oder `/en/workspace`).

## 2. Statisches Netlify-Deployment (`dist/`)

```bash
npm run build
```

Laden Sie den erzeugten Ordner `dist/` direkt per **Netlify Drop** (`app.netlify.com/drop`) hoch oder verbinden Sie Ihr Git-Repository (`netlify.toml` ist bereits auf `publish = "dist"` und SPA-Routing konfiguriert).

- **Projektanfragen (Netlify Forms)**: Das Formular `tabklar-assessment` in `index.html` speichert Anfragen automatisch ohne Backend-Code im Netlify-Dashboard.
- **Künftige Mollie-Zahlungen (ohne Server)**: Tragen Sie Ihre öffentlichen `https://payment.mollie.com/...`-Links in `src/config/payments.ts` ein und bauen Sie `dist/` neu.

## 3. Unternehmensdaten & Inhalte anpassen

- **Betreiber, Impressum & Kontakt**: `src/config/business.ts`
- **Preispakete & Leistungsgrenzen**: `src/config/pricing.ts`
- **Mollie-Zahlungslinks**: `src/config/payments.ts`
- **Übersetzungen (`de-DE` & `en-GB`)**: `src/i18n/de-DE/*.json` und `src/i18n/en-GB/*.json`

## 4. Prüfungen & Dokumentation

- `npm run check:i18n` — Deutsche und englische Übersetzungsparität prüfen
- `npm run check:seo` — Lokalisierte `sitemap.xml` und `hreflang`-Verknüpfungen prüfen
- `npm run check:production` — Betreiber-, Rechts- und Domain-Prüfungen vor Veröffentlichung ausführen
- `npm test` — Unit- und Integrationstests ausführen
- Deployment- & Sicherheitsdoku: [`DEPLOYMENT.md`](./DEPLOYMENT.md), [`PRODUCTION_CHECKLIST.md`](./PRODUCTION_CHECKLIST.md), [`SECURITY.md`](./SECURITY.md)

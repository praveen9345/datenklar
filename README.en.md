# TabKlar – Bilingual B2B Data Service & Automated Browser Workspace (English)

Bilingual static web application (`de-DE` & `en-GB`) featuring automated **Excel & CSV Cleanup**, **PDF-to-Excel Conversion**, **Monthly Report Consolidation**, **Netlify Forms enquiry intake**, and configurable **Mollie Payment Links**.

All calculations, cleanup rules, table extraction, consolidation, and workbook exports run **deterministically in the browser** via Web Workers and open-source libraries — **no AI APIs, no backend server, and no database secrets**.

## 1. Zero-Setup Quick Start

Requires **Node.js 22+**. No `.env` file or manual configuration is needed:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and try `/en/workspace` (or `/de/werkzeug`) directly in your browser.

## 2. Static Netlify Deployment (`dist/`)

```bash
npm run build
```

Upload the generated `dist/` folder directly to **Netlify Drop** (`app.netlify.com/drop`) or connect your repository (`netlify.toml` is already configured with `publish = "dist"` and SPA routing).

- **Project Enquiries (Netlify Forms)**: Form `tabklar-assessment` in `index.html` captures enquiries automatically without backend code.
- **Future Mollie Payments (No Server Required)**: Add your public Mollie Payment Link HTTPS URLs in `src/config/payments.ts` and rebuild `dist/`.

## 3. Customising Business Details

- **Operator, Legal Notice & Contact**: `src/config/business.ts`
- **Pricing Packages & Limits**: `src/config/pricing.ts`
- **Mollie Payment Links**: `src/config/payments.ts`
- **Translations (`de-DE` & `en-GB`)**: `src/i18n/de-DE/*.json` and `src/i18n/en-GB/*.json`

## 4. Verification & Docs

- `npm run check:i18n` — Verify German/English translation parity
- `npm run check:seo` — Verify localized `sitemap.xml` and `hreflang` links
- `npm run check:production` — Check operator/legal/domain readiness before publishing
- `npm test` — Run unit and integration tests
- Full deployment & operations docs: [`DEPLOYMENT.md`](./DEPLOYMENT.md), [`PRODUCTION_CHECKLIST.md`](./PRODUCTION_CHECKLIST.md), [`SECURITY.md`](./SECURITY.md)

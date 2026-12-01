# Static Deployment & Operations Guide (TabKlar on Netlify)

> **Scope Notice**: **TabKlar** builds to a 100% static `dist/` folder with **zero backend servers, zero databases, and zero server-side file uploads**. Automated Excel/CSV cleanup, PDF-to-Excel table extraction, and monthly report consolidation execute locally inside the user's browser via Web Workers. Enquiries submit through static **Netlify Forms**, and optional future payments use public **Mollie Payment Links**.

---

## 1. Environment Variables (Optional Build Settings Only)

Never place secret keys in `VITE_*` variables — everything in `dist/` is static and public.

| Variable | Scope | Required | Default | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `VITE_PRODUCTION_DOMAIN` | Build | Yes for live | `https://tabklar.example` | Canonical HTTPS URL (no trailing slash) baked into `sitemap.xml`, `robots.txt`, `llms.txt`, pre-rendered HTML, and readiness checks |
| `LEGAL_REVIEW_CONFIRMED` | Build/CLI | Yes for live | `false` -> `true` | Operator confirmation that Impressum, Privacy Notice, and Terms placeholders were reviewed |
| `VITE_ENABLE_LOCAL_PROCESSING` | Build | No | `true` | Enables `/de/werkzeug` & `/en/workspace` browser tools |
| `VITE_ENABLE_ANALYTICS` | Build | No | `false` | Optional analytics flag (off by default) |
| `VITE_ENABLE_MARKETING_COOKIES` | Build | No | `false` | Marketing cookies disabled by default |

---

## 2. Building & Deploying to Netlify

### Option A — Netlify Drop (Zero Server Setup)
1. Replace placeholders in `src/config/business.ts` and optionally add Mollie Payment Links in `src/config/payments.ts`.
2. Build the static bundle:
   ```bash
   VITE_PRODUCTION_DOMAIN=https://your-domain.de LEGAL_REVIEW_CONFIRMED=true npm run build
   ```
3. Drag and drop the generated `dist/` folder into [Netlify Drop](https://app.netlify.com/drop).
4. Verify `dist/` includes `index.html`, `_redirects`, `_headers`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, pre-rendered `de/` & `en/` route directories, and `assets/`.

### Option B — Git-Connected Netlify Site
1. Connect your repository to Netlify; `netlify.toml` configures `command = "npm run build"` and `publish = "dist"`.
2. Set `VITE_PRODUCTION_DOMAIN` and `LEGAL_REVIEW_CONFIRMED=true` in **Site configuration -> Environment variables**.

---

## 3. Netlify Forms & Email Notifications

1. `index.html` contains the static hidden `<form name="tabklar-assessment" data-netlify="true" netlify-honeypot="bot-field">` detection block.
2. When a visitor submits a request in `AssessmentWizardPage.tsx`, the browser submits URL-encoded form fields via `POST /` directly to Netlify Forms.
3. In Netlify Dashboard -> **Forms -> tabklar-assessment -> Notifications**, enable email or webhook notifications to your business inbox (no custom SMTP or API keys required in code).

---

## 4. Adding Mollie Payment Links (No Backend Required)

1. Create reusable or fixed-price Payment Links in your **Mollie Dashboard**.
2. Paste each `https://payment-links.mollie.com/...` URL into `src/config/payments.ts` (`pro`, `team`).
3. Run `npm run build` and redeploy `dist/`. Package cards on `/de/preise` and `/en/pricing` automatically display direct Mollie checkout buttons once valid HTTPS links are configured.

---

## 5. Custom Domain, HTTPS, Security Headers & SEO

- **DNS & HTTPS**: Point apex/subdomain DNS records to Netlify and enable Netlify's managed TLS certificate (`Force HTTPS`).
- **Headers (`public/_headers`)**: Applies `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `X-Permitted-Cross-Domain-Policies: none`.
- **SPA Routing (`public/_redirects` + `netlify.toml`)**: Routes unknown paths cleanly to `/index.html` (`200`) while serving `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt` directly.
- **Pre-deploy Checks**:
  ```bash
  npm run check:i18n
  npm run check:seo -- --strict --origin https://your-domain.de
  npm run check:production
  ```

---

## 6. Post-Deployment Verification & Rollback

```bash
npm run smoke-test -- --url https://your-domain.de
```

Checks `/de`, `/en`, `/de/werkzeug`, `/en/workspace`, `/de/datenschutz`, `/en/privacy`, `/robots.txt`, and `/sitemap.xml`.

- **Rollback**: In Netlify Dashboard -> **Deploys**, click any prior verified deploy and select **Publish deploy** (instant atomic CDN rollback).

# Static Deployment & Operations Guide (TabKlar on Netlify)

> **Scope Notice**: **TabKlar** builds to a static `dist/` folder plus **one Netlify Function** (`verify-license`, license-key verification only — no databases and zero server-side file uploads). Automated Excel/CSV cleanup, PDF-to-Excel table extraction, and monthly report consolidation execute locally inside the user's browser via Web Workers. Enquiries submit through static **Netlify Forms**, and optional future payments use public **Mollie Payment Links**.

---

## 1. Environment Variables (Optional Build Settings Only)

Never place secret keys in `VITE_*` variables — everything in `dist/` is static and public.

| Variable | Scope | Required | Default | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `VITE_PRODUCTION_DOMAIN` | Build | Yes for live | `https://tabklar.example` | Canonical HTTPS URL (no trailing slash) baked into `sitemap.xml`, `robots.txt`, `llms.txt`, pre-rendered HTML, and readiness checks |
| `LEGAL_REVIEW_CONFIRMED` | Build/CLI | Yes for live | `false` -> `true` | Operator confirmation that Impressum, Privacy Notice, and Terms placeholders were reviewed |
| `VITE_ENABLE_LOCAL_PROCESSING` | Build | No | `true` | Enables `/de/werkzeug` & `/en/workspace` browser tools |
| `VITE_ENABLE_ANALYTICS` | Build | No | `true` | Anonymous usage counter (tool/action/locale/scale bucket only); set `false` to disable |
| `VITE_ENABLE_MARKETING_COOKIES` | Build | No | `false` | Marketing cookies disabled by default |
| `LICENSE_SIGNING_SECRET` | **Functions only (secret)** | Yes for paid licenses | — | HMAC secret for license keys. Set in Netlify env vars, scope **Functions** (never `VITE_*`, never in code/git) |

---

## 2. Building & Deploying to Netlify

### Option A — Netlify Drop (Zero Server Setup)
1. Replace placeholders in `src/config/business.ts` and optionally add Mollie Payment Links in `src/config/payments.ts`.
2. Build the static bundle:
   ```bash
   VITE_PRODUCTION_DOMAIN=https://your-domain.de LEGAL_REVIEW_CONFIRMED=true npm run build
   ```
3. Drag and drop the generated `dist/` folder into [Netlify Drop](https://app.netlify.com/drop).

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
- **SPA Routing (`public/_redirects` + `netlify.toml`)**: Unknown paths return a real 404 (`public/404.html`, noindex); every real route is prerendered. `/` 301-redirects to `/de/`. `sitemap.xml`, `robots.txt` and `llms.txt` are served directly.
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


## 6. License Keys (Server-Verified)

License keys are HMAC-SHA256 signed; the browser can never forge or verify
them by itself. Verification runs in `netlify/functions/verify-license.mjs`.

**Owner setup (once):**
1. Generate a secret: `openssl rand -hex 32`
2. In Netlify: **Site configuration -> Environment variables -> Add**
   `LICENSE_SIGNING_SECRET` = that value, scope **Functions** only.
3. Redeploy (Git-connected deploy, or `netlify deploy --prod` — note: plain
   Netlify Drop of `dist/` does **not** deploy functions; use Git or CLI so
   `netlify/functions/` is included).
4. Keep the secret in your password manager. Rotating it invalidates all
   issued keys.

**Issuing a key (owner machine only):**
```bash
LICENSE_SIGNING_SECRET='<same secret>' node scripts/generate-license.mjs --tier pro --days 365
LICENSE_SIGNING_SECRET='<same secret>' node scripts/generate-license.mjs --tier team --expiry 2027-12-31
```
Send the printed `TK1.…` key to the customer. The client re-verifies it with
the server on every page load; editing localStorage cannot grant a tier.
While the free launch promo is active, everyone keeps Pro limits regardless.

## Cloudflare Pages (prepared 2026-12-17, not yet deployed)

- Build: `VITE_PRODUCTION_DOMAIN=https://tabklar.com bun run build` -> `dist/` (188 files, ~49 MB, largest file ~10 MB; within Pages free limits).
- Deploy WITHOUT GitHub connection (saves build credits): dashboard Pages > Create > Upload assets, or `npx wrangler pages deploy dist --project-name tabklar`. `wrangler.toml` carries project name + output dir; `functions/` deploys automatically with wrangler (dashboard drag-drop of dist alone does NOT include functions — use wrangler or `wrangler pages deploy` from repo root).
- Functions: `functions/api/verify-license.js` (env `LICENSE_SIGNING_SECRET`, fail-closed 503 without it), `functions/api/assessment.js` (forwards to Google Apps Script; returns 501 + client mailto fallback until the updated `scripts/google-apps-script/Code.gs` with the `assessment` handler is pasted + redeployed in Apps Script).
- `_redirects`/`_headers` in `public/` are Pages-compatible (no Netlify `!` force syntax). Pages serves directory indexes (`/de/`) and extensionless leaf pages (`/de/preise`) natively; No SPA catch-all (soft-404 removed 2026-12-18); unmatched paths serve `404.html` with HTTP 404.
- DNS switch (Spaceship, only after test-URL verification): copy ALL records incl. Google Search Console TXT verification, point apex + www to the Pages project, keep Netlify 3-7 days as rollback, resubmit sitemap in Search Console + Bing, IndexNow ping.

## IndexNow

- Key file: `public/e28b9ead635aaee5d684d63c6685fbcd.txt` (key is public
  by design; served at https://tabklar.com/e28b9ead635aaee5d684d63c6685fbcd.txt).
- After a production deploy, submit ONLY new/changed/deleted URLs:
  `npm run submit:indexnow -- /de/ratgeber/<slug> /en/guides/<slug>`
  (or `--file urls.txt`). Never resubmit the full sitemap — the script
  refuses a full-list submission unless `--allow-full` is passed after a
  migration/redesign. Only submit after the key file is live, otherwise
  IndexNow rejects with 403.

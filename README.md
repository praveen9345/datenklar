# TabKlar

Bilingual B2B Business-Data Service & Automated Browser Workspace (`de-DE` & `en-GB`).

- German documentation: [`README.de.md`](./README.de.md)
- English documentation: [`README.en.md`](./README.en.md)
- Deployment guide (Netlify Drop & DNS): [`DEPLOYMENT.md`](./DEPLOYMENT.md)
- Search engine indexing & verification guide (Google, Bing, IndexNow, Brave): [`SEARCH_ENGINE_GUIDE.md`](./SEARCH_ENGINE_GUIDE.md)
- Production checklist: [`PRODUCTION_CHECKLIST.md`](./PRODUCTION_CHECKLIST.md)
- Security & local privacy architecture: [`SECURITY.md`](./SECURITY.md)

## Quick Commands

- `npm run dev` — Start Vite development server on port 3000
- `npm run build` — Build standalone static export folder (`dist/`) ready for Netlify Drop (with pre-rendered bilingual HTML, `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`)
- `npm run lint` — TypeScript check
- `npm test` — Run unit and integration tests (Vitest)
- `npm run check:i18n` — Verify German/English translation parity
- `npm run check:seo` — Validate localized `sitemap.xml`, `hreflang` pairs, and pre-rendered `dist/` HTML
- `npm run check:production` — Evaluate blocking legal, operator, and language checks
- `npm run submit:indexnow` — Push all 36 localized URLs to IndexNow (Bing, DuckDuckGo, Ecosia, Yahoo, Yandex)
- `npm run smoke-test -- --url http://127.0.0.1:3000` — Run HTTP smoke tests

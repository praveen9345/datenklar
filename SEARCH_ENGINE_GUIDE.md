# Search Engine Indexing & Verification Guide (Google, Bing, DuckDuckGo, Ecosia, Brave & AI Search)

Your TabKlar static build (`dist/`) already generates:
- **36 pre-rendered German (`de-DE`) & English (`en-GB`) HTML pages** (`dist/de/...`, `dist/en/...`) + `noindex` thank-you pages
- **Bilingual `sitemap.xml`** (`https://your-domain/sitemap.xml`) with symmetric `hreflang="de-DE"`, `hreflang="en-GB"`, and `hreflang="x-default"`
- **Crawler-friendly `robots.txt`** allowing Google, Bing, DuckDuckGo, Yahoo, Apple, Brave, Yandex, OpenAI, Anthropic, and Perplexity bots
- **Linked Schema.org JSON-LD** (`Organization`, `WebSite`, `SoftwareApplication`, `TechArticle`, `HowTo`, `FAQPage`, `BreadcrumbList`)
- **AI Search discovery files** (`/llms.txt` & `/llms-full.txt`)

> **Important before submitting to search engines**: Always deploy with your real HTTPS domain set in `VITE_PRODUCTION_DOMAIN` (for example `VITE_PRODUCTION_DOMAIN=https://yourdomain.de`) so `sitemap.xml`, `robots.txt`, `llms.txt`, and every `<link rel="canonical">` use your live domain instead of the preview/example URL.

---

## 1. Google Search Console (Using Your Screenshot)

On the **"Select property type"** popup in your Google Search Console screenshot, choose **one** of these two options:

### Option A — **Domain** (Recommended if you own your custom domain, e.g. `tabklar.de`)
1. Under **Domain** (left card), enter only your bare domain without `https://` or `www` (e.g. `yourdomain.de`) and click **Continue**.
2. Copy the Google **TXT DNS record** (`google-site-verification=...`).
3. Add that `TXT` record in your domain registrar or Netlify DNS panel (**Domains -> DNS records -> Add new record -> TXT**).
4. Click **Verify** in Google Search Console.

### Option B — **URL prefix** (Easiest if using a `.netlify.app` subdomain or HTML meta verification)
1. Under **URL prefix** (right card), enter your exact live HTTPS URL (e.g. `https://yourdomain.de` or `https://your-site.netlify.app`) and click **Continue**.
2. Choose **HTML tag**, copy only the `content="..."` value from Google's `<meta name="google-site-verification" content="..." />`.
3. Set `VITE_GOOGLE_SITE_VERIFICATION=<that_token>` in your Netlify **Environment variables** (or `.env`) and rebuild/redeploy `dist/`.
4. Click **Verify** in Google Search Console.

### After Verification (Inside Google Search Console):
1. Left sidebar -> **Sitemaps** -> Enter **`sitemap.xml`** in **"Add a new sitemap"** -> click **Submit**.
2. Google will discover all **36 URLs** across `/de/*` and `/en/*`.
3. Use the top search bar (**URL Inspection**) on your priority pages and click **Request Indexing**:
   - `https://yourdomain.de/de`
   - `https://yourdomain.de/en`
   - `https://yourdomain.de/de/werkzeug`
   - `https://yourdomain.de/en/workspace`
   - `https://yourdomain.de/de/ratgeber`
   - `https://yourdomain.de/en/guides`

---

## 2. Bing, DuckDuckGo, Ecosia, Qwant & Yahoo (1-Click Import!)

Bing Webmaster Tools feeds search indexes for **Bing, DuckDuckGo, Yahoo, Ecosia, Qwant, and Microsoft Copilot**:

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Sign in and choose **Import your sites from Google Search Console** — Bing verifies ownership automatically in one click and imports your `sitemap.xml`.
3. *(Optional manual verification)*: Copy your `msvalidate.01` meta tag token into `VITE_BING_SITE_VERIFICATION` and rebuild `dist/`.

### Instant Multi-Engine Push with IndexNow (Bing, DuckDuckGo, Ecosia, Qwant, Seznam, Naver, Yandex)
1. Generate any random 16–32 character key (letters/numbers/hyphens), for example `tabklar-indexnow-9f3a81c4d2e7`.
2. Set `VITE_INDEXNOW_KEY=<your-key>` and `VITE_PRODUCTION_DOMAIN=https://yourdomain.de`, rebuild & deploy `dist/` (the build automatically creates `dist/<your-key>.txt`).
3. Run once after each content update:
   ```bash
   VITE_PRODUCTION_DOMAIN=https://yourdomain.de VITE_INDEXNOW_KEY=<your-key> npm run submit:indexnow
   ```

---

## 3. Brave Search, Apple Spotlight/Siri & Yandex

- **Brave Search**: Brave builds its own independent index from web crawls plus user-visited pages in Brave Browser (ensure `User-agent: *` / `Allow: /` is live — already configured in `robots.txt`). Simply visit your main `/de`, `/en`, `/de/werkzeug`, and `/de/ratgeber` URLs in Brave Browser with **Web Discovery Project** enabled, and maintain backlinks from your profiles/directories so Bravebot discovers your domain.
- **Apple Search / Spotlight (`Applebot` / `Applebot-Extended`)**: Already explicitly permitted in `robots.txt`.
- **Yandex Webmaster**: Add your site at [webmaster.yandex.com](https://webmaster.yandex.com), submit `https://yourdomain.de/sitemap.xml`, and IndexNow automatically notifies Yandex as well.

---

## 4. AI Search & Answer Engines (ChatGPT Search, Perplexity, Gemini, Claude)

- `robots.txt` explicitly allows `OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `Google-Extended`, `ClaudeBot`, `Claude-SearchBot`, `anthropic-ai`, and `PerplexityBot`.
- `/llms.txt` and `/llms-full.txt` provide machine-readable pricing, GDPR local-execution guarantees, and links to all German and English guides.
- After publishing, test `https://yourdomain.de/sitemap.xml`, `https://yourdomain.de/robots.txt`, and `https://yourdomain.de/llms.txt` directly in a browser or run:
  ```bash
  npm run check:seo -- --strict --origin https://yourdomain.de
  npm run smoke-test -- --url https://yourdomain.de
  ```

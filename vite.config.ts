import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { normalizeOrigin } from './src/config/domain';
import { buildLlmsFullTxt, buildLlmsTxt } from './src/i18n/llmsTxt';
import { buildLocalizedSitemapXml } from './src/i18n/sitemapAndHreflang';

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildRobotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Googlebot-Image',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: DuckDuckBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Slurp',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Applebot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: YandexBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: anthropic-ai',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: MistralAI-User',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Amazonbot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: CCBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Meta-ExternalAgent',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Meta-ExternalFetcher',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: YouBot',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: cohere-ai',
    'Allow: /',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    `# AI Context (DACH Primary / EU Secondary): ${origin}/llms.txt`,
    `# Full AI Context: ${origin}/llms-full.txt`,
    '',
  ].join('\n');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const buildOrigin =
    normalizeOrigin(env.VITE_PRODUCTION_DOMAIN || env.PRODUCTION_DOMAIN || env.URL || '') ||
    'https://tabklar.com';
  const googleVerification = env.VITE_GOOGLE_SITE_VERIFICATION?.trim() || '';
  const bingVerification = env.VITE_BING_SITE_VERIFICATION?.trim() || '';
  const indexNowKey = env.VITE_INDEXNOW_KEY?.trim() || '';

  return {
    plugins: [
      // tesseract.js ships CDN defaults for its worker script; OCR assets are
      // self-hosted under /tesseract/ (see public/tesseract/README.md), so
      // rewrite the bundled default to the local path as well. The explicit
      // workerPath/corePath/langPath in src/utils/pdfProcessor.ts remain primary.
      {
        name: 'tesseract-local-assets',
        enforce: 'pre' as const,
        transform(code: string, id: string): string | null {
          if (id.includes('tesseract.js/src/worker/browser/defaultOptions')) {
            return code.replace(
              /workerPath: `https:\/\/cdn\.jsdelivr\.net\/npm\/tesseract\.js@v\$\{version\}\/dist\/worker\.min\.js`/,
              "workerPath: '/tesseract/worker.min.js'"
            );
          }
          if (id.includes('tesseract.js/package.json')) {
            return code.replace('"jsdelivr":', '"xdelivr":');
          }
          return null;
        },
      },
      react(),
      tailwindcss(),
      // Serves localized sitemap.xml, robots.txt, llms.txt & llms-full.txt in dev and emits them into dist/
      {
        name: 'netlify-static-export-assets',
        transformIndexHtml(html: string): string {
          const tags: string[] = [];
          if (googleVerification) {
            tags.push(`<meta name="google-site-verification" content="${escapeAttr(googleVerification)}" />`);
          }
          if (bingVerification) {
            tags.push(`<meta name="msvalidate.01" content="${escapeAttr(bingVerification)}" />`);
          }
          return tags.length > 0 ? html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`) : html;
        },
        configureServer(server: {
          middlewares: {
            use: (
              fn: (
                req: { url?: string; headers?: Record<string, string | string[] | undefined> },
                res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (body: string) => void },
                next: () => void
              ) => void
            ) => void;
          };
        }) {
          server.middlewares.use((req, res, next) => {
            const pathOnly = (req.url || '').split('?')[0];
            if (
              pathOnly === '/sitemap.xml' ||
              pathOnly === '/robots.txt' ||
              pathOnly === '/llms.txt' ||
              pathOnly === '/llms-full.txt' ||
              (indexNowKey && /^[A-Za-z0-9-]{8,128}$/.test(indexNowKey) && pathOnly === `/${indexNowKey}.txt`)
            ) {
              const host = typeof req.headers?.host === 'string' ? req.headers.host : '127.0.0.1:3000';
              const origin =
                normalizeOrigin(env.VITE_PRODUCTION_DOMAIN || env.PRODUCTION_DOMAIN || env.URL || '') ||
                `http://${host}`;

              if (pathOnly === '/sitemap.xml') {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/xml; charset=utf-8');
                res.end(buildLocalizedSitemapXml(origin));
                return;
              }
              if (pathOnly === '/robots.txt') {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(buildRobotsTxt(origin));
                return;
              }
              if (pathOnly === '/llms.txt') {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(buildLlmsTxt(origin));
                return;
              }
              if (pathOnly === '/llms-full.txt') {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(buildLlmsFullTxt(origin));
                return;
              }
              if (indexNowKey && pathOnly === `/${indexNowKey}.txt`) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                res.end(indexNowKey);
                return;
              }
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.join(distDir, 'sitemap.xml'), buildLocalizedSitemapXml(buildOrigin), 'utf-8');
            fs.writeFileSync(path.join(distDir, 'robots.txt'), buildRobotsTxt(buildOrigin), 'utf-8');
            fs.writeFileSync(path.join(distDir, 'llms.txt'), buildLlmsTxt(buildOrigin), 'utf-8');
            fs.writeFileSync(path.join(distDir, 'llms-full.txt'), buildLlmsFullTxt(buildOrigin), 'utf-8');
            if (indexNowKey && /^[A-Za-z0-9-]{8,128}$/.test(indexNowKey)) {
              fs.writeFileSync(path.join(distDir, `${indexNowKey}.txt`), indexNowKey, 'utf-8');
            }
          }
        },
      },
    ],
    worker: {
      format: 'es' as const,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { normalizeOrigin } from './src/config/domain';
import { buildLlmsFullTxt, buildLlmsTxt } from './src/i18n/llmsTxt';
import { buildLocalizedSitemapXml } from './src/i18n/sitemapAndHreflang';

function buildRobotsTxt(origin: string): string {
  return [
    'User-agent: *',
    'Allow: /de',
    'Allow: /en',
    'Allow: /llms.txt',
    'Allow: /llms-full.txt',
    'Disallow: /de/danke',
    'Disallow: /en/thank-you',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: Bingbot',
    'Allow: /',
    '',
    'User-agent: DuckDuckBot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: anthropic-ai',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Applebot',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    `# AI Context: ${origin}/llms.txt`,
    '',
  ].join('\n');
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const buildOrigin =
    normalizeOrigin(env.VITE_PRODUCTION_DOMAIN || env.PRODUCTION_DOMAIN || env.APP_URL || '') ||
    'https://tabklar.example';

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Serves localized sitemap.xml, robots.txt, llms.txt & llms-full.txt in dev and emits them into dist/
      {
        name: 'netlify-static-export-assets',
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
              pathOnly === '/llms-full.txt'
            ) {
              const host = typeof req.headers?.host === 'string' ? req.headers.host : '127.0.0.1:3000';
              const origin =
                normalizeOrigin(env.VITE_PRODUCTION_DOMAIN || env.PRODUCTION_DOMAIN || '') ||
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

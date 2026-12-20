// Serves dist/ with the production CSP from dist/_headers (/* block),
// so e2e tests catch CSP-only breakage (2026-12-20: missing 'unsafe-eval'
// silently disabled live schematron while local tests passed).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const headersFile = fs.readFileSync(path.join(root, '_headers'), 'utf-8');
const cspLine = headersFile
  .split('\n')
  .find((l) => l.trim().startsWith('Content-Security-Policy:'));
if (!cspLine) throw new Error('No CSP found in dist/_headers');
const csp = cspLine.trim().slice('Content-Security-Policy:'.length).trim();

const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.xml': 'application/xml', '.svg': 'image/svg+xml',
  '.txt': 'text/plain', '.woff2': 'font/woff2', '.wasm': 'application/wasm',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
};
const port = Number(process.env.PORT || 4174);
http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.join(root, p);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f) && fs.existsSync(`${f}.html`)) f = `${f}.html`;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, {
    'Content-Type': types[path.extname(f)] || 'application/octet-stream',
    'Content-Security-Policy': csp,
  });
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log(`dist+CSP on http://localhost:${port}`));

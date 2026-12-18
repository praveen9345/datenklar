import dotenv from 'dotenv';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
dotenv.config();

import { isProductionOriginValid, normalizeOrigin } from '../src/config/domain';
import { getIndexableSitemapEntries } from '../src/i18n/sitemapAndHreflang';

function readArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 ? process.argv[idx + 1] : undefined;
}

async function main() {
  const origin =
    normalizeOrigin(
      readArg('--origin') || process.env.VITE_PRODUCTION_DOMAIN || process.env.PRODUCTION_DOMAIN || process.env.URL || ''
    ) || 'https://tabklar.com';
  let key = (readArg('--key') || process.env.VITE_INDEXNOW_KEY || '').trim();
  if (!key) {
    // Fall back to the deployed public/<key>.txt file (key is public by design).
    try {
      const f = readdirSync(join(process.cwd(), 'public')).find((n) => /^[A-Za-z0-9-]{8,128}\.txt$/.test(n) && n !== 'robots.txt');
      if (f) key = readFileSync(join(process.cwd(), 'public', f), 'utf8').trim();
    } catch { /* handled below */ }
  }

  if (!isProductionOriginValid(origin)) {
    console.error(
      `IndexNow submission aborted: valid public HTTPS domain required (got "${origin || 'unset'}"). Pass --origin https://your-domain.de or set VITE_PRODUCTION_DOMAIN.`
    );
    process.exit(1);
  }
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) {
    console.error(
      'IndexNow submission aborted: set VITE_INDEXNOW_KEY (8-128 letters/numbers/hyphens) and ensure it was deployed at /<key>.txt.'
    );
    process.exit(1);
  }

  const host = new URL(origin).host;
  const keyLocation = `${origin}/${key}.txt`;

  // IndexNow is for new/changed/deleted URLs only — never resubmit the full
  // sitemap on every deploy (spam/429 risk with Bing/Yandex). Pass changed
  // URLs as arguments or --file <list.txt> (one URL or path per line).
  const args = process.argv.slice(2);
  const fileArg = readArg('--file');
  const rawUrls: string[] = args.filter((a) => !a.startsWith('--') && a !== fileArg && a !== readArg('--origin') && a !== readArg('--key'));
  if (fileArg) {
    rawUrls.push(...readFileSync(fileArg, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean));
  }
  const urlList = [...new Set(rawUrls.map((u) => (u.startsWith('http') ? u : `${origin}${u.startsWith('/') ? u : `/${u}`}`)))];
  if (urlList.length === 0) {
    console.error('IndexNow: no URLs given. Submit only new/changed/deleted URLs, e.g. npm run submit:indexnow -- /de/ratgeber/neuer-artikel /en/guides/new-article');
    process.exit(1);
  }
  const sitemapCount = getIndexableSitemapEntries(origin).length;
  if (urlList.length >= sitemapCount && !args.includes('--allow-full')) {
    console.error(`IndexNow: refusing to submit ${urlList.length} URLs (= full sitemap). Pass only changed URLs, or --allow-full after a migration/redesign.`);
    process.exit(1);
  }
  for (const u of urlList) {
    if (new URL(u).host !== host) {
      console.error(`IndexNow: URL host does not match ${host}: ${u}`);
      process.exit(1);
    }
  }

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key,
      keyLocation,
      urlList,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    console.error(`IndexNow submission failed (${response.status}): ${body}`);
    process.exit(1);
  }

  console.log(`IndexNow accepted ${urlList.length} URLs for ${host} (HTTP ${response.status}).`);
}

main().catch((err) => {
  console.error('IndexNow error:', err);
  process.exit(1);
});

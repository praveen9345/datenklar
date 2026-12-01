const args = process.argv.slice(2);
const urlFlagIdx = args.indexOf('--url');
const rawUrl = (urlFlagIdx !== -1 ? args[urlFlagIdx + 1] : process.env.SMOKE_TEST_URL) || 'http://127.0.0.1:3000';
const baseUrl = rawUrl.replace(/\/+$/, '');

interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

const results: CheckResult[] = [];

function record(name: string, ok: boolean, detail: string) {
  results.push({ name, ok, detail });
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}: ${detail}`);
}

async function main() {
  // 1. /robots.txt
  try {
    const res = await fetch(`${baseUrl}/robots.txt`);
    const text = await res.text();
    const ok =
      res.status === 200 &&
      text.includes('Allow: /') &&
      text.includes('Disallow: /de/danke') &&
      text.includes('Sitemap:');
    record('GET /robots.txt', ok, `status=${res.status}`);
  } catch (err) {
    record('GET /robots.txt', false, String(err));
  }

  // 2. /sitemap.xml (on preview / production) or static public routes
  try {
    const res = await fetch(`${baseUrl}/sitemap.xml`);
    const xml = await res.text();
    const ok =
      res.status === 200 &&
      xml.includes('<urlset') &&
      xml.includes('hreflang="de-DE"') &&
      xml.includes('hreflang="en-GB"') &&
      xml.includes('hreflang="x-default"') &&
      xml.includes('/de/werkzeug') &&
      xml.includes('/en/workspace') &&
      !xml.includes('/admin') &&
      !xml.includes('/danke') &&
      !xml.includes('/thank-you');
    record('GET /sitemap.xml', ok, `status=${res.status}`);
  } catch (err) {
    record('GET /sitemap.xml', false, String(err));
  }

  // 3. Localized entry & tool routes
  for (const path of ['/de', '/en', '/de/werkzeug', '/en/workspace', '/de/datenschutz', '/en/privacy']) {
    try {
      const res = await fetch(`${baseUrl}${path}`);
      const html = await res.text();
      const ok =
        res.status === 200 &&
        (html.includes('<!doctype html') || html.includes('<!DOCTYPE html')) &&
        html.includes('tabklar-assessment');
      record(`GET ${path}`, ok, `status=${res.status}`);
    } catch (err) {
      record(`GET ${path}`, false, String(err));
    }
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\nSmoke Test Summary: ${results.length - failed.length}/${results.length} passed.`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

#!/usr/bin/env node
// OWNER-ONLY license key generator. Never import this from src/ and never
// ship it to the browser: it needs LICENSE_SIGNING_SECRET, the same secret
// configured as a Netlify environment variable for
// netlify/functions/verify-license.mjs.
//
// Usage:
//   LICENSE_SIGNING_SECRET='…' node scripts/generate-license.mjs --tier pro --days 365
//   LICENSE_SIGNING_SECRET='…' node scripts/generate-license.mjs --tier team --expiry 2027-12-31
import { createHmac, randomBytes } from 'node:crypto';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const secret = process.env.LICENSE_SIGNING_SECRET || '';
if (secret.length < 32) {
  console.error('ERROR: set LICENSE_SIGNING_SECRET (min. 32 chars) in your shell environment first.');
  console.error('Generate one with: openssl rand -hex 32   (then set the SAME value in Netlify env vars)');
  process.exit(1);
}

const tier = opt('tier');
if (tier !== 'pro' && tier !== 'team') {
  console.error('ERROR: --tier must be "pro" or "team".');
  process.exit(1);
}

let expiryMs;
if (opt('expiry')) {
  expiryMs = Date.parse(`${opt('expiry')}T23:59:59Z`);
} else {
  const days = Number(opt('days') || '365');
  if (!Number.isFinite(days) || days <= 0) {
    console.error('ERROR: --days must be a positive number.');
    process.exit(1);
  }
  expiryMs = Date.now() + days * 24 * 60 * 60 * 1000;
}
if (!Number.isFinite(expiryMs) || expiryMs <= Date.now()) {
  console.error('ERROR: expiry must be in the future.');
  process.exit(1);
}

const expiry = Math.floor(expiryMs / 1000);
const nonce = randomBytes(9).toString('base64url');
const payload = `TK1.${tier}.${expiry}.${nonce}`;
const signature = createHmac('sha256', secret).update(payload).digest('base64url');
console.log(`${payload}.${signature}`);
console.error(`tier=${tier} expiry=${new Date(expiry * 1000).toISOString()}`);

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const VALIDATORS_DIR = path.join(ROOT, 'public', 'validators');
const MANIFEST_PATH = path.join(VALIDATORS_DIR, 'manifest.json');

function sha256File(filePath) {
  const bytes = fs.readFileSync(filePath);
  return {
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    sizeBytes: bytes.byteLength,
  };
}

function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.error(`Missing validator manifest: ${MANIFEST_PATH}`);
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  if (!manifest || manifest.active !== true) {
    console.error('Validator manifest is missing or inactive.');
    process.exit(1);
  }

  const digestLines = [];
  const bundleRelDir = manifest.basePath.replace(/^\/+/, '');
  const runtimeRelDir = manifest.runtimeBasePath.replace(/^\/+/, '');

  for (const [rel, meta] of Object.entries(manifest.files || {})) {
    const fullPath = path.join(ROOT, 'public', bundleRelDir, rel);
    if (!fs.existsSync(fullPath)) {
      console.error(`Missing bundled validator file: ${fullPath}`);
      process.exit(1);
    }
    const actual = sha256File(fullPath);
    if (actual.sha256 !== meta.sha256 || actual.sizeBytes !== meta.sizeBytes) {
      console.error(`Checksum/size mismatch for ${rel}: expected ${meta.sha256} (${meta.sizeBytes}B), got ${actual.sha256} (${actual.sizeBytes}B)`);
      process.exit(1);
    }
    digestLines.push(`${actual.sha256}  ${rel}`);
  }

  for (const [rel, meta] of Object.entries(manifest.runtimeFiles || {})) {
    const fullPath = path.join(ROOT, 'public', runtimeRelDir, rel);
    if (!fs.existsSync(fullPath)) {
      console.error(`Missing runtime file: ${fullPath}`);
      process.exit(1);
    }
    const actual = sha256File(fullPath);
    if (actual.sha256 !== meta.sha256 || actual.sizeBytes !== meta.sizeBytes) {
      console.error(`Checksum/size mismatch for runtime/${rel}`);
      process.exit(1);
    }
    digestLines.push(`${actual.sha256}  runtime/${rel}`);
  }

  const aggregateSha = crypto
    .createHash('sha256')
    .update(Buffer.from(digestLines.sort().join('\n'), 'utf8'))
    .digest('hex');

  if (aggregateSha !== manifest.sha256) {
    console.error(`Aggregate manifest SHA-256 mismatch: expected ${manifest.sha256}, got ${aggregateSha}`);
    process.exit(1);
  }

  const licensesPath = path.join(ROOT, 'docs', 'einvoice', 'third-party-licenses.json');
  if (!fs.existsSync(licensesPath)) {
    console.error(`Missing third-party license inventory: ${licensesPath}`);
    process.exit(1);
  }

  console.log(
    `[check:einvoice-assets] OK (${Object.keys(manifest.files).length + Object.keys(manifest.runtimeFiles).length} files verified, sha256=${aggregateSha})`
  );
}

main();

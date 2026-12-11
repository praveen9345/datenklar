import { spawnSync } from 'node:child_process';
import path from 'node:path';

const ROOT = process.cwd();
const runnerPath = path.join(ROOT, 'scripts', 'einvoice', 'compare-browser-reference-runner.ts');
const tsxBin = path.join(ROOT, 'node_modules', '.bin', 'tsx');

const res = spawnSync(tsxBin, [runnerPath], {
  cwd: ROOT,
  stdio: 'inherit',
  env: process.env,
});

if (res.status !== 0) {
  process.exit(res.status ?? 1);
}

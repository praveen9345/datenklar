export function normalizeSeverity(raw) {
  const s = String(raw || '').toLowerCase();
  if (s === 'fatal') return 'fatal';
  if (s === 'error') return 'error';
  if (s === 'warning' || s === 'warn') return 'warning';
  if (s === 'information' || s === 'info') return 'information';
  return 'fatal';
}

export function summarizeNormalizedFindings(findings) {
  const counts = {
    fatal: 0,
    error: 0,
    warning: 0,
    information: 0,
  };

  const ruleKeys = [];

  for (const f of findings || []) {
    const sev = normalizeSeverity(f.severity);
    counts[sev] = (counts[sev] || 0) + 1;
    const ruleId = String(f.ruleId || 'UNSPECIFIC').trim();
    const src = String(f.source || '').trim();
    // Schema errors carry positional IDs (XSD-001 vs XML-PARSE) -> normalize source+severity+ruleId
    const key = src === 'SCHEMA' ? `${src}:${sev}:${ruleId}` : `${src}:${ruleId}:${sev}`;
    ruleKeys.push(key);
  }

  ruleKeys.sort();

  const valid = counts.fatal === 0 && counts.error === 0;

  return {
    valid,
    counts,
    ruleKeys,
  };
}

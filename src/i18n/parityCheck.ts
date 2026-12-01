export type TranslationTree = Record<string, unknown>;

export function flattenKeys(obj: unknown, prefix = ''): string[] {
  if (obj === null || typeof obj !== 'object') {
    return prefix ? [prefix] : [];
  }
  if (Array.isArray(obj)) {
    const keys: string[] = [];
    obj.forEach((item, index) => {
      keys.push(...flattenKeys(item, `${prefix}[${index}]`));
    });
    return keys;
  }
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const nextPrefix = prefix ? `${prefix}.${k}` : k;
    keys.push(...flattenKeys(v, nextPrefix));
  }
  return keys;
}

export interface ParityReport {
  ok: boolean;
  missingInEn: string[];
  missingInDe: string[];
  unresolvedPlaceholders: string[];
}

export function checkTranslationParity(
  deResources: Record<string, TranslationTree>,
  enResources: Record<string, TranslationTree>
): ParityReport {
  const missingInEn: string[] = [];
  const missingInDe: string[] = [];
  const unresolvedPlaceholders: string[] = [];

  const allNamespaces = Array.from(new Set([...Object.keys(deResources), ...Object.keys(enResources)]));

  for (const ns of allNamespaces) {
    const deTree = deResources[ns] ?? {};
    const enTree = enResources[ns] ?? {};
    const deKeys = new Set(flattenKeys(deTree));
    const enKeys = new Set(flattenKeys(enTree));

    for (const k of deKeys) {
      if (!enKeys.has(k)) {
        missingInEn.push(`${ns}:${k}`);
      }
    }
    for (const k of enKeys) {
      if (!deKeys.has(k)) {
        missingInDe.push(`${ns}:${k}`);
      }
    }

    const scanPlaceholders = (node: unknown, pathPrefix: string) => {
      if (typeof node === 'string') {
        if (/TODO|FIXME|TBD|\[MISSING/i.test(node) || /\bDOMAIN\b/.test(node)) {
          unresolvedPlaceholders.push(pathPrefix);
        }
      } else if (Array.isArray(node)) {
        node.forEach((item, idx) => scanPlaceholders(item, `${pathPrefix}[${idx}]`));
      } else if (node && typeof node === 'object') {
        for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
          scanPlaceholders(v, `${pathPrefix}.${k}`);
        }
      }
    };

    scanPlaceholders(deTree, `de-DE:${ns}`);
    scanPlaceholders(enTree, `en-GB:${ns}`);
  }

  return {
    ok: missingInEn.length === 0 && missingInDe.length === 0 && unresolvedPlaceholders.length === 0,
    missingInEn,
    missingInDe,
    unresolvedPlaceholders,
  };
}

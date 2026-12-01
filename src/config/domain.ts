export function normalizeOrigin(raw: string | undefined | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    if (parsed.username || parsed.password) {
      return '';
    }
    return `${parsed.protocol}//${parsed.host}`.toLowerCase();
  } catch {
    return '';
  }
}

export function isProductionOriginValid(origin: string | undefined | null): boolean {
  if (!origin) return false;
  const normalized = normalizeOrigin(origin);
  if (!normalized || !normalized.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.invalid') ||
      host.endsWith('.example') ||
      host.includes('domain')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function buildCanonicalUrl(origin: string, routePath: string): string {
  const cleanOrigin = normalizeOrigin(origin) || 'https://example.invalid';
  const cleanPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
  if (cleanPath === '/') {
    return cleanOrigin;
  }
  return `${cleanOrigin}${cleanPath.replace(/\/+$/, '')}`;
}

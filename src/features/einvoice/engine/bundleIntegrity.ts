import type { EInvoiceLocale, ValidatorBundleManifest } from '../types';
import { createSafeError, SafeValidationException } from './safeErrors';
import { clearCachedXsdValidators } from './xsdValidator';

export type AssetFetchFn = (relativeUrl: string) => Promise<Uint8Array>;

export interface CodeListData {
  name: string;
  version: string;
  sourceRuleIds: string[];
  codes: string[];
}

export interface LoadedValidatorBundle {
  manifest: ValidatorBundleManifest;
  computedBundleSha256: string;
  saxonRuntimeCode: string;
  schemaFiles: Record<string, Uint8Array>;
  sefAssets: {
    en16931Ubl: unknown;
    xrechnungUbl: unknown;
    en16931Cii: unknown;
    xrechnungCii: unknown;
  };
  codeLists: Record<string, CodeListData>;
}

let cachedBundlePromise: Promise<LoadedValidatorBundle> | null = null;
let cachedBundlesByFetcher = new WeakMap<AssetFetchFn, Promise<LoadedValidatorBundle>>();

export function clearCachedValidatorBundle(): void {
  cachedBundlePromise = null;
  cachedBundlesByFetcher = new WeakMap();
  clearCachedXsdValidators();
}

async function defaultBrowserFetch(url: string): Promise<Uint8Array> {
  const response = await fetch(url, { cache: 'default', credentials: 'omit' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} fetching ${url}`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  const arr = new Uint8Array(digest);
  let out = '';
  for (let i = 0; i < arr.length; i++) {
    out += arr[i].toString(16).padStart(2, '0');
  }
  return out;
}

export async function verifyAndLoadValidatorBundle(
  locale: EInvoiceLocale,
  fetcher: AssetFetchFn = defaultBrowserFetch
): Promise<LoadedValidatorBundle> {
  let manifestRaw: Uint8Array;
  let manifest: ValidatorBundleManifest;
  try {
    manifestRaw = await fetcher('/validators/manifest.json');
    manifest = JSON.parse(new TextDecoder('utf-8').decode(manifestRaw)) as ValidatorBundleManifest;
  } catch {
    throw new SafeValidationException(createSafeError('BUNDLE_INTEGRITY_FAILED', 'file_gate', locale));
  }

  if (!manifest || manifest.active !== true) {
    throw new SafeValidationException(createSafeError('BUNDLE_INACTIVE', 'file_gate', locale));
  }

  if (
    !manifest.sha256 ||
    !manifest.bundleVersion ||
    !manifest.files ||
    !manifest.runtimeFiles ||
    !manifest.basePath ||
    !manifest.runtimeBasePath
  ) {
    throw new SafeValidationException(createSafeError('BUNDLE_INTEGRITY_FAILED', 'file_gate', locale));
  }

  const digestLines: string[] = [];
  const bundleBuffers: Record<string, Uint8Array> = {};
  const runtimeBuffers: Record<string, Uint8Array> = {};

  // Verify every declared file in manifest.files & manifest.runtimeFiles
  try {
    const bundleEntries = Object.entries(manifest.files);
    const runtimeEntries = Object.entries(manifest.runtimeFiles);

    await Promise.all([
      ...bundleEntries.map(async ([rel, meta]) => {
        const bytes = await fetcher(`${manifest.basePath}/${rel}`);
        const hash = await sha256Hex(bytes);
        if (hash !== meta.sha256 || bytes.byteLength !== meta.sizeBytes) {
          throw new Error(`Checksum mismatch on ${rel}`);
        }
        bundleBuffers[rel] = bytes;
        digestLines.push(`${hash}  ${rel}`);
      }),
      ...runtimeEntries.map(async ([rel, meta]) => {
        const bytes = await fetcher(`${manifest.runtimeBasePath}/${rel}`);
        const hash = await sha256Hex(bytes);
        if (hash !== meta.sha256 || bytes.byteLength !== meta.sizeBytes) {
          throw new Error(`Checksum mismatch on runtime/${rel}`);
        }
        runtimeBuffers[rel] = bytes;
        digestLines.push(`${hash}  runtime/${rel}`);
      }),
    ]);
  } catch {
    throw new SafeValidationException(createSafeError('BUNDLE_INTEGRITY_FAILED', 'file_gate', locale));
  }

  const aggregateBytes = new TextEncoder().encode(digestLines.sort().join('\n'));
  const computedBundleSha256 = await sha256Hex(aggregateBytes);
  if (computedBundleSha256 !== manifest.sha256) {
    throw new SafeValidationException(createSafeError('BUNDLE_INTEGRITY_FAILED', 'file_gate', locale));
  }

  const decoder = new TextDecoder('utf-8', { fatal: true });
  try {
    const saxonRuntimeCode = decoder.decode(runtimeBuffers['SaxonJS2.rt.js']);
    const en16931Ubl = JSON.parse(decoder.decode(bundleBuffers['ubl/EN16931-UBL-validation.sef.json']));
    const xrechnungUbl = JSON.parse(decoder.decode(bundleBuffers['ubl/XRechnung-UBL-validation.sef.json']));
    const en16931Cii = JSON.parse(decoder.decode(bundleBuffers['cii/EN16931-CII-validation.sef.json']));
    const xrechnungCii = JSON.parse(decoder.decode(bundleBuffers['cii/XRechnung-CII-validation.sef.json']));

    const schemaFiles: Record<string, Uint8Array> = {};
    const codeLists: Record<string, CodeListData> = {};

    for (const [rel, buf] of Object.entries(bundleBuffers)) {
      if (rel.startsWith('schemas/')) {
        schemaFiles[rel] = buf;
      } else if (rel.startsWith('code-lists/') && rel !== 'code-lists/index.json') {
        const listId = rel.slice('code-lists/'.length, -'.json'.length);
        codeLists[listId] = JSON.parse(decoder.decode(buf)) as CodeListData;
      }
    }

    return {
      manifest,
      computedBundleSha256,
      saxonRuntimeCode,
      schemaFiles,
      sefAssets: {
        en16931Ubl,
        xrechnungUbl,
        en16931Cii,
        xrechnungCii,
      },
      codeLists,
    };
  } catch {
    throw new SafeValidationException(createSafeError('BUNDLE_INTEGRITY_FAILED', 'file_gate', locale));
  }
}

export async function getVerifiedValidatorBundle(
  locale: EInvoiceLocale,
  fetcher?: AssetFetchFn
): Promise<LoadedValidatorBundle> {
  if (fetcher) {
    let existing = cachedBundlesByFetcher.get(fetcher);
    if (!existing) {
      existing = verifyAndLoadValidatorBundle(locale, fetcher).catch((err) => {
        cachedBundlesByFetcher.delete(fetcher);
        throw err;
      });
      cachedBundlesByFetcher.set(fetcher, existing);
    }
    return existing;
  }
  if (!cachedBundlePromise) {
    cachedBundlePromise = verifyAndLoadValidatorBundle(locale, defaultBrowserFetch).catch((err) => {
      cachedBundlePromise = null;
      throw err;
    });
  }
  return cachedBundlePromise;
}

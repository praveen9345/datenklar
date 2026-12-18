export interface FeatureFlags {
  ENABLE_LOCAL_PROCESSING: boolean;
  ENABLE_ANALYTICS: boolean;
  ENABLE_MARKETING_COOKIES: boolean;
  ENABLE_EINVOICE_VALIDATOR: boolean;
}

function readEnvFlag(key: string, fallback = false): boolean {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    if (metaEnv && typeof metaEnv[`VITE_${key}`] === 'string') {
      return metaEnv[`VITE_${key}`] === 'true';
    }
  } catch {
    // ignore in non-ESM/Node contexts
  }
  if (typeof process !== 'undefined' && process.env && typeof process.env[key] === 'string') {
    return process.env[key] === 'true';
  }
  return fallback;
}

export function getFeatureFlags(): FeatureFlags {
  return {
    ENABLE_LOCAL_PROCESSING: true,
    // Anonymous usage counter on by default; set VITE_ENABLE_ANALYTICS=false to disable.
    ENABLE_ANALYTICS: readEnvFlag('ENABLE_ANALYTICS', true),
    ENABLE_MARKETING_COOKIES: readEnvFlag('ENABLE_MARKETING_COOKIES', false),
    ENABLE_EINVOICE_VALIDATOR: readEnvFlag('ENABLE_EINVOICE_VALIDATOR', true),
  };
}

export const featureFlags: FeatureFlags = getFeatureFlags();

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll } from 'vitest';
import { ensureLocaleLoaded } from '../src/i18n/index';

beforeAll(async () => {
  await ensureLocaleLoaded('de-DE');
  await ensureLocaleLoaded('en-GB');
});

afterEach(() => {
  cleanup();
});

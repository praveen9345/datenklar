import { describe, expect, it } from 'vitest';
import { GUIDE_ARTICLES } from '../../src/content/articles';
import { GUIDE_ROUTES } from '../../src/content/guideRoutes';

// guideRoutes.ts is the lightweight index that keeps the full article corpus
// out of the main client bundle; it must never drift from GUIDE_ARTICLES.
describe('guideRoutes parity with GUIDE_ARTICLES', () => {
  it('has one entry per article with identical slugs/titles/dates', () => {
    expect(GUIDE_ROUTES).toHaveLength(GUIDE_ARTICLES.length);
    GUIDE_ARTICLES.forEach((article, i) => {
      const route = GUIDE_ROUTES[i];
      expect(route.id).toBe(article.id);
      expect(route.slugs).toEqual(article.slugs);
      expect(route.updatedIso).toBe(article.updatedIso);
      expect(route.readingMinutes).toBe(article.readingMinutes);
      expect(route.titles['de-DE']).toBe(article.locales['de-DE'].title);
      expect(route.titles['en-GB']).toBe(article.locales['en-GB'].title);
      expect(route.excerpts['de-DE']).toBe(article.locales['de-DE'].excerpt);
      expect(route.excerpts['en-GB']).toBe(article.locales['en-GB'].excerpt);
    });
  });
});

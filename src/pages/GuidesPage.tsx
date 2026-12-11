import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { GUIDE_ARTICLES, getGuidePath, type GuideCategory } from '../content/articles';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';

const OG_BANNER_URL = '/og-image.jpg';

interface GuidesPageProps {
  locale: SupportedLocale;
}

const CATEGORIES: Array<'all' | GuideCategory> = ['all', 'excel', 'pdf', 'reports', 'einvoice', 'privacy'];

export default function GuidesPage({ locale }: GuidesPageProps) {
  const { t } = useTranslation('guides');
  const [searchParams, setSearchParams] = useSearchParams();
  const queryCategory = searchParams.get('category');
  const initialCategory: 'all' | GuideCategory = CATEGORIES.includes(queryCategory as 'all' | GuideCategory)
    ? (queryCategory as 'all' | GuideCategory)
    : 'all';
  const [selectedCategory, setSelectedCategory] = useState<'all' | GuideCategory>(initialCategory);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && CATEGORIES.includes(paramCat as 'all' | GuideCategory)) {
      setSelectedCategory(paramCat as 'all' | GuideCategory);
    } else if (!paramCat) {
      setSelectedCategory('all');
    }
  }, [searchParams]);

  const handleSelectCategory = (cat: 'all' | GuideCategory) => {
    setSelectedCategory(cat);
    if (cat === 'all') {
      const next = new URLSearchParams(searchParams);
      next.delete('category');
      setSearchParams(next, { replace: true });
    } else {
      const next = new URLSearchParams(searchParams);
      next.set('category', cat);
      setSearchParams(next, { replace: true });
    }
  };

  const featuredArticle = GUIDE_ARTICLES[0];
  const filteredArticles =
    selectedCategory === 'all'
      ? GUIDE_ARTICLES
      : GUIDE_ARTICLES.filter((art) => art.category === selectedCategory);

  const featuredContent = featuredArticle.locales[locale];

  return (
    <>
      <SeoHead routeKey="guides" locale={locale} />

      <div className="bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Editorial Header */}
          <header className="max-w-3xl space-y-4">
            <p className="text-xs font-bold tracking-wider uppercase text-blue-700">{t('kicker')}</p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 text-balance">
              {t('title')}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">{t('subtitle')}</p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to={ROUTE_MAP.workspace[locale]}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t('heroCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <span className="text-xs sm:text-sm text-slate-600">{t('heroNote')}</span>
            </div>
          </header>

          {/* Featured Guide Split */}
          <section aria-labelledby="featured-guide-heading" className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 bg-slate-100 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-200">
                {!heroImgFailed ? (
                  <img
                    src={OG_BANNER_URL}
                    alt={featuredContent.title}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover min-h-[220px]"
                  />
                ) : (
                  <div className="p-8 text-center text-slate-600">
                    <p className="text-sm font-semibold">{t('featuredHeading')}</p>
                    <p className="text-xs text-slate-600 mt-1">TabKlar DACH & EU</p>
                  </div>
                )}
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="font-semibold text-blue-700">{t('featuredHeading')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t(`categoryLabels.${featuredArticle.category}`)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t('updatedLabel')} {featuredArticle.updatedIso}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{t('minutesRead', { count: featuredArticle.readingMinutes })}</span>
                  </div>
                  <h2 id="featured-guide-heading" className="text-xl sm:text-2xl font-bold text-slate-950 leading-snug">
                    <Link to={getGuidePath(featuredArticle, locale)} className="hover:text-blue-700 transition-colors">
                      {featuredContent.title}
                    </Link>
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{featuredContent.excerpt}</p>
                </div>

                <div>
                  <Link
                    to={getGuidePath(featuredArticle, locale)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>{t('readArticle')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Topic Filter + Articles Grid */}
          <section aria-labelledby="all-guides-heading" className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 id="all-guides-heading" className="text-2xl font-bold text-slate-950">
                {t('allArticlesHeading')}
              </h2>

              <div
                role="group"
                aria-label={t('allArticlesHeading')}
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
              >
                {CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      aria-pressed={active}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? 'bg-blue-700 text-white' : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      {t(`categories.${cat}`)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArticles.map((article) => {
                const content = article.locales[locale];
                const articleUrl = getGuidePath(article, locale);
                return (
                  <article
                    key={article.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between shadow-xs hover:border-blue-300 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-blue-700">{t(`categoryLabels.${article.category}`)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.updatedIso}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{t('minutesRead', { count: article.readingMinutes })}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-950 leading-snug">
                        <Link to={articleUrl} className="hover:text-blue-700 transition-colors">
                          {content.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{content.excerpt}</p>
                    </div>

                    <div className="pt-5 mt-5 border-t border-slate-100">
                      <Link
                        to={articleUrl}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>{t('readArticle')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Bottom Conversion Block */}
          <section className="rounded-2xl border border-blue-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-xl font-bold text-slate-950">{t('ctaSection.heading')}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{t('ctaSection.text')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to={ROUTE_MAP.workspace[locale]}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <span>{t('ctaSection.primaryCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={ROUTE_MAP.pricing[locale]}
                className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {t('ctaSection.secondaryCta')}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

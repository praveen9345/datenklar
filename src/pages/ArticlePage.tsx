import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ExternalLink } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { getGuideById, getGuideBySlug, getGuidePath } from '../content/articles';
import { ROUTE_MAP } from '../i18n/routeMap';
import { SeoHead } from '../components/SeoHead';

interface ArticlePageProps {
  locale: SupportedLocale;
}

export default function ArticlePage({ locale }: ArticlePageProps) {
  const { slug = '' } = useParams<{ slug: string }>();
  const { t } = useTranslation('guides');
  const article = getGuideBySlug(slug, locale);

  if (!article) {
    return (
      <>
        <SeoHead routeKey="guides" locale={locale} noindex />
        <div className="bg-slate-50 py-16">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
            <h1 className="text-2xl font-extrabold text-slate-950">{t('notFoundTitle')}</h1>
            <p className="text-sm text-slate-600">{t('notFoundBody')}</p>
            <Link
              to={ROUTE_MAP.guides[locale]}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('backToGuides')}</span>
            </Link>
          </div>
        </div>
      </>
    );
  }

  const content = article.locales[locale];
  const relatedArticles = article.relatedIds
    .map((id) => getGuideById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <>
      <SeoHead routeKey="guides" locale={locale} article={article} visibleFaqItems={content.faqs} />

      <div className="bg-slate-50 py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Breadcrumb Back Navigation */}
          <nav aria-label={t('backToGuides')} className="text-sm">
            <Link
              to={ROUTE_MAP.guides[locale]}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('backToGuides')}</span>
            </Link>
          </nav>

          {/* Editorial Article Header */}
          <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-10 shadow-xs space-y-10 min-w-0">
            <header className="space-y-4 border-b border-slate-100 pb-8 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-semibold text-blue-700">{t(`categoryLabels.${article.category}`)}</span>
                <span aria-hidden="true">·</span>
                <span>{locale === 'de-DE' ? 'Von TabKlar Team, fachlich geprüft' : 'By the TabKlar Team, checked against the official rules'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {t('publishedLabel')} {article.publishedIso}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t('updatedLabel')} {article.updatedIso}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{t('minutesRead', { count: article.readingMinutes })}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight text-balance break-words [overflow-wrap:anywhere]">
                {content.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">{content.excerpt}</p>
            </header>

            {/* Answer-First Block for Search Snippets & AI Engines */}
            <section aria-labelledby="direct-answer-heading" className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 sm:p-6 space-y-2 min-w-0">
              <h2 id="direct-answer-heading" className="text-sm font-bold uppercase tracking-wider text-blue-800 break-words">
                {content.directAnswerHeading}
              </h2>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium break-words [overflow-wrap:anywhere]">
                {content.directAnswer}
              </p>
            </section>

            {/* Deep Narrative Sections */}
            {content.sections.map((section) => (
              <section key={section.heading} className="space-y-4 min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-950 leading-snug break-words [overflow-wrap:anywhere]">{section.heading}</h2>
                {section.paragraphs.map((p) => (
                  <p key={p} className="text-sm sm:text-base text-slate-700 leading-relaxed break-words [overflow-wrap:anywhere]">
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1 min-w-0">
                    {section.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 min-w-0">
                        <CheckCircle2 className="h-4 w-4 text-blue-700 shrink-0 mt-1" aria-hidden="true" />
                        <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.codeExample && (
                  <figure className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden w-full max-w-full min-w-0">
                    <figcaption className="border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 break-words">
                      {section.codeExample.label}
                    </figcaption>
                    <pre className="w-full max-w-full overflow-x-auto p-4 text-xs leading-relaxed font-mono text-slate-100">
                      <code>{section.codeExample.code}</code>
                    </pre>
                  </figure>
                )}
              </section>
            ))}

            {/* Structured Comparison Table */}
            {content.comparisonTable && (
              <section className="space-y-3 min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-slate-950 break-words">{content.comparisonTable.caption}</h2>
                <div className="w-full max-w-full overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {content.comparisonTable.headers.map((header) => (
                          <th key={header} scope="col" className="px-4 py-3 font-bold text-slate-900">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {content.comparisonTable.rows.map((row) => (
                        <tr key={row[0]}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={`${row[0]}-${cIdx}`}
                              className={`px-4 py-3 text-slate-700 tabular-nums ${cIdx === 0 ? 'font-semibold text-slate-950' : ''}`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Step-by-Step HowTo Matching JSON-LD */}
            <section aria-labelledby="howto-heading" className="space-y-4 min-w-0">
              <h2 id="howto-heading" className="text-xl sm:text-2xl font-bold text-slate-950 break-words">
                {content.howToTitle}
              </h2>
              <ol className="space-y-4 min-w-0">
                {content.howToSteps.map((step, idx) => (
                  <li
                    key={step.name}
                    id={`step-${idx + 1}`}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 flex items-start gap-3 sm:gap-4 min-w-0"
                  >
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-xs font-bold text-white tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="space-y-1 min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-bold text-slate-950 break-words [overflow-wrap:anywhere]">{step.name}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Interactive Workspace Launch Banner */}
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
              <div className="space-y-1 min-w-0">
                <h2 className="text-base font-bold text-slate-950 break-words">{t('tryWorkspaceBannerTitle')}</h2>
                <p className="text-xs sm:text-sm text-slate-600 break-words">{t('tryWorkspaceBannerText')}</p>
              </div>
              <Link
                to={
                  article.targetWorkspaceTab === 'einvoice'
                    ? ROUTE_MAP.einvoiceValidator[locale]
                    : `${ROUTE_MAP.workspace[locale]}?tab=${article.targetWorkspaceTab}`
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 sm:px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 sm:whitespace-nowrap shrink-0 max-w-full"
              >
                <span>
                  {article.targetWorkspaceTab === 'einvoice'
                    ? t('tryEinvoiceCta')
                    : t('tryWorkspaceCta')}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </section>

            {/* Visible FAQ Section Matching FAQPage JSON-LD */}
            <section aria-labelledby="article-faq-heading" className="space-y-4 pt-4 border-t border-slate-100 min-w-0">
              <h2 id="article-faq-heading" className="text-xl sm:text-2xl font-bold text-slate-950 break-words">
                {content.faqHeading}
              </h2>
              <div className="space-y-4 min-w-0">
                {content.faqs.map((faq) => (
                  <div key={faq.q} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-1.5 min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-slate-950 break-words [overflow-wrap:anywhere]">{faq.q}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Research Papers & Official References */}
            {content.references && content.references.length > 0 && (
              <section aria-labelledby="article-references-heading" className="space-y-4 pt-4 border-t border-slate-100 min-w-0">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />
                  <h2 id="article-references-heading" className="text-lg sm:text-xl font-bold text-slate-950 break-words">
                    {content.referencesHeading || (locale === 'de-DE' ? 'Quellen, Studien & Dokumentation' : 'Research Papers & Official References')}
                  </h2>
                </div>
                <ol className="space-y-3 min-w-0">
                  {content.references.map((ref, idx) => (
                    <li key={ref.url + ref.title} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm space-y-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-baseline gap-1.5 font-semibold text-blue-700 hover:underline min-w-0 max-w-full break-words [overflow-wrap:anywhere]"
                        >
                          <span className="tabular-nums text-slate-600 font-mono text-xs shrink-0">[{idx + 1}]</span>
                          <span className="break-words [overflow-wrap:anywhere]">{ref.title}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 self-center" aria-hidden="true" />
                        </a>
                        <span className="text-xs font-medium text-slate-600 break-words">
                          {ref.source}{ref.year ? ` (${ref.year})` : ''}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">{ref.note}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <p className="text-xs text-slate-600 border-t border-slate-100 pt-5 leading-relaxed break-words">
              {t('verificationNote')}
            </p>
          </article>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <section aria-labelledby="related-guides-heading" className="space-y-4 min-w-0">
              <h2 id="related-guides-heading" className="text-xl font-bold text-slate-950 break-words">
                {t('relatedHeading')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 min-w-0">
                {relatedArticles.map((rel) => {
                  const relLoc = rel.locales[locale];
                  return (
                    <Link
                      key={rel.id}
                      to={getGuidePath(rel, locale)}
                      className="rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300 transition-colors space-y-2 block min-w-0"
                    >
                      <p className="text-xs font-semibold text-blue-700">{t(`categoryLabels.${rel.category}`)}</p>
                      <h3 className="text-base font-bold text-slate-950 leading-snug break-words [overflow-wrap:anywhere]">{relLoc.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-words [overflow-wrap:anywhere]">{relLoc.excerpt}</p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

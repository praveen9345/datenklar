import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface FaqEntry {
  q: string;
  a: string;
}

interface FaqSectionProps {
  previewLimit?: number;
  guidesTo?: string;
}

export function FaqSection({ previewLimit, guidesTo }: FaqSectionProps) {
  const { t, i18n } = useTranslation('faq');
  const items = t('items', { returnObjects: true }) as FaqEntry[];
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [expandedAll, setExpandedAll] = useState(false);

  const isDe = i18n.language?.startsWith('de');
  const hasMore = typeof previewLimit === 'number' && items.length > previewLimit && !expandedAll;
  const visibleItems = hasMore ? items.slice(0, previewLimit) : items;

  return (
    <section aria-labelledby="faq-heading" className="py-12 lg:py-16 bg-slate-50 border-t border-slate-200/80">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <h2 id="faq-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
            {t('heading')}
          </h2>
          {guidesTo && (
            <Link
              to={guidesTo}
              className="text-sm font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              {isDe ? 'Zu den Praxisratgebern →' : 'Browse detailed guides →'}
            </Link>
          )}
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 bg-white rounded-xl shadow-xs px-5 sm:px-7">
          {visibleItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const btnId = `faq-btn-${idx}`;
            return (
              <div key={item.q} className="py-4 sm:py-5">
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-blue-700' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    className="mt-2.5 text-sm text-slate-600 leading-relaxed pr-6"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {typeof previewLimit === 'number' && items.length > previewLimit && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setExpandedAll((prev) => !prev)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {expandedAll
                ? isDe
                  ? `Weniger Fragen anzeigen (${previewLimit})`
                  : `Show fewer questions (${previewLimit})`
                : isDe
                  ? `Alle ${items.length} Fragen anzeigen`
                  : `Show all ${items.length} questions`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

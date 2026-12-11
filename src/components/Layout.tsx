import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { SupportedLocale } from '../config/business';
import { ROUTE_MAP } from '../i18n/routeMap';
import { useFeedbackDialog } from '../context/FeedbackContext';
import { BrandLogo } from './BrandLogo';
import { FeedbackDialog } from './FeedbackDialog';
import { LanguageSwitcher } from './LanguageSwitcher';

interface LayoutProps {
  locale: SupportedLocale;
  children: React.ReactNode;
}

export function Layout({ locale, children }: LayoutProps) {
  const { t } = useTranslation(['common', 'navigation']);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const { openFeedback } = useFeedbackDialog();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        openButtonRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const closeMenu = () => {
    setMobileMenuOpen(false);
    openButtonRef.current?.focus();
  };

  // Concise single-line desktop navigation (Zone 2) paired with single Primary Workspace CTA (Zone 3)
  const navLinks = [
    { to: ROUTE_MAP.einvoiceValidator[locale], label: t('navigation:links.headerEinvoice') },
    { to: ROUTE_MAP.guides[locale], label: t('navigation:links.guides') },
    { to: ROUTE_MAP.example[locale], label: t('navigation:links.example') },
    { to: ROUTE_MAP.pricing[locale], label: t('navigation:links.pricing') },
  ];

  const mobileLinks = [
    { to: ROUTE_MAP.workspace[locale], label: t('navigation:links.workspace') },
    { to: ROUTE_MAP.services[locale], label: t('navigation:links.services') },
    { to: ROUTE_MAP.excelCleanup[locale], label: t('navigation:links.excelCleanup') },
    { to: ROUTE_MAP.pdfToExcel[locale], label: t('navigation:links.pdfToExcel') },
    { to: ROUTE_MAP.reportAutomation[locale], label: t('navigation:links.reportAutomation') },
    { to: ROUTE_MAP.einvoiceValidator[locale], label: t('navigation:links.einvoiceValidator') },
    { to: ROUTE_MAP.guides[locale], label: t('navigation:links.guides') },
    { to: ROUTE_MAP.example[locale], label: t('navigation:links.example') },
    { to: ROUTE_MAP.pricing[locale], label: t('navigation:links.pricing') },
  ];

  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white shadow-lg"
      >
        {t('common:skipToContent')}
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 lg:gap-8 px-4 sm:px-6 lg:px-8 h-16">
          {/* Zone 1: Brand mark + wordmark */}
          <Link
            to={ROUTE_MAP.home[locale]}
            aria-label={t('common:brandName')}
            className="inline-flex items-center whitespace-nowrap shrink-0 group transition-opacity hover:opacity-90"
          >
            <BrandLogo />
          </Link>

          {/* Zone 2: Focused single-line navigation */}
          <nav
            aria-label={t('navigation:mainNavLabel')}
            className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-medium text-slate-600"
          >
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-2 transition-colors ${
                    isActive
                      ? 'text-slate-950 font-semibold underline underline-offset-8 decoration-2 decoration-blue-700'
                      : 'text-slate-600 hover:text-slate-950 hover:underline hover:underline-offset-8 decoration-slate-300'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Language switcher + single Primary CTA */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="hidden sm:block">
              <LanguageSwitcher locale={locale} variant="header" />
            </div>
            <Link
              to={ROUTE_MAP.workspace[locale]}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === ROUTE_MAP.home[locale] || location.pathname === '/'
                  ? 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                  : 'bg-blue-700 text-white shadow-xs hover:bg-blue-800'
              }`}
            >
              <span>{t('navigation:primaryCta')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              ref={openButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={t('navigation:openMenu')}
              className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Accessible Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            ref={drawerRef}
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={t('navigation:mobileNavLabel')}
            className="lg:hidden border-t border-slate-200 bg-white px-4 py-5 shadow-lg"
          >
            <div className="flex items-center justify-between mb-4">
              <LanguageSwitcher locale={locale} variant="header" />
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeMenu}
                aria-label={t('navigation:closeMenu')}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav aria-label={t('navigation:mobileNavLabel')} className="flex flex-col gap-1">
              {mobileLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-blue-50 text-blue-800 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={ROUTE_MAP.workspace[locale]}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <span>{t('navigation:primaryCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white text-slate-700">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <Link to={ROUTE_MAP.home[locale]} aria-label={t('common:brandName')} className="inline-flex items-center">
                <BrandLogo />
              </Link>
              <p className="text-sm text-slate-600 max-w-sm leading-relaxed">{t('common:serviceArea')}</p>
              <p className="text-xs font-medium text-slate-500">{t('common:disclaimerNoAdvice')}</p>
              <div className="pt-1">
                <LanguageSwitcher locale={locale} variant="footer" />
              </div>
            </div>

            <div className="md:col-span-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3.5">
                {t('navigation:footer.servicesHeading')}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to={ROUTE_MAP.workspace[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.workspace')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.excelCleanup[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:links.excelCleanup')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.pdfToExcel[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:links.pdfToExcel')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.reportAutomation[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:links.reportAutomation')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.einvoiceValidator[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:links.einvoiceValidator')}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3.5">
                {t('navigation:footer.companyHeading')}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to={ROUTE_MAP.services[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.services')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.guides[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.guides')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.example[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.example')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.pricing[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.pricing')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.assessment[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.assessment')}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openFeedback({ tool: 'general' })}
                    className="hover:text-slate-950 transition-colors cursor-pointer text-left"
                  >
                    {t('common:feedback.triggerBtn')}
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3.5">
                {t('navigation:footer.legalHeading')}
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>
                  <Link to={ROUTE_MAP.privacy[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.privacy')}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTE_MAP.terms[locale]} className="hover:text-slate-950 transition-colors">
                    {t('navigation:footer.terms')}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>{t('common:copyright', { year: currentYear })}</p>
            <p>{t('common:analyticsDisabledNotice')}</p>
          </div>
        </div>
      </footer>

      <FeedbackDialog locale={locale} />
    </div>
  );
}

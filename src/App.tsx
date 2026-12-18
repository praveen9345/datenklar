import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { SupportedLocale } from './config/business';
import { AssessmentProvider } from './context/AssessmentContext';
import { FeedbackProvider } from './context/FeedbackContext';
import { Layout } from './components/Layout';
import { setActiveLocale } from './i18n/index';
import { persistLocalePreference, resolveInitialLocale } from './i18n/localeConfig';
import { normalizePathname, ROUTE_MAP } from './i18n/routeMap';

import HomePage from './pages/HomePage';

function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    try {
      return await importer();
    } catch (firstError) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      try {
        return await importer();
      } catch {
        throw firstError;
      }
    }
  });
}

// Route-level code splitting so admin code is never loaded on public pages
const ServicesOverviewPage = lazyWithRetry(() => import('./pages/ServicesOverviewPage'));
const ServiceDetailPage = lazyWithRetry(() => import('./pages/ServiceDetailPage'));
const AssessmentWizardPage = lazyWithRetry(() => import('./pages/AssessmentWizardPage'));
const PricingPage = lazyWithRetry(() => import('./pages/PricingPage'));
const ExamplePage = lazyWithRetry(() => import('./pages/ExamplePage'));
const LegalPage = lazyWithRetry(() => import('./pages/LegalPages'));
const ThankYouPage = lazyWithRetry(() => import('./pages/ThankYouPage'));
const WorkspacePage = lazyWithRetry(() => import('./pages/WorkspacePage'));
const GuidesPage = lazyWithRetry(() => import('./pages/GuidesPage'));
const ArticlePage = lazyWithRetry(() => import('./pages/ArticlePage'));
const EInvoiceValidatorPage = lazyWithRetry(() => import('./pages/EInvoiceValidatorPage'));
const EInvoiceViewerPage = lazyWithRetry(() => import('./pages/EInvoiceViewerPage'));

function LocaleSync({ locale, children }: { locale: SupportedLocale; children: React.ReactNode }) {
  useEffect(() => {
    void setActiveLocale(locale);
  }, [locale]);
  return <Layout locale={locale}>{children}</Layout>;
}

function RootRedirect({ fromUnknownPath = false }: { fromUnknownPath?: boolean }) {
  const location = useLocation();
  const targetLocale = resolveInitialLocale();

  useEffect(() => {
    persistLocalePreference(targetLocale);
  }, [targetLocale]);

  return (
    <Navigate
      to={`${ROUTE_MAP.home[targetLocale]}${location.search}`}
      state={fromUnknownPath ? { malformedUrlRedirect: true } : undefined}
      replace
    />
  );
}

function LoadingFallback() {
  const { t } = useTranslation('common');
  return (
    <div className="py-20 text-center text-sm text-slate-600" role="status">
      {t('loading')}
    </div>
  );
}

class RouteErrorBoundary extends React.Component<
  { pathname: string; children: React.ReactNode },
  { hasError: boolean; lastPathname: string }
> {
  constructor(props: { pathname: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, lastPathname: props.pathname };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  static getDerivedStateFromProps(
    nextProps: { pathname: string },
    prevState: { hasError: boolean; lastPathname: string }
  ) {
    if (nextProps.pathname !== prevState.lastPathname) {
      return { hasError: false, lastPathname: nextProps.pathname };
    }
    return null;
  }

  render() {
    if (this.state.hasError) {
      const isDe = !this.props.pathname.startsWith('/en');
      return (
        <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4" role="alert">
          <h1 className="text-xl font-bold text-slate-900">
            {isDe ? 'Ansicht konnte nicht geladen werden' : 'Could not load this view'}
          </h1>
          <p className="text-sm text-slate-600">
            {isDe
              ? 'Bitte laden Sie die Seite neu, um die aktuelle Ansicht abzurufen.'
              : 'Please reload the page to load the latest view.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 cursor-pointer"
          >
            {isDe ? 'Seite neu laden' : 'Reload page'}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function AppRoutes() {
  const location = useLocation();
  if (location.pathname.length > 1 && location.pathname.endsWith('/')) {
    const cleanPath = normalizePathname(location.pathname);
    return <Navigate to={`${cleanPath}${location.search}${location.hash}`} replace />;
  }

  return (
    <FeedbackProvider>
      <RouteErrorBoundary pathname={location.pathname}>
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
          <Route path="/" element={<RootRedirect />} />

        {/* German Routes */}
        <Route
          path="/de"
          element={
            <LocaleSync locale="de-DE">
              <HomePage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/leistungen"
          element={
            <LocaleSync locale="de-DE">
              <ServicesOverviewPage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/excel-bereinigung"
          element={
            <LocaleSync locale="de-DE">
              <ServiceDetailPage locale="de-DE" serviceType="excelCleanup" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/pdf-in-excel"
          element={
            <LocaleSync locale="de-DE">
              <ServiceDetailPage locale="de-DE" serviceType="pdfToExcel" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/monatsreport-automatisierung"
          element={
            <LocaleSync locale="de-DE">
              <ServiceDetailPage locale="de-DE" serviceType="reportAutomation" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/werkzeug"
          element={
            <LocaleSync locale="de-DE">
              <WorkspacePage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/werkzeug/e-rechnung-pruefen"
          element={
            <LocaleSync locale="de-DE">
              <EInvoiceValidatorPage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/werkzeug/e-rechnung-anzeigen"
          element={
            <LocaleSync locale="de-DE">
              <EInvoiceViewerPage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/ratgeber"
          element={
            <LocaleSync locale="de-DE">
              <GuidesPage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/ratgeber/:slug"
          element={
            <LocaleSync locale="de-DE">
              <ArticlePage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/dateipruefung"
          element={
            <LocaleSync locale="de-DE">
              <AssessmentWizardPage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/preise"
          element={
            <LocaleSync locale="de-DE">
              <PricingPage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/beispiel"
          element={
            <LocaleSync locale="de-DE">
              <ExamplePage locale="de-DE" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/datenschutz"
          element={
            <LocaleSync locale="de-DE">
              <LegalPage locale="de-DE" kind="privacy" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/agb-hinweise"
          element={
            <LocaleSync locale="de-DE">
              <LegalPage locale="de-DE" kind="terms" />
            </LocaleSync>
          }
        />
        <Route
          path="/de/danke"
          element={
            <LocaleSync locale="de-DE">
              <ThankYouPage locale="de-DE" />
            </LocaleSync>
          }
        />

        {/* English Routes */}
        <Route
          path="/en"
          element={
            <LocaleSync locale="en-GB">
              <HomePage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/services"
          element={
            <LocaleSync locale="en-GB">
              <ServicesOverviewPage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/excel-cleanup"
          element={
            <LocaleSync locale="en-GB">
              <ServiceDetailPage locale="en-GB" serviceType="excelCleanup" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/pdf-to-excel"
          element={
            <LocaleSync locale="en-GB">
              <ServiceDetailPage locale="en-GB" serviceType="pdfToExcel" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/monthly-report-automation"
          element={
            <LocaleSync locale="en-GB">
              <ServiceDetailPage locale="en-GB" serviceType="reportAutomation" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/workspace"
          element={
            <LocaleSync locale="en-GB">
              <WorkspacePage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/tool/e-invoice-validator"
          element={
            <LocaleSync locale="en-GB">
              <EInvoiceValidatorPage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/tool/e-invoice-viewer"
          element={
            <LocaleSync locale="en-GB">
              <EInvoiceViewerPage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/guides"
          element={
            <LocaleSync locale="en-GB">
              <GuidesPage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/guides/:slug"
          element={
            <LocaleSync locale="en-GB">
              <ArticlePage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/file-assessment"
          element={
            <LocaleSync locale="en-GB">
              <AssessmentWizardPage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/pricing"
          element={
            <LocaleSync locale="en-GB">
              <PricingPage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/example"
          element={
            <LocaleSync locale="en-GB">
              <ExamplePage locale="en-GB" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/privacy"
          element={
            <LocaleSync locale="en-GB">
              <LegalPage locale="en-GB" kind="privacy" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/terms-notice"
          element={
            <LocaleSync locale="en-GB">
              <LegalPage locale="en-GB" kind="terms" />
            </LocaleSync>
          }
        />
        <Route
          path="/en/thank-you"
          element={
            <LocaleSync locale="en-GB">
              <ThankYouPage locale="en-GB" />
            </LocaleSync>
          }
        />

        {/* Fallback for malformed language prefixes */}
        <Route path="*" element={<RootRedirect fromUnknownPath />} />
      </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </FeedbackProvider>
  );
}

export default function App() {
  return (
    <AssessmentProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AssessmentProvider>
  );
}

import { useEffect, useRef, useState } from 'react';
import {
  CURRENCIES,
  CurrencyCode,
  detectCountryCodeFromTimezone,
  detectRegionFromTimezone,
  RegionKey,
  RouteItem,
  routesByRegion,
} from './data/routes';
import {
  AirportOption,
  detectCurrencyFromTimezone,
  detectUserLocation,
  loadLastFlightSearch,
} from './utils/flightSearch';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { SearchCard } from './components/SearchCard';
import { TravelEssentials } from './components/TravelEssentials';
import { TrustBadges } from './components/TrustBadges';
import { PopularRoutes } from './components/PopularRoutes';
import { WhyBookzora } from './components/WhyBookzora';
import { Footer } from './components/Footer';
import { ResultsPage } from './components/ResultsPage';
import { ClaimsPage } from './components/ClaimsPage';
import { FestivalBanner } from './components/FestivalBanner';
import { ZoraAssistant } from './components/ZoraAssistant';
import { SouthAsiaRoutes } from './components/SouthAsiaRoutes';
import { RouteGuidePage } from './components/RouteGuidePage';
import { BlogPage } from './components/BlogPage';
import { TravelGuidesPreview } from './components/TravelGuidesPreview';
import { getBlogSlugFromPathname } from './data/travelGuides';
import {
  CorridorSlug,
  getSouthAsiaGuide,
  getSouthAsiaSlugFromPathname,
} from './data/southAsiaRoutes';
import {
  CURRENCY_MANUAL_KEY,
  CURRENCY_STORAGE_KEY,
  installGlobalOutboundCurrencyGuard,
  persistActiveCurrency,
  syncOutboundAnchorsCurrency,
} from './utils/outboundCurrency';
import {
  applyDocumentLanguage,
  COUNTRY_STORAGE_KEY,
  CountryOption,
  getSavedCountry,
  getSavedLanguage,
  LANGUAGE_STORAGE_KEY,
  LanguageCode,
} from './utils/i18n';

function isValidCurrency(code: string | null): code is CurrencyCode {
  if (!code) return false;
  return CURRENCIES.some((c) => c.code === code.toUpperCase());
}

function getInitialCurrency(onResults: boolean): CurrencyCode {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlCurrency = params.get('currency')?.toUpperCase() ?? null;
    if (isValidCurrency(urlCurrency)) {
      return urlCurrency;
    }
    const saved =
      (sessionStorage.getItem(CURRENCY_STORAGE_KEY) ??
        localStorage.getItem(CURRENCY_STORAGE_KEY))?.toUpperCase() ?? null;
    const isManual =
      sessionStorage.getItem(CURRENCY_MANUAL_KEY) === '1' ||
      localStorage.getItem(CURRENCY_MANUAL_KEY) === '1';
    if (isValidCurrency(saved) && (isManual || onResults)) {
      return saved;
    }
  } catch {
    // ignore storage/url errors
  }
  return detectCurrencyFromTimezone();
}

function hasManualOrUrlCurrency(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (isValidCurrency(params.get('currency')?.toUpperCase() ?? null)) return true;
    const isManual =
      sessionStorage.getItem(CURRENCY_MANUAL_KEY) === '1' ||
      localStorage.getItem(CURRENCY_MANUAL_KEY) === '1';
    const saved =
      (sessionStorage.getItem(CURRENCY_STORAGE_KEY) ??
        localStorage.getItem(CURRENCY_STORAGE_KEY))?.toUpperCase() ?? null;
    if (isManual && isValidCurrency(saved)) {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

function isResultsPathname(pathname: string): boolean {
  return pathname === '/results' || pathname.startsWith('/results/');
}

function isClaimsPathname(pathname: string): boolean {
  return pathname === '/claims' || pathname.startsWith('/claims/');
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [regionKey, setRegionKey] = useState<RegionKey>(() => detectRegionFromTimezone());
  const [countryCode, setCountryCode] = useState<string>(
    () => getSavedCountry() ?? detectCountryCodeFromTimezone() ?? 'US'
  );
  const [routeCountryCode, setRouteCountryCode] = useState<string | null>(
    () => getSavedCountry() ?? detectCountryCodeFromTimezone()
  );
  const [language, setLanguage] = useState<LanguageCode>(() => getSavedLanguage());
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    getInitialCurrency(isResultsPathname(window.location.pathname))
  );
  const [fromAirport, setFromAirport] = useState<AirportOption | null>(
    () => loadLastFlightSearch()?.fromAirport ?? null
  );
  const [toAirport, setToAirport] = useState<AirportOption | null>(
    () => loadLastFlightSearch()?.toAirport ?? null
  );

  const searchCardRef = useRef<HTMLDivElement>(null);
  const currencyRef = useRef<CurrencyCode>(currency);
  const userOverrodeRegion = useRef(Boolean(getSavedCountry()));
  const userOverrodeCurrency = useRef(hasManualOrUrlCurrency());

  useEffect(() => {
    currencyRef.current = currency;
    persistActiveCurrency(currency);
    syncOutboundAnchorsCurrency(currency);
  }, [currency]);

  useEffect(() => {
    return installGlobalOutboundCurrencyGuard(() => currencyRef.current);
  }, []);

  useEffect(() => {
    applyDocumentLanguage(language);
  }, [language]);

  const onResultsPage = isResultsPathname(pathname);
  const onClaimsPage = isClaimsPathname(pathname);
  const guideSlug = getSouthAsiaSlugFromPathname(pathname);
  const activeGuide = getSouthAsiaGuide(guideSlug);
  const blogRoute = getBlogSlugFromPathname(pathname);

  // Sync route on browser back/forward navigation
  useEffect(() => {
    function handlePopState() {
      const nextPath = window.location.pathname;
      if (isResultsPathname(window.location.pathname) === false && onResultsPage) {
        window.location.assign(nextPath + window.location.search);
        return;
      }
      setPathname(nextPath);
      const urlCurrency = new URLSearchParams(window.location.search)
        .get('currency')
        ?.toUpperCase() ?? null;
      if (isValidCurrency(urlCurrency)) {
        setCurrency(urlCurrency);
      }
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [onResultsPage]);

  // Silent country detection (/api/geo -> ipwho.is -> ipapi.co) on homepage load
  useEffect(() => {
    if (onResultsPage || onClaimsPage || activeGuide || blogRoute.onBlog) return;
    const controller = new AbortController();

    detectUserLocation(controller.signal).then((detected) => {
      if (!detected || controller.signal.aborted) return;
      if (!userOverrodeRegion.current) {
        setRegionKey(detected.regionKey);
        if (detected.countryCode) {
          setCountryCode(detected.countryCode);
          setRouteCountryCode(detected.countryCode);
        }
      }
      if (!userOverrodeCurrency.current) {
        setCurrency(detected.currency);
        persistActiveCurrency(detected.currency);
      }
    });

    return () => controller.abort();
  }, [onResultsPage, onClaimsPage, activeGuide, blogRoute.onBlog]);

  function scrollToSearch() {
    searchCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleCurrencyChange(next: CurrencyCode) {
    userOverrodeCurrency.current = true;
    currencyRef.current = next;
    setCurrency(next);
    persistActiveCurrency(next, true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('currency', next);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore storage/url restrictions
    }
  }

  function handleRegionChange(nextRegion: RegionKey) {
    userOverrodeRegion.current = true;
    setRouteCountryCode(null);
    setRegionKey(nextRegion);
    handleCurrencyChange(routesByRegion[nextRegion].defaultCurrency);
  }

  function handleCountryChange(country: CountryOption) {
    userOverrodeRegion.current = true;
    setCountryCode(country.code);
    setRouteCountryCode(country.code);
    setRegionKey(country.regionKey);
    try {
      localStorage.setItem(COUNTRY_STORAGE_KEY, country.code);
    } catch {
      // ignore storage restrictions
    }
    handleCurrencyChange(country.currency);
  }

  function handleLanguageChange(nextLang: LanguageCode) {
    setLanguage(nextLang);
    applyDocumentLanguage(nextLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage restrictions
    }
  }

  function handleSelectRoute(route: RouteItem) {
    setFromAirport({
      code: route.fromCode,
      city: route.fromCity,
      country: route.fromCountry,
      airport: route.fromAirport,
      type: 'airport',
    });
    setToAirport({
      code: route.toCode,
      city: route.toCity,
      country: route.toCountry,
      airport: route.toAirport,
      type: 'airport',
    });
    scrollToSearch();
  }

  function handleBackHome() {
    const query = userOverrodeCurrency.current ? `?currency=${encodeURIComponent(currency)}` : '';
    persistActiveCurrency(currency);
    window.location.assign(`/${query}`);
  }

  function handleOpenClaims() {
    window.history.pushState({}, '', '/claims');
    setPathname('/claims');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleBackFromClaims() {
    window.history.pushState({}, '', '/');
    setPathname('/');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleOpenGuide(slug: CorridorSlug) {
    window.history.pushState({}, '', `/flights/${slug}`);
    setPathname(`/flights/${slug}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleOpenBlog() {
    window.history.pushState({}, '', '/blog');
    setPathname('/blog');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleOpenArticle(slug: string) {
    window.history.pushState({}, '', `/blog/${slug}`);
    setPathname(`/blog/${slug}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleSelectRouteFromGuide(route: RouteItem) {
    setFromAirport({
      code: route.fromCode,
      city: route.fromCity,
      country: route.fromCountry,
      airport: route.fromAirport,
      type: 'airport',
    });
    setToAirport({
      code: route.toCode,
      city: route.toCity,
      country: route.toCountry,
      airport: route.toAirport,
      type: 'airport',
    });
    window.history.pushState({}, '', '/');
    setPathname('/');
    window.setTimeout(() => {
      searchCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  if (onResultsPage) {
    return (
      <ResultsPage
        currency={currency}
        countryCode={countryCode}
        language={language}
        onCurrencyChange={handleCurrencyChange}
        onCountryChange={handleCountryChange}
        onLanguageChange={handleLanguageChange}
        onBackHome={handleBackHome}
      />
    );
  }

  if (onClaimsPage) {
    return (
      <>
        <ClaimsPage
          currency={currency}
          countryCode={countryCode}
          language={language}
          onCurrencyChange={handleCurrencyChange}
          onCountryChange={handleCountryChange}
          onLanguageChange={handleLanguageChange}
          onBackHome={handleBackFromClaims}
          onOpenBlog={handleOpenBlog}
        />
        <ZoraAssistant
          language={language}
          onSelectRoute={handleSelectRouteFromGuide}
          onOpenGuide={handleOpenGuide}
          onOpenClaims={handleOpenClaims}
          onFocusSearch={handleBackFromClaims}
        />
      </>
    );
  }

  if (activeGuide) {
    return (
      <>
        <RouteGuidePage
          guide={activeGuide}
          currency={currency}
          countryCode={countryCode}
          language={language}
          onCurrencyChange={handleCurrencyChange}
          onCountryChange={handleCountryChange}
          onLanguageChange={handleLanguageChange}
          onBackHome={handleBackFromClaims}
          onSelectRoute={handleSelectRouteFromGuide}
          onOpenGuide={handleOpenGuide}
          onOpenBlog={handleOpenBlog}
        />
        <ZoraAssistant
          language={language}
          onSelectRoute={handleSelectRouteFromGuide}
          onOpenGuide={handleOpenGuide}
          onOpenClaims={handleOpenClaims}
          onFocusSearch={handleBackFromClaims}
        />
      </>
    );
  }

  if (blogRoute.onBlog) {
    return (
      <>
        <BlogPage
          articleSlug={blogRoute.slug}
          currency={currency}
          countryCode={countryCode}
          language={language}
          onCurrencyChange={handleCurrencyChange}
          onCountryChange={handleCountryChange}
          onLanguageChange={handleLanguageChange}
          onBackHome={handleBackFromClaims}
          onOpenBlog={handleOpenBlog}
          onOpenArticle={handleOpenArticle}
        />
        <ZoraAssistant
          language={language}
          onSelectRoute={handleSelectRouteFromGuide}
          onOpenGuide={handleOpenGuide}
          onOpenClaims={handleOpenClaims}
          onFocusSearch={handleBackFromClaims}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0F172A] overflow-x-hidden">
      <Header
        currency={currency}
        countryCode={countryCode}
        language={language}
        onCurrencyChange={handleCurrencyChange}
        onCountryChange={handleCountryChange}
        onLanguageChange={handleLanguageChange}
        onFlightsClick={scrollToSearch}
        onGuidesClick={handleOpenBlog}
      />

      <FestivalBanner countryCode={countryCode} />

      <main className="flex-1 w-full">
        <HeroBanner language={language} />
        <SearchCard
          fromAirport={fromAirport}
          toAirport={toAirport}
          onFromChange={setFromAirport}
          onToChange={setToAirport}
          currency={currency}
          language={language}
          cardRef={searchCardRef}
        />
        <TravelEssentials onOpenClaims={handleOpenClaims} currency={currency} />
        <TrustBadges language={language} />
        <PopularRoutes
          regionKey={regionKey}
          detectedCountryCode={routeCountryCode}
          language={language}
          onRegionChange={handleRegionChange}
          onSelectRoute={handleSelectRoute}
        />
        <SouthAsiaRoutes
          onSelectRoute={handleSelectRoute}
          onOpenGuide={handleOpenGuide}
        />
        <WhyBookzora language={language} />
        <TravelGuidesPreview
          onOpenBlog={handleOpenBlog}
          onOpenArticle={handleOpenArticle}
        />
      </main>

      <Footer language={language} currency={currency} onOpenBlog={handleOpenBlog} />
      <ZoraAssistant
        language={language}
        onSelectRoute={handleSelectRoute}
        onOpenGuide={handleOpenGuide}
        onOpenClaims={handleOpenClaims}
        onFocusSearch={scrollToSearch}
      />
    </div>
  );
}

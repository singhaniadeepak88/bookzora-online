import { useEffect, useRef, useState } from 'react';
import {
  CURRENCIES,
  CurrencyCode,
  detectRegionFromTimezone,
  RegionKey,
  RouteItem,
  routesByRegion,
} from './data/routes';
import { AirportOption, detectUserLocation } from './utils/flightSearch';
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

const CURRENCY_STORAGE_KEY = 'bookzora_currency';

function isValidCurrency(code: string | null): code is CurrencyCode {
  if (!code) return false;
  return CURRENCIES.some((c) => c.code === code.toUpperCase());
}

function getInitialCurrency(regionKey: RegionKey): CurrencyCode {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlCurrency = params.get('currency')?.toUpperCase() ?? null;
    if (isValidCurrency(urlCurrency)) {
      return urlCurrency;
    }
    const saved = sessionStorage.getItem(CURRENCY_STORAGE_KEY)?.toUpperCase() ?? null;
    if (isValidCurrency(saved)) {
      return saved;
    }
  } catch {
    // ignore storage/url errors
  }
  return routesByRegion[regionKey].defaultCurrency;
}

function hasSavedOrUrlCurrency(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (isValidCurrency(params.get('currency')?.toUpperCase() ?? null)) return true;
    if (isValidCurrency(sessionStorage.getItem(CURRENCY_STORAGE_KEY)?.toUpperCase() ?? null)) {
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
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    getInitialCurrency(detectRegionFromTimezone())
  );
  const [fromAirport, setFromAirport] = useState<AirportOption | null>(null);
  const [toAirport, setToAirport] = useState<AirportOption | null>(null);

  const searchCardRef = useRef<HTMLDivElement>(null);
  const userOverrodeRegion = useRef(false);
  const userOverrodeCurrency = useRef(hasSavedOrUrlCurrency());

  const onResultsPage = isResultsPathname(pathname);
  const onClaimsPage = isClaimsPathname(pathname);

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

  // Silent IP-based location detection on homepage load (no permission popup)
  useEffect(() => {
    if (onResultsPage || onClaimsPage) return;
    const controller = new AbortController();

    detectUserLocation(controller.signal).then((detected) => {
      if (!detected || controller.signal.aborted) return;
      if (!userOverrodeRegion.current) {
        setRegionKey(detected.regionKey);
      }
      if (!userOverrodeCurrency.current) {
        setCurrency(detected.currency);
      }
    });

    return () => controller.abort();
  }, [onResultsPage, onClaimsPage]);

  function scrollToSearch() {
    searchCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleCurrencyChange(next: CurrencyCode) {
    userOverrodeCurrency.current = true;
    setCurrency(next);
    try {
      sessionStorage.setItem(CURRENCY_STORAGE_KEY, next);
      const url = new URL(window.location.href);
      url.searchParams.set('currency', next);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore storage/url restrictions
    }
  }

  function handleRegionChange(nextRegion: RegionKey) {
    userOverrodeRegion.current = true;
    setRegionKey(nextRegion);
    handleCurrencyChange(routesByRegion[nextRegion].defaultCurrency);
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
    try {
      sessionStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // ignore
    }
    window.location.assign('/');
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

  if (onResultsPage) {
    return (
      <ResultsPage
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        onBackHome={handleBackHome}
      />
    );
  }

  if (onClaimsPage) {
    return (
      <ClaimsPage
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        onBackHome={handleBackFromClaims}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0F172A] overflow-x-hidden">
      <Header
        currency={currency}
        onCurrencyChange={handleCurrencyChange}
        onFlightsClick={scrollToSearch}
      />

      <main className="flex-1 w-full">
        <HeroBanner />
        <SearchCard
          fromAirport={fromAirport}
          toAirport={toAirport}
          onFromChange={setFromAirport}
          onToChange={setToAirport}
          currency={currency}
          cardRef={searchCardRef}
        />
        <TravelEssentials onOpenClaims={handleOpenClaims} />
        <TrustBadges />
        <PopularRoutes
          regionKey={regionKey}
          onRegionChange={handleRegionChange}
          onSelectRoute={handleSelectRoute}
        />
        <WhyBookzora />
      </main>

      <Footer />
    </div>
  );
}

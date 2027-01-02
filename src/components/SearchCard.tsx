import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  BedDouble,
  Bus,
  Calendar,
  Car,
  ChevronDown,
  Compass,
  ExternalLink,
  Loader2,
  Map as MapIcon,
  Minus,
  Plane,
  Plus,
  Search,
  Ticket,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { CurrencyCode } from '../data/routes';
import {
  buildCurrencySafeOutboundUrl,
  persistActiveCurrency,
} from '../utils/outboundCurrency';
import {
  AFFILIATE_LINK_PROPS,
  PARTNERS,
  UPCOMING_HOTEL_PARTNERS,
} from '../config/partners';
import {
  AirportOption,
  buildTravelpayoutsUrl,
  CabinClass,
  FALLBACK_AIRPORTS,
  filterFallbackAirports,
  formatAirportDisplay,
  getDateOffsetIso,
  loadLastFlightSearch,
  saveLastFlightSearch,
  searchAirports,
  TripType,
} from '../utils/flightSearch';
import { CalendarMode, PriceCalendar } from './PriceCalendar';
import { getTranslations, LanguageCode } from '../utils/i18n';

interface SearchCardProps {
  fromAirport: AirportOption | null;
  toAirport: AirportOption | null;
  onFromChange: (airport: AirportOption | null) => void;
  onToChange: (airport: AirportOption | null) => void;
  currency: CurrencyCode;
  language?: LanguageCode;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

function formatReadableDate(iso: string, fallback = 'Select date', locale = 'en-US'): string {
  if (!iso) return fallback;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return fallback;
  const dateObj = new Date(y, m - 1, d);
  try {
    return dateObj.toLocaleDateString(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  } catch {
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }
}

function resolveCalendarIataCode(
  selected: AirportOption | null,
  rawQuery: string
): string | undefined {
  if (selected?.code) return selected.code.toUpperCase();
  const trimmed = rawQuery.trim();
  if (!trimmed) return undefined;
  const upper = trimmed.toUpperCase();
  if (/^[A-Z]{3}$/.test(upper)) return upper;
  const parenMatch = upper.match(/\(([A-Z]{3})\)/);
  if (parenMatch?.[1]) return parenMatch[1];
  const lower = trimmed.toLowerCase();
  const cityMatch = FALLBACK_AIRPORTS.find((a) => a.city.toLowerCase() === lower);
  return cityMatch?.code;
}

const CABIN_CLASSES: CabinClass[] = ['Economy', 'Premium Economy', 'Business', 'First'];

type ActivityCategory = 'All' | 'Attractions' | 'Transfers' | 'Day Tours' | 'Food & Culture';

const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'All',
  'Attractions',
  'Transfers',
  'Day Tours',
  'Food & Culture',
];

const EXPERIENCE_CARDS = [
  {
    id: 'theme-parks',
    category: 'Attractions' as const,
    title: 'Theme Parks & Attractions',
    description: 'Skip-the-line entry for landmarks, museums, and theme parks.',
    ctaLabel: 'Check availability',
    url: PARTNERS.activities.klook.url,
    icon: Ticket,
  },
  {
    id: 'transfers',
    category: 'Transfers' as const,
    title: 'Airport Transfers & Passes',
    description: 'Private pickups, airport shuttles, and city transit passes.',
    ctaLabel: 'View options',
    url: PARTNERS.activities.klook.url,
    icon: Car,
  },
  {
    id: 'day-tours',
    category: 'Day Tours' as const,
    title: 'Guided Day Tours',
    description: 'Full-day sightseeing, island trips, and local-led excursions.',
    ctaLabel: 'View options',
    url: PARTNERS.activities.kkday.url,
    icon: MapIcon,
  },
  {
    id: 'food-culture',
    category: 'Food & Culture' as const,
    title: 'Food & Cultural Experiences',
    description: 'Street food walks, workshops, and regional cultural tours.',
    ctaLabel: 'Check availability',
    url: PARTNERS.activities.kkday.url,
    icon: Utensils,
  },
];

export function SearchCard({
  fromAirport,
  toAirport,
  onFromChange,
  onToChange,
  currency,
  language = 'en',
  cardRef,
}: SearchCardProps) {
  const t = getTranslations(language);
  const cabinLabelMap: Record<CabinClass, string> = {
    Economy: t.economy,
    'Premium Economy': t.premiumEconomy,
    Business: t.business,
    First: t.first,
  };
  const tripTypeLabelMap: Record<TripType, string> = {
    'ONE WAY': t.oneWay,
    'ROUND TRIP': t.roundTrip,
    'MULTI CITY': t.multiCity,
  };
  const todayIso = getDateOffsetIso(0);
  const [savedSearch] = useState(() => loadLastFlightSearch());

  const [activeTab, setActiveTab] = useState<'flights' | 'hotels' | 'activities' | 'bus'>('flights');
  const [activityCategory, setActivityCategory] = useState<ActivityCategory>('All');
  const [tripType, setTripType] = useState<TripType>(() => savedSearch?.tripType ?? 'ONE WAY');

  // Input query text synced with selected airport objects (restored from last search if present)
  const [fromQuery, setFromQuery] = useState(() => formatAirportDisplay(fromAirport));
  const [toQuery, setToQuery] = useState(() => formatAirportDisplay(toAirport));

  // Sync external updates (e.g., clicking a Popular Route card) without clearing raw typed text on swap
  useEffect(() => {
    if (fromAirport) {
      setFromQuery(formatAirportDisplay(fromAirport));
    }
  }, [fromAirport]);

  useEffect(() => {
    if (toAirport) {
      setToQuery(formatAirportDisplay(toAirport));
    }
  }, [toAirport]);

  const [departureDate, setDepartureDate] = useState(
    () => savedSearch?.departureDate ?? getDateOffsetIso(1)
  );
  const [returnDate, setReturnDate] = useState(
    () => savedSearch?.returnDate ?? getDateOffsetIso(8)
  );
  const [openCalendar, setOpenCalendar] = useState<CalendarMode | null>(null);

  const [adults, setAdults] = useState(() => savedSearch?.adults ?? 1);
  const [children, setChildren] = useState(() => savedSearch?.children ?? 0);
  const [infants, setInfants] = useState(() => savedSearch?.infants ?? 0);
  const [cabinClass, setCabinClass] = useState<CabinClass>(
    () => savedSearch?.cabinClass ?? 'Economy'
  );
  const [travellerOpen, setTravellerOpen] = useState(false);

  // Keep last search form persisted in sessionStorage so returning from /results never resets it
  useEffect(() => {
    saveLastFlightSearch({
      fromAirport,
      toAirport,
      tripType,
      departureDate,
      returnDate,
      adults,
      children,
      infants,
      cabinClass,
    });
  }, [fromAirport, toAirport, tripType, departureDate, returnDate, adults, children, infants, cabinClass]);

  const [activeField, setActiveField] = useState<'from' | 'to' | null>(null);
  const [fromResults, setFromResults] = useState<AirportOption[]>(() => FALLBACK_AIRPORTS.slice(0, 8));
  const [toResults, setToResults] = useState<AirportOption[]>(() => FALLBACK_AIRPORTS.slice(0, 8));
  const [loadingField, setLoadingField] = useState<'from' | 'to' | null>(null);

  const [swapping, setSwapping] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);
  const travellerRef = useRef<HTMLDivElement>(null);

  const totalTravellers = adults + children + infants;
  const travellerLabel = `${totalTravellers} ${
    totalTravellers === 1 ? t.traveller : t.travellers
  }, ${cabinLabelMap[cabinClass]}`;

  // Clamp infants whenever adults drops below infants
  useEffect(() => {
    if (infants > adults) {
      setInfants(adults);
    }
  }, [adults, infants]);

  // Keep return date >= departure date
  useEffect(() => {
    if (returnDate && departureDate && returnDate < departureDate) {
      setReturnDate(departureDate);
    }
  }, [departureDate, returnDate]);

  // Lock body scroll on mobile when bottom sheet is open
  useEffect(() => {
    if (!travellerOpen) return;
    const isMobile = window.matchMedia('(max-width: 639px)').matches;
    if (isMobile) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [travellerOpen]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (fromRef.current && !fromRef.current.contains(target) && activeField === 'from') {
        setActiveField(null);
      }
      if (toRef.current && !toRef.current.contains(target) && activeField === 'to') {
        setActiveField(null);
      }
      if (
        travellerRef.current &&
        !travellerRef.current.contains(target) &&
        window.matchMedia('(min-width: 640px)').matches
      ) {
        setTravellerOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [activeField]);

  // Debounced Travelpayouts autocomplete for active FROM field
  useEffect(() => {
    if (activeField !== 'from') return;

    const cleanQuery =
      fromAirport && fromQuery === formatAirportDisplay(fromAirport) ? '' : fromQuery;

    setFromResults(filterFallbackAirports(cleanQuery));

    if (cleanQuery.trim().length < 2) {
      setLoadingField(null);
      return;
    }

    const controller = new AbortController();
    setLoadingField('from');

    const timer = window.setTimeout(async () => {
      try {
        const results = await searchAirports(cleanQuery, controller.signal);
        setFromResults(results);
      } catch {
        // aborted or failed; keep local fallback matches
      } finally {
        if (!controller.signal.aborted) {
          setLoadingField((curr) => (curr === 'from' ? null : curr));
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fromQuery, activeField, fromAirport]);

  // Debounced Travelpayouts autocomplete for active TO field
  useEffect(() => {
    if (activeField !== 'to') return;

    const cleanQuery =
      toAirport && toQuery === formatAirportDisplay(toAirport) ? '' : toQuery;

    setToResults(filterFallbackAirports(cleanQuery));

    if (cleanQuery.trim().length < 2) {
      setLoadingField(null);
      return;
    }

    const controller = new AbortController();
    setLoadingField('to');

    const timer = window.setTimeout(async () => {
      try {
        const results = await searchAirports(cleanQuery, controller.signal);
        setToResults(results);
      } catch {
        // aborted or failed; keep local fallback matches
      } finally {
        if (!controller.signal.aborted) {
          setLoadingField((curr) => (curr === 'to' ? null : curr));
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [toQuery, activeField, toAirport]);

  function handleSelectFrom(option: AirportOption) {
    onFromChange(option);
    setFromQuery(formatAirportDisplay(option));
    setActiveField(null);
    setValidationError(null);
  }

  function handleSelectTo(option: AirportOption) {
    onToChange(option);
    setToQuery(formatAirportDisplay(option));
    setActiveField(null);
    setValidationError(null);
  }

  function handleSwap() {
    setSwapping(true);
    const prevFromObj = fromAirport;
    const prevToObj = toAirport;
    const prevFromText = fromQuery;
    const prevToText = toQuery;

    onFromChange(prevToObj);
    onToChange(prevFromObj);
    setFromQuery(prevToObj ? formatAirportDisplay(prevToObj) : prevToText);
    setToQuery(prevFromObj ? formatAirportDisplay(prevFromObj) : prevFromText);
    setValidationError(null);

    window.setTimeout(() => setSwapping(false), 220);
  }

  function resolveAirportForSubmit(
    selected: AirportOption | null,
    rawText: string
  ): AirportOption | null {
    if (selected) return selected;
    const upper = rawText.trim().toUpperCase();
    if (/^[A-Z]{3}$/.test(upper)) {
      const fb = FALLBACK_AIRPORTS.find((a) => a.code === upper);
      return (
        fb ?? {
          code: upper,
          city: upper,
          country: '',
          airport: `Airport ${upper}`,
          type: 'airport',
        }
      );
    }
    return null;
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setValidationError(null);

    const resolvedFrom = resolveAirportForSubmit(fromAirport, fromQuery);
    const resolvedTo = resolveAirportForSubmit(toAirport, toQuery);

    if (!resolvedFrom || !resolvedTo) {
      setValidationError(t.errorSelectCities);
      return;
    }

    if (resolvedFrom.code === resolvedTo.code) {
      setValidationError(t.errorSameCity);
      return;
    }

    const effectiveReturn =
      tripType === 'ROUND TRIP'
        ? returnDate && returnDate >= departureDate
          ? returnDate
          : departureDate
        : '';

    const url = buildTravelpayoutsUrl({
      fromCode: resolvedFrom.code,
      toCode: resolvedTo.code,
      departureDate,
      returnDate: effectiveReturn,
      tripType,
      cabinClass,
      adults,
      children,
      infants,
      currency,
    });

    // Full navigation to /results guarantees #tpwl-tickets is in the DOM before
    // the Travelpayouts White Label script initializes with the exact query params.
    saveLastFlightSearch({
      fromAirport: resolvedFrom,
      toAirport: resolvedTo,
      tripType,
      departureDate,
      returnDate: returnDate >= departureDate ? returnDate : departureDate,
      adults,
      children,
      infants,
      cabinClass,
    });
    persistActiveCurrency(currency);
    window.location.assign(url);
  }

  const travellerSheetBody = (
    <>
      <div className="space-y-3.5">
        <CounterRow
          label={t.adults}
          sub={t.adultsSub}
          value={adults}
          min={1}
          max={9}
          onChange={setAdults}
        />
        <CounterRow
          label={t.children}
          sub={t.childrenSub}
          value={children}
          min={0}
          max={8}
          onChange={setChildren}
        />
        <CounterRow
          label={t.infants}
          sub={t.infantsSub}
          value={infants}
          min={0}
          max={adults}
          onChange={setInfants}
        />
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#E2E8F0]">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
          {t.cabinClass}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {CABIN_CLASSES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCabinClass(c)}
              className={`rounded-full px-3 py-2 text-[12px] font-semibold transition-colors cursor-pointer ${
                cabinClass === c
                  ? 'bg-[#0B5ED7] text-white shadow-[0_2px_8px_rgba(11,94,215,0.22)]'
                  : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
              }`}
            >
              {cabinLabelMap[c]}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setTravellerOpen(false)}
        className="mt-5 w-full h-11 rounded-xl bg-[#0B5ED7] text-[14px] font-bold text-white hover:bg-[#084298] transition-colors cursor-pointer"
      >
        {t.done}
      </button>
    </>
  );

  return (
    <div
      ref={cardRef}
      id="flight-search"
      className="relative z-20 mx-4 -mt-12 mb-6 md:mx-auto md:max-w-[960px] scroll-mt-[72px]"
    >
      <div className="rounded-[20px] bg-white p-[18px] sm:p-6 shadow-[0_12px_35px_rgba(11,94,215,0.12)]">
        {/* Top Tabs */}
        <div
          role="tablist"
          aria-label="Travel services"
          className="flex items-center gap-5 sm:gap-7 border-b border-[#E2E8F0] pb-0 mb-4 overflow-x-auto no-scrollbar"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'flights'}
            onClick={() => setActiveTab('flights')}
            className={`relative flex items-center gap-1.5 pb-3 text-[14px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'flights'
                ? 'text-[#0B5ED7]'
                : 'text-[#64748B] hover:text-[#334155]'
            }`}
          >
            <Plane className="h-4 w-4 shrink-0" />
            <span>{t.tabFlights}</span>
            {activeTab === 'flights' && (
              <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0B5ED7]" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hotels'}
            onClick={() => setActiveTab('hotels')}
            className={`relative flex items-center gap-1.5 pb-3 text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'hotels'
                ? 'text-[#0B5ED7]'
                : 'text-[#64748B] hover:text-[#334155]'
            }`}
          >
            <BedDouble className="h-4 w-4 shrink-0" />
            <span>{t.tabHotels}</span>
            <span className="ml-0.5 rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#0B5ED7] leading-none">
              {t.soon}
            </span>
            {activeTab === 'hotels' && (
              <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0B5ED7]" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'activities'}
            onClick={() => setActiveTab('activities')}
            className={`relative flex items-center gap-1.5 pb-3 text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'activities'
                ? 'text-[#0B5ED7]'
                : 'text-[#64748B] hover:text-[#334155]'
            }`}
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span>{t.tabActivities}</span>
            {activeTab === 'activities' && (
              <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0B5ED7]" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bus'}
            onClick={() => setActiveTab('bus')}
            className={`relative flex items-center gap-1.5 pb-3 text-[14px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeTab === 'bus' ? 'text-[#0B5ED7]' : 'text-[#64748B] hover:text-[#334155]'
            }`}
          >
            <Bus className="h-4 w-4 shrink-0" />
            <span>{t.tabBus}</span>
            <span className="ml-0.5 rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#0B5ED7] leading-none">
              {t.soon}
            </span>
            {activeTab === 'bus' && (
              <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0B5ED7]" />
            )}
          </button>
        </div>

        {activeTab === 'activities' ? (
          <div>
            {/* Category Filter Chips */}
            <div
              role="group"
              aria-label="Filter activities by category"
              className="flex flex-wrap items-center gap-2 mb-4"
            >
              {ACTIVITY_CATEGORIES.map((category) => {
                const isActive = activityCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActivityCategory(category)}
                    className={`h-8 rounded-full px-3 text-[11px] font-bold tracking-[0.02em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#0B5ED7] text-white shadow-[0_2px_8px_rgba(11,94,215,0.22)]'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Native 4-Card Experience Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {EXPERIENCE_CARDS.filter(
                (item) => activityCategory === 'All' || item.category === activityCategory
              ).map(({ id, category, title, description, ctaLabel, url, icon: Icon }) => (
                <div
                  key={id}
                  className="flex flex-col justify-between rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition-colors hover:border-[#BFDBFE] hover:bg-white"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0B5ED7]">
                        <Icon className="h-4 w-4" strokeWidth={2.1} />
                      </span>
                      <span className="text-[11px] font-semibold text-[#64748B]">
                        {category}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-[14px] font-bold text-[#0F172A] leading-snug">
                      {title}
                    </h3>
                    <p className="mt-1 text-[12.5px] text-[#64748B] leading-[1.45]">
                      {description}
                    </p>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-[#E2E8F0]/80 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#94A3B8]">
                      Fulfilled via partner
                    </span>
                    <a
                      href={buildCurrencySafeOutboundUrl(url, currency)}
                      {...AFFILIATE_LINK_PROPS}
                      className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#0B5ED7] hover:text-[#084298] hover:underline underline-offset-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded"
                    >
                      <span>{ctaLabel}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab !== 'flights' ? (
          <div className="rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-8 text-center">
            <p className="text-[15px] font-bold text-[#0F172A]">
              {activeTab === 'hotels' ? t.hotelsSoonTitle : t.busSoonTitle}
            </p>
            <p className="mt-1.5 text-[13px] text-[#64748B] max-w-sm mx-auto">
              We are starting with flights first. Switch back to Flights to compare routes in {currency}.
            </p>
            {activeTab === 'hotels' && (
              <p className="mt-2 text-[12px] font-medium text-[#475569]">
                Upcoming partners: {UPCOMING_HOTEL_PARTNERS.join(', ')}
              </p>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('flights')}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-[#0B5ED7] px-5 text-[13px] font-bold text-white hover:bg-[#084298] transition-colors cursor-pointer"
            >
              {t.backToFlights}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSearch} noValidate>
            {/* Trip Type Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {(['ONE WAY', 'ROUND TRIP', 'MULTI CITY'] as TripType[]).map((type) => {
                const isActive = tripType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setTripType(type);
                      setValidationError(null);
                    }}
                    className={`h-8 rounded-full px-3 sm:px-3.5 text-[11px] font-bold tracking-[0.03em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#0B5ED7] text-white shadow-[0_2px_8px_rgba(11,94,215,0.28)]'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {tripTypeLabelMap[type]}
                  </button>
                );
              })}
            </div>

            {/* Stacked Inputs on Mobile / Responsive Grid on Desktop */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 relative">
              {/* FROM + SWAP + TO wrapper */}
              <div className="relative flex flex-col md:flex-row md:col-span-6 gap-2.5 md:gap-3">
                {/* FROM */}
                <div className="relative flex-1" ref={fromRef}>
                  <label
                    htmlFor="input-from"
                    className="flex h-[56px] w-full flex-col justify-center rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 transition-colors focus-within:border-[#0B5ED7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0B5ED7]/15 cursor-text"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] leading-none">
                      {t.from}
                    </span>
                    <input
                      id="input-from"
                      type="text"
                      value={fromQuery}
                      onFocus={() => setActiveField('from')}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFromQuery(val);
                        if (fromAirport && val !== formatAirportDisplay(fromAirport)) {
                          onFromChange(null);
                        }
                        setActiveField('from');
                        setValidationError(null);
                      }}
                      placeholder={t.cityOrAirport}
                      autoComplete="off"
                      className="mt-1 w-full bg-transparent text-[14px] sm:text-[15px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] placeholder:font-normal focus:outline-none truncate pr-8 md:pr-2"
                    />
                  </label>

                  {activeField === 'from' && (
                    <AirportDropdown
                      results={fromResults}
                      loading={loadingField === 'from'}
                      query={fromQuery}
                      searchingLabel={t.searchingAirports}
                      onSelect={handleSelectFrom}
                    />
                  )}
                </div>

                {/* Floating Circular Swap Button */}
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap departure and destination cities"
                  className="absolute right-3 top-1/2 -translate-y-1/2 md:right-auto md:left-1/2 md:-translate-x-1/2 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E2E8F0] text-[#0B5ED7] shadow-[0_4px_12px_rgba(15,23,42,0.14)] hover:bg-[#EFF6FF] hover:border-[#0B5ED7]/40 active:scale-95 transition-all cursor-pointer"
                >
                  <ArrowUpDown
                    className={`h-4 w-4 transition-transform duration-200 md:rotate-90 ${
                      swapping ? 'rotate-180 md:rotate-[270deg]' : ''
                    }`}
                  />
                </button>

                {/* TO */}
                <div className="relative flex-1" ref={toRef}>
                  <label
                    htmlFor="input-to"
                    className="flex h-[56px] w-full flex-col justify-center rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 transition-colors focus-within:border-[#0B5ED7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0B5ED7]/15 cursor-text"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] leading-none">
                      {t.to}
                    </span>
                    <input
                      id="input-to"
                      type="text"
                      value={toQuery}
                      onFocus={() => setActiveField('to')}
                      onChange={(e) => {
                        const val = e.target.value;
                        setToQuery(val);
                        if (toAirport && val !== formatAirportDisplay(toAirport)) {
                          onToChange(null);
                        }
                        setActiveField('to');
                        setValidationError(null);
                      }}
                      placeholder={t.cityOrAirport}
                      autoComplete="off"
                      className="mt-1 w-full bg-transparent text-[14px] sm:text-[15px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] placeholder:font-normal focus:outline-none truncate pr-8 md:pr-0 md:pl-3"
                    />
                  </label>

                  {activeField === 'to' && (
                    <AirportDropdown
                      results={toResults}
                      loading={loadingField === 'to'}
                      query={toQuery}
                      searchingLabel={t.searchingAirports}
                      onSelect={handleSelectTo}
                    />
                  )}
                </div>
              </div>

              {/* DEPARTURE (+ RETURN ONLY WHEN ROUND TRIP) */}
              <div
                className={`relative grid gap-2.5 md:col-span-3 ${
                  tripType === 'ROUND TRIP' ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                <div className="relative">
                  <button
                    id="input-departure"
                    type="button"
                    onClick={() => {
                      setActiveField(null);
                      setTravellerOpen(false);
                      setOpenCalendar((curr) => (curr === 'departure' ? null : 'departure'));
                    }}
                    aria-expanded={openCalendar === 'departure'}
                    aria-haspopup="dialog"
                    aria-label={`${t.departure} ${formatReadableDate(departureDate, t.selectDate, language)}`}
                    className={`flex h-[56px] w-full items-center justify-between rounded-[12px] border px-3.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/15 ${
                      openCalendar === 'departure'
                        ? 'border-[#0B5ED7] bg-white ring-2 ring-[#0B5ED7]/15'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#94A3B8]'
                    }`}
                  >
                    <div className="flex flex-col justify-center min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] leading-none">
                        {t.departure}
                      </span>
                      <span className="mt-1 text-[13px] sm:text-[14px] font-semibold text-[#0F172A] truncate tabular-nums">
                        {formatReadableDate(departureDate, t.selectDate, language)}
                      </span>
                    </div>
                    <Calendar className="h-4 w-4 text-[#0B5ED7] shrink-0 ml-1 pointer-events-none" />
                  </button>
                </div>

                {tripType === 'ROUND TRIP' && (
                  <div className="relative">
                    <button
                      id="input-return"
                      type="button"
                      onClick={() => {
                        setActiveField(null);
                        setTravellerOpen(false);
                        setOpenCalendar((curr) => (curr === 'return' ? null : 'return'));
                      }}
                      aria-expanded={openCalendar === 'return'}
                      aria-haspopup="dialog"
                      aria-label={`${t.returnDate} ${formatReadableDate(returnDate, t.selectDate, language)}`}
                      className={`flex h-[56px] w-full items-center justify-between rounded-[12px] border px-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/15 ${
                        openCalendar === 'return'
                          ? 'border-[#0B5ED7] bg-white ring-2 ring-[#0B5ED7]/15'
                          : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#94A3B8]'
                      }`}
                    >
                      <div className="flex flex-col justify-center min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] leading-none">
                          {t.returnDate}
                        </span>
                        <span className="mt-1 text-[13px] sm:text-[14px] font-semibold text-[#0F172A] truncate tabular-nums">
                          {formatReadableDate(returnDate, t.selectDate, language)}
                        </span>
                      </div>
                      <Calendar className="h-4 w-4 text-[#0B5ED7] shrink-0 ml-1 pointer-events-none" />
                    </button>
                  </div>
                )}

                <PriceCalendar
                  open={openCalendar !== null}
                  mode={openCalendar ?? 'departure'}
                  selectedDate={openCalendar === 'return' ? returnDate : departureDate}
                  minDate={openCalendar === 'return' ? departureDate || todayIso : todayIso}
                  originCode={resolveCalendarIataCode(fromAirport, fromQuery)}
                  destinationCode={resolveCalendarIataCode(toAirport, toQuery)}
                  currency={currency}
                  onSelect={(nextIso) => {
                    if (openCalendar === 'return') {
                      setReturnDate(nextIso < departureDate ? departureDate : nextIso);
                    } else {
                      setDepartureDate(nextIso);
                      if (returnDate < nextIso) {
                        setReturnDate(nextIso);
                      }
                    }
                  }}
                  onClose={() => setOpenCalendar(null)}
                />
              </div>

              {/* TRAVELLERS & CLASS */}
              <div className="relative md:col-span-3" ref={travellerRef}>
                <button
                  type="button"
                  onClick={() => setTravellerOpen((prev) => !prev)}
                  aria-expanded={travellerOpen}
                  className="flex h-[56px] w-full items-center justify-between rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-left transition-colors hover:border-[#94A3B8] focus-visible:outline-none focus-visible:border-[#0B5ED7] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/15 cursor-pointer"
                >
                  <div className="flex flex-col justify-center min-w-0 pr-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] leading-none">
                      {t.travellersAndClass}
                    </span>
                    <span className="mt-1 text-[14px] font-semibold text-[#0F172A] truncate">
                      {travellerLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-[#0B5ED7]">
                    <Users className="h-4 w-4 hidden sm:block" />
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-150 ${
                        travellerOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {/* Desktop Popover */}
                {travellerOpen && (
                  <div className="hidden sm:block absolute right-0 top-[62px] z-40 w-72 rounded-[16px] bg-white p-4 shadow-[0_14px_35px_rgba(15,23,42,0.16)] border border-[#E2E8F0]">
                    {travellerSheetBody}
                  </div>
                )}
              </div>
            </div>

            {validationError && (
              <p
                className="mt-3 rounded-[10px] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[12px] font-semibold text-[#B91C1C]"
                role="alert"
              >
                {validationError}
              </p>
            )}

            {/* Full-Width Blue Gradient Submit Button */}
            <button
              type="submit"
              className="mt-4 flex h-[54px] w-full items-center justify-center gap-2 rounded-[14px] text-[15px] font-bold tracking-[0.04em] text-white shadow-[0_8px_20px_rgba(11,94,215,0.28)] active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B5ED7]"
              style={{
                background: 'linear-gradient(90deg, #0B5ED7 0%, #0A4AB2 100%)',
              }}
            >
              <Search className="h-[18px] w-[18px]" />
              <span>{t.searchFlights}</span>
            </button>
          </form>
        )}
      </div>

      {/* Mobile Bottom Sheet for Travellers & Class */}
      {travellerOpen && (
        <div
          className="sm:hidden fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={t.travellersAndClass}
        >
          <div
            className="absolute inset-0 bg-[#061E44]/50 backdrop-blur-[2px]"
            onClick={() => setTravellerOpen(false)}
          />
          <div className="relative w-full rounded-t-[24px] bg-white px-5 pt-3 pb-6 shadow-[0_-12px_40px_rgba(15,23,42,0.2)]">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#CBD5E1]" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold text-[#0F172A]">{t.travellersAndClass}</h3>
              <button
                type="button"
                onClick={() => setTravellerOpen(false)}
                aria-label="Close travellers selector"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {travellerSheetBody}
          </div>
        </div>
      )}
    </div>
  );
}

interface AirportDropdownProps {
  results: AirportOption[];
  loading: boolean;
  query: string;
  searchingLabel: string;
  onSelect: (option: AirportOption) => void;
}

function AirportDropdown({
  results,
  loading,
  query,
  searchingLabel,
  onSelect,
}: AirportDropdownProps) {
  return (
    <div
      role="listbox"
      className="absolute left-0 right-0 top-[62px] z-40 max-h-64 overflow-y-auto rounded-[12px] bg-white p-1.5 shadow-[0_12px_30px_rgba(15,23,42,0.16)] border border-[#E2E8F0]"
    >
      {loading && (
        <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-[#64748B]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B5ED7]" />
          <span>{searchingLabel}</span>
        </div>
      )}

      {!loading && results.length === 0 ? (
        <p className="px-3 py-3 text-[12px] text-[#64748B]">
          No airports matched &ldquo;{query}&rdquo;. Try a city or 3-letter IATA code.
        </p>
      ) : (
        results.map((item) => (
          <button
            key={item.code}
            type="button"
            role="option"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelect(item)}
            className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left hover:bg-[#EFF6FF] transition-colors cursor-pointer"
          >
            <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[12px] font-extrabold tracking-wide text-[#0B5ED7] tabular-nums">
              {item.code}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[#0F172A] truncate">
                {item.city}
                {item.country ? `, ${item.country}` : ''}
              </p>
              <p className="text-[11px] text-[#64748B] truncate">{item.airport}</p>
            </div>
          </button>
        ))
      )}
    </div>
  );
}

interface CounterRowProps {
  label: string;
  sub: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}

function CounterRow({ label, sub, value, min, max, onChange }: CounterRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-[14px] font-semibold text-[#0F172A]">{label}</p>
        <p className="text-[12px] text-[#64748B]">{sub}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          aria-label={`Decrease ${label}`}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CBD5E1] text-[#0F172A] hover:border-[#0B5ED7] hover:text-[#0B5ED7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-5 text-center text-[14px] font-bold text-[#0F172A] tabular-nums">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          aria-label={`Increase ${label}`}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CBD5E1] text-[#0F172A] hover:border-[#0B5ED7] hover:text-[#0B5ED7] disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

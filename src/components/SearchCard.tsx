import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  BedDouble,
  Bus,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  Plane,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { CurrencyCode } from '../data/routes';
import {
  AirportOption,
  buildTravelpayoutsUrl,
  CabinClass,
  FALLBACK_AIRPORTS,
  filterFallbackAirports,
  formatAirportDisplay,
  searchAirports,
  TripType,
} from '../utils/flightSearch';

interface SearchCardProps {
  fromAirport: AirportOption | null;
  toAirport: AirportOption | null;
  onFromChange: (airport: AirportOption | null) => void;
  onToChange: (airport: AirportOption | null) => void;
  currency: CurrencyCode;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

function getDateOffsetIso(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toMonthKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function parseIsoToMonthDate(iso: string): Date {
  const [y, m] = iso.split('-').map(Number);
  if (y && m) {
    return new Date(y, m - 1, 1);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function formatReadableDate(iso: string): string {
  if (!iso) return 'Select date';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return 'Select date';
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function formatCompactPrice(amount: number): string {
  if (amount >= 100000) return `${(amount / 1000).toFixed(0)}k`;
  if (amount >= 10000) return `${(amount / 1000).toFixed(1)}k`;
  return String(Math.round(amount));
}

const CABIN_CLASSES: CabinClass[] = ['Economy', 'Premium Economy', 'Business', 'First'];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

type PriceTier = 'cheap' | 'mid' | 'high' | 'none';

export function SearchCard({
  fromAirport,
  toAirport,
  onFromChange,
  onToChange,
  currency,
  cardRef,
}: SearchCardProps) {
  const todayIso = getDateOffsetIso(0);

  const [activeTab, setActiveTab] = useState<'flights' | 'hotels' | 'bus'>('flights');
  const [tripType, setTripType] = useState<TripType>('ONE WAY');

  // Input query text synced with selected airport objects (starts empty)
  const [fromQuery, setFromQuery] = useState(() => formatAirportDisplay(fromAirport));
  const [toQuery, setToQuery] = useState(() => formatAirportDisplay(toAirport));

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

  const [departureDate, setDepartureDate] = useState(() => getDateOffsetIso(1)); // tomorrow
  const [returnDate, setReturnDate] = useState(() => getDateOffsetIso(8));

  // Smart Calendar state
  const [calendarOpen, setCalendarOpen] = useState<'departure' | 'return' | null>(null);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() =>
    parseIsoToMonthDate(getDateOffsetIso(1))
  );
  const [priceMap, setPriceMap] = useState<Record<string, number>>({});
  const [loadingPrices, setLoadingPrices] = useState(false);

  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabinClass, setCabinClass] = useState<CabinClass>('Economy');
  const [travellerOpen, setTravellerOpen] = useState(false);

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
    totalTravellers === 1 ? 'Traveller' : 'Travellers'
  }, ${cabinClass}`;

  useEffect(() => {
    if (infants > adults) {
      setInfants(adults);
    }
  }, [adults, infants]);

  useEffect(() => {
    if (returnDate && departureDate && returnDate < departureDate) {
      setReturnDate(departureDate);
    }
  }, [departureDate, returnDate]);

  // Lock body scroll on mobile when bottom sheet or calendar modal is open
  useEffect(() => {
    if (!travellerOpen && !calendarOpen) return;
    const isMobile = window.matchMedia('(max-width: 639px)').matches;
    if (isMobile || calendarOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [travellerOpen, calendarOpen]);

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

  // Fetch monthly prices from /api/calendar when Smart Calendar is open
  useEffect(() => {
    if (!calendarOpen) return;
    const originCode = fromAirport?.code || (fromQuery.trim().length === 3 ? fromQuery.trim().toUpperCase() : '');
    const destCode = toAirport?.code || (toQuery.trim().length === 3 ? toQuery.trim().toUpperCase() : '');

    if (!/^[A-Z]{3}$/.test(originCode) || !/^[A-Z]{3}$/.test(destCode) || originCode === destCode) {
      setPriceMap({});
      setLoadingPrices(false);
      return;
    }

    const monthKey = toMonthKey(calendarMonth);
    const controller = new AbortController();
    setLoadingPrices(true);

    fetch(
      `/api/calendar?origin=${encodeURIComponent(originCode)}&destination=${encodeURIComponent(
        destCode
      )}&currency=${encodeURIComponent(currency)}&month=${encodeURIComponent(monthKey)}`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (controller.signal.aborted) return;
        if (data && data.prices && typeof data.prices === 'object') {
          setPriceMap(data.prices as Record<string, number>);
        } else {
          setPriceMap({});
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPriceMap({});
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingPrices(false);
        }
      });

    return () => controller.abort();
  }, [calendarOpen, calendarMonth, fromAirport, toAirport, fromQuery, toQuery, currency]);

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

  const { minThreshold, maxThreshold } = useMemo(() => {
    const vals = Object.values(priceMap).filter((v) => Number.isFinite(v) && v > 0);
    if (vals.length === 0) return { minThreshold: 0, maxThreshold: 0 };
    vals.sort((a, b) => a - b);
    const lowIdx = Math.floor(vals.length * 0.33);
    const highIdx = Math.floor(vals.length * 0.67);
    return {
      minThreshold: vals[lowIdx] ?? vals[0],
      maxThreshold: vals[highIdx] ?? vals[vals.length - 1],
    };
  }, [priceMap]);

  function getPriceTier(iso: string): PriceTier {
    const price = priceMap[iso];
    if (!price || minThreshold <= 0) return 'none';
    if (price <= minThreshold) return 'cheap';
    if (price <= maxThreshold) return 'mid';
    return 'high';
  }

  function openCalendar(mode: 'departure' | 'return') {
    const baseIso = mode === 'departure' ? departureDate : returnDate || departureDate;
    setCalendarMonth(parseIsoToMonthDate(baseIso));
    setCalendarOpen(mode);
  }

  function handleCalendarSelect(iso: string) {
    if (calendarOpen === 'departure') {
      setDepartureDate(iso);
      if (returnDate < iso) {
        setReturnDate(iso);
      }
    } else if (calendarOpen === 'return') {
      setReturnDate(iso < departureDate ? departureDate : iso);
    }
    setCalendarOpen(null);
  }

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
      setValidationError('Please select From and To city');
      return;
    }

    if (resolvedFrom.code === resolvedTo.code) {
      setValidationError('From and To city cannot be the same');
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

    try {
      sessionStorage.setItem('bookzora_currency', currency);
    } catch {
      // ignore storage restrictions
    }
    window.location.assign(url);
  }

  const travellerSheetBody = (
    <>
      <div className="space-y-3.5">
        <CounterRow
          label="Adults"
          sub="12+ years"
          value={adults}
          min={1}
          max={9}
          onChange={setAdults}
        />
        <CounterRow
          label="Children"
          sub="2–11 years"
          value={children}
          min={0}
          max={8}
          onChange={setChildren}
        />
        <CounterRow
          label="Infants"
          sub="Under 2 years"
          value={infants}
          min={0}
          max={adults}
          onChange={setInfants}
        />
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#E2E8F0]">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
          Cabin Class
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
              {c}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setTravellerOpen(false)}
        className="mt-5 w-full h-11 rounded-xl bg-[#0B5ED7] text-[14px] font-bold text-white hover:bg-[#084298] transition-colors cursor-pointer"
      >
        Done
      </button>
    </>
  );

  // Build calendar grid cells for current month
  const calYear = calendarMonth.getFullYear();
  const calMonthIdx = calendarMonth.getMonth();
  const firstDayOfMonth = new Date(calYear, calMonthIdx, 1);
  // Convert JS Sun(0)..Sat(6) to Mon(0)..Sun(6)
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(calYear, calMonthIdx + 1, 0).getDate();
  const minSelectableIso = calendarOpen === 'return' ? departureDate || todayIso : todayIso;
  const selectedIso = calendarOpen === 'return' ? returnDate : departureDate;
  const nowMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const canGoPrevMonth = calendarMonth > nowMonthStart;
  const hasRouteSelected = Boolean(fromAirport && toAirport && fromAirport.code !== toAirport.code);

  const calendarCells: Array<{ day: number; iso: string } | null> = [];
  for (let i = 0; i < startOffset; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${calYear}-${String(calMonthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    calendarCells.push({ day: d, iso });
  }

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
            <span>Flights</span>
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
            <span>Hotels</span>
            <span className="ml-0.5 rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#0B5ED7] leading-none">
              Soon
            </span>
            {activeTab === 'hotels' && (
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
            <span>Bus</span>
            <span className="ml-0.5 rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#0B5ED7] leading-none">
              Soon
            </span>
            {activeTab === 'bus' && (
              <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-t-full bg-[#0B5ED7]" />
            )}
          </button>
        </div>

        {activeTab !== 'flights' ? (
          <div className="rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-8 text-center">
            <p className="text-[15px] font-bold text-[#0F172A]">
              {activeTab === 'hotels' ? 'Hotel comparison is coming soon' : 'Bus booking is coming soon'}
            </p>
            <p className="mt-1.5 text-[13px] text-[#64748B] max-w-sm mx-auto">
              We are starting with flights first. Switch back to Flights to compare routes in {currency}.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('flights')}
              className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-[#0B5ED7] px-5 text-[13px] font-bold text-white hover:bg-[#084298] transition-colors cursor-pointer"
            >
              Back to Flights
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
                    {type}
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
                      FROM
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
                      placeholder="City or airport code"
                      autoComplete="off"
                      className="mt-1 w-full bg-transparent text-[14px] sm:text-[15px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] placeholder:font-normal focus:outline-none truncate pr-8 md:pr-2"
                    />
                  </label>

                  {activeField === 'from' && (
                    <AirportDropdown
                      results={fromResults}
                      loading={loadingField === 'from'}
                      query={fromQuery}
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
                      TO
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
                      placeholder="City or airport code"
                      autoComplete="off"
                      className="mt-1 w-full bg-transparent text-[14px] sm:text-[15px] font-semibold text-[#0F172A] placeholder:text-[#94A3B8] placeholder:font-normal focus:outline-none truncate pr-8 md:pr-0 md:pl-3"
                    />
                  </label>

                  {activeField === 'to' && (
                    <AirportDropdown
                      results={toResults}
                      loading={loadingField === 'to'}
                      query={toQuery}
                      onSelect={handleSelectTo}
                    />
                  )}
                </div>
              </div>

              {/* DEPARTURE (+ RETURN ONLY WHEN ROUND TRIP) */}
              <div
                className={`grid gap-2.5 md:col-span-3 ${
                  tripType === 'ROUND TRIP' ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => openCalendar('departure')}
                    className="relative flex h-[56px] w-full items-center justify-between rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-left transition-colors hover:border-[#94A3B8] focus-visible:outline-none focus-visible:border-[#0B5ED7] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/15 cursor-pointer"
                  >
                    <div className="flex flex-col justify-center min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] leading-none">
                        DEPARTURE
                      </span>
                      <span className="mt-1 text-[13px] sm:text-[14px] font-semibold text-[#0F172A] truncate tabular-nums">
                        {formatReadableDate(departureDate)}
                      </span>
                    </div>
                    <Calendar className="h-4 w-4 text-[#0B5ED7] shrink-0 ml-1 pointer-events-none" />
                  </button>
                </div>

                {tripType === 'ROUND TRIP' && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => openCalendar('return')}
                      className="relative flex h-[56px] w-full items-center justify-between rounded-[12px] border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-left transition-colors hover:border-[#94A3B8] focus-visible:outline-none focus-visible:border-[#0B5ED7] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#0B5ED7]/15 cursor-pointer"
                    >
                      <div className="flex flex-col justify-center min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#64748B] leading-none">
                          RETURN
                        </span>
                        <span className="mt-1 text-[13px] sm:text-[14px] font-semibold text-[#0F172A] truncate tabular-nums">
                          {formatReadableDate(returnDate)}
                        </span>
                      </div>
                      <Calendar className="h-4 w-4 text-[#0B5ED7] shrink-0 ml-1 pointer-events-none" />
                    </button>
                  </div>
                )}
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
                      TRAVELLERS & CLASS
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
              <span>SEARCH FLIGHTS</span>
            </button>
          </form>
        )}
      </div>

      {/* Smart Price Calendar Modal (Green / Orange / Red) */}
      {calendarOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Select travel date"
        >
          <div
            className="absolute inset-0 bg-[#061E44]/50 backdrop-blur-[2px]"
            onClick={() => setCalendarOpen(null)}
          />
          <div className="relative w-full sm:max-w-[400px] rounded-t-[24px] sm:rounded-[20px] bg-white px-5 pt-4 pb-6 shadow-[0_20px_50px_rgba(15,23,42,0.28)]">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#CBD5E1] sm:hidden" />

            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-[16px] font-bold text-[#0F172A]">
                  {calendarOpen === 'departure' ? 'Select Departure Date' : 'Select Return Date'}
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  {hasRouteSelected
                    ? `Estimated fares in ${currency} (${fromAirport?.code} → ${toAirport?.code})`
                    : 'Select From & To cities to see cheapest dates'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCalendarOpen(null)}
                aria-label="Close calendar"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-3 px-1">
              <button
                type="button"
                disabled={!canGoPrevMonth}
                onClick={() =>
                  setCalendarMonth(new Date(calYear, calMonthIdx - 1, 1))
                }
                aria-label="Previous month"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-[14px] font-bold text-[#0F172A]">
                {calendarMonth.toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(new Date(calYear, calMonthIdx + 1, 1))
                }
                aria-label="Next month"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAYS.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[11px] font-semibold text-[#64748B] py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Dates Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="h-11" />;
                }
                const isDisabled = cell.iso < minSelectableIso;
                const isSelected = cell.iso === selectedIso;
                const tier = !isDisabled ? getPriceTier(cell.iso) : 'none';
                const price = priceMap[cell.iso];

                let colorClass = 'bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EFF6FF]';
                if (isSelected) {
                  colorClass = 'bg-[#0B5ED7] text-white ring-2 ring-[#0B5ED7]/30';
                } else if (tier === 'cheap') {
                  colorClass = 'bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]';
                } else if (tier === 'mid') {
                  colorClass = 'bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7]';
                } else if (tier === 'high') {
                  colorClass = 'bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]';
                }

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleCalendarSelect(cell.iso)}
                    className={`flex h-11 flex-col items-center justify-center rounded-[10px] transition-colors tabular-nums ${
                      isDisabled
                        ? 'opacity-30 pointer-events-none bg-transparent text-[#94A3B8]'
                        : `cursor-pointer ${colorClass}`
                    }`}
                  >
                    <span className="text-[13px] font-bold leading-none">{cell.day}</span>
                    {!isDisabled && price ? (
                      <span
                        className={`mt-0.5 text-[9px] font-semibold leading-none ${
                          isSelected ? 'text-white/90' : 'opacity-90'
                        }`}
                      >
                        {formatCompactPrice(price)}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Price Legend */}
            <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] font-medium text-[#64748B]">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                  Cheap
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                  Avg
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                  High
                </span>
              </div>
              {loadingPrices && (
                <span className="flex items-center gap-1 text-[#0B5ED7]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Loading...
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet for Travellers & Class */}
      {travellerOpen && (
        <div
          className="sm:hidden fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Select travellers and cabin class"
        >
          <div
            className="absolute inset-0 bg-[#061E44]/50 backdrop-blur-[2px]"
            onClick={() => setTravellerOpen(false)}
          />
          <div className="relative w-full rounded-t-[24px] bg-white px-5 pt-3 pb-6 shadow-[0_-12px_40px_rgba(15,23,42,0.2)]">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#CBD5E1]" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-bold text-[#0F172A]">Travellers & Class</h3>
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
  onSelect: (option: AirportOption) => void;
}

function AirportDropdown({ results, loading, query, onSelect }: AirportDropdownProps) {
  return (
    <div
      role="listbox"
      className="absolute left-0 right-0 top-[62px] z-40 max-h-64 overflow-y-auto rounded-[12px] bg-white p-1.5 shadow-[0_12px_30px_rgba(15,23,42,0.16)] border border-[#E2E8F0]"
    >
      {loading && (
        <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-[#64748B]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B5ED7]" />
          <span>Searching airports...</span>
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

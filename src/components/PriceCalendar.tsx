import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react';
import { CURRENCIES, CurrencyCode } from '../data/routes';

export type CalendarMode = 'departure' | 'return';

type PriceTier = 'low' | 'medium' | 'high';

interface PriceCalendarProps {
  open: boolean;
  mode: CalendarMode;
  selectedDate: string; // YYYY-MM-DD
  minDate: string; // YYYY-MM-DD
  originCode?: string;
  destinationCode?: string;
  currency: CurrencyCode;
  onSelect: (isoDate: string) => void;
  onClose: () => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// In-memory cache: `${origin}-${destination}-${currency}-${month}` -> Record<YYYY-MM-DD, price>
const calendarPriceCache = new Map<string, Record<string, number>>();

function toMonthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseYearMonth(iso: string): { year: number; month: number } {
  const [y, m] = iso.split('-').map(Number);
  if (y && m) {
    return { year: y, month: m - 1 };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

function formatCompactPrice(price: number, currency: CurrencyCode): string {
  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol ?? '';
  const rounded = Math.round(price);
  if (rounded >= 100000) {
    return `${symbol}${(rounded / 1000).toFixed(0)}k`;
  }
  if (rounded >= 10000 || (symbol.length >= 3 && rounded >= 1000)) {
    return `${symbol}${(rounded / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `${symbol}${rounded.toLocaleString('en-US')}`;
}

function normalizePriceMap(raw: unknown): Record<string, number> {
  const clean: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return clean;
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const iso = String(key).slice(0, 10);
    const num = Number(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso) && Number.isFinite(num) && num > 0) {
      clean[iso] = Math.round(num);
    }
  }
  return clean;
}

function computePriceTiers(
  prices: Record<string, number>,
  minDate: string
): { tierMap: Map<string, PriceTier>; hasTiers: boolean; lowestPrice: number | null } {
  const validEntries = Object.entries(prices).filter(
    ([iso, price]) => iso >= minDate && Number.isFinite(price) && price > 0
  );

  const tierMap = new Map<string, PriceTier>();
  if (validEntries.length === 0) {
    return { tierMap, hasTiers: false, lowestPrice: null };
  }

  const values = validEntries.map(([, p]) => p).sort((a, b) => a - b);
  const minVal = values[0];
  const maxVal = values[values.length - 1];

  if (maxVal === minVal) {
    for (const [iso] of validEntries) {
      tierMap.set(iso, 'low');
    }
    return { tierMap, hasTiers: true, lowestPrice: minVal };
  }

  const lowThreshold = values[Math.floor((values.length - 1) * 0.33)];
  const highThreshold = values[Math.floor((values.length - 1) * 0.67)];

  for (const [iso, price] of validEntries) {
    if (price <= lowThreshold) {
      tierMap.set(iso, 'low');
    } else if (price <= highThreshold) {
      tierMap.set(iso, 'medium');
    } else {
      tierMap.set(iso, 'high');
    }
  }

  return { tierMap, hasTiers: true, lowestPrice: minVal };
}

const TIER_CELL_CLASSES: Record<PriceTier, string> = {
  low: 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D] hover:bg-[#BBF7D0]',
  medium: 'bg-[#FEF9C3] border-[#FDE047] text-[#713F12] hover:bg-[#FEF08A]',
  high: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#7F1D1D] hover:bg-[#FECACA]',
};

const TIER_PRICE_CLASSES: Record<PriceTier, string> = {
  low: 'text-[#15803D]',
  medium: 'text-[#A16207]',
  high: 'text-[#B91C1C]',
};

export function PriceCalendar({
  open,
  mode,
  selectedDate,
  minDate,
  originCode,
  destinationCode,
  currency,
  onSelect,
  onClose,
}: PriceCalendarProps) {
  const initialYM = useMemo(() => parseYearMonth(selectedDate || minDate), [selectedDate, minDate]);
  const [viewYear, setViewYear] = useState(initialYM.year);
  const [viewMonth, setViewMonth] = useState(initialYM.month);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [fetchState, setFetchState] = useState<'idle' | 'ok' | 'empty' | 'error'>('idle');

  const popoverRef = useRef<HTMLDivElement>(null);

  // Sync calendar month whenever opened for a date
  useEffect(() => {
    if (!open) return;
    const next = parseYearMonth(selectedDate || minDate);
    setViewYear(next.year);
    setViewMonth(next.month);
  }, [open, selectedDate, minDate]);

  // Lock body scroll on mobile when bottom sheet is open
  useEffect(() => {
    if (!open) return;
    const isMobile = window.matchMedia('(max-width: 639px)').matches;
    if (isMobile) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const monthKey = toMonthKey(viewYear, viewMonth);

  // Fetch live route prices for visible month from /api/calendar (Cloudflare Worker)
  useEffect(() => {
    if (!open) return;

    const legOrigin = mode === 'return' ? destinationCode : originCode;
    const legDest = mode === 'return' ? originCode : destinationCode;

    if (!legOrigin || !legDest || legOrigin === legDest) {
      setPrices({});
      setLoading(false);
      setFetchState('idle');
      return;
    }

    const cacheKey = `${legOrigin}-${legDest}-${currency}-${monthKey}`;
    const cached = calendarPriceCache.get(cacheKey);
    if (cached) {
      setPrices(cached);
      setLoading(false);
      setFetchState(Object.keys(cached).length > 0 ? 'ok' : 'empty');
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setPrices({});
    setFetchState('idle');

    fetch(
      `/api/calendar?origin=${encodeURIComponent(legOrigin)}&destination=${encodeURIComponent(
        legDest
      )}&currency=${encodeURIComponent(currency)}&month=${encodeURIComponent(monthKey)}&one_way=true`,
      { signal: controller.signal }
    )
      .then(async (res) => {
        if (!res.ok) throw new Error(`Calendar API ${res.status}`);
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Non-JSON response');
        }
        return res.json();
      })
      .then((payload) => {
        if (controller.signal.aborted) return;
        const cleanPrices = normalizePriceMap(payload?.prices);
        const count = Object.keys(cleanPrices).length;
        if (count > 0) {
          calendarPriceCache.set(cacheKey, cleanPrices);
          setPrices(cleanPrices);
          setFetchState('ok');
        } else {
          calendarPriceCache.delete(cacheKey);
          setPrices({});
          setFetchState(payload?.error ? 'error' : 'empty');
        }
      })
      .catch((err) => {
        if ((err as Error)?.name === 'AbortError') return;
        setPrices({});
        setFetchState('error');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [open, mode, originCode, destinationCode, currency, monthKey]);

  const { tierMap, hasTiers, lowestPrice } = useMemo(
    () => computePriceTiers(prices, minDate),
    [prices, minDate]
  );

  if (!open) return null;

  const minYM = parseYearMonth(minDate);
  const canGoPrev = viewYear > minYM.year || (viewYear === minYM.year && viewMonth > minYM.month);

  const now = new Date();
  const maxMonthsAhead = (viewYear - now.getFullYear()) * 12 + (viewMonth - now.getMonth());
  const canGoNext = maxMonthsAhead < 11;

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  function handlePrevMonth() {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (!canGoNext) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const legOrigin = mode === 'return' ? destinationCode : originCode;
  const legDest = mode === 'return' ? originCode : destinationCode;
  const hasRoute = Boolean(legOrigin && legDest && legOrigin !== legDest);

  const calendarContent = (
    <div ref={popoverRef}>
      {/* Top Month Navigation */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <button
          type="button"
          onClick={handlePrevMonth}
          disabled={!canGoPrev}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0B5ED7] hover:text-[#0B5ED7] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[15px] font-bold text-[#0F172A] whitespace-nowrap">
            {monthLabel}
          </span>
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0B5ED7] shrink-0" />}
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          disabled={!canGoNext}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0B5ED7] hover:text-[#0B5ED7] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Price Color Legend */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 mb-3 text-[11px] font-medium text-[#475569]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#86EFAC] border border-[#4ADE80]" />
            Low
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#FDE047] border border-[#FACC15]" />
            Medium
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#FCA5A5] border border-[#F87171]" />
            High
          </span>
        </div>
        {hasRoute && (
          <span className="text-[10.5px] font-bold text-[#0B5ED7] tabular-nums whitespace-nowrap">
            {legOrigin} → {legDest}
          </span>
        )}
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-[11px] font-semibold text-[#64748B] py-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
          <div key={`empty-${idx}`} className="h-[50px] sm:h-[52px]" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const dayNum = idx + 1;
          const iso = toIsoDate(viewYear, viewMonth, dayNum);
          const isDisabled = iso < minDate;
          const isSelected = iso === selectedDate;
          const price = prices[iso];
          const hasPrice = !isDisabled && typeof price === 'number' && Number.isFinite(price) && price > 0;
          const tier = hasPrice ? tierMap.get(iso) ?? 'low' : undefined;

          let cellStyle =
            'bg-white border-[#E2E8F0] text-[#0F172A] hover:bg-[#EFF6FF] hover:border-[#93C5FD]';

          if (isDisabled) {
            cellStyle = 'bg-[#F8FAFC] border-transparent text-[#CBD5E1] cursor-not-allowed';
          } else if (tier) {
            cellStyle = TIER_CELL_CLASSES[tier];
          } else if (isSelected) {
            cellStyle = 'bg-[#0B5ED7] border-[#0B5ED7] text-white';
          }

          const selectedRing =
            isSelected && !isDisabled
              ? tier
                ? 'ring-2 ring-[#0B5ED7] ring-offset-1 font-extrabold'
                : 'font-extrabold'
              : '';

          return (
            <button
              key={iso}
              type="button"
              disabled={isDisabled}
              onClick={() => {
                onSelect(iso);
                onClose();
              }}
              aria-label={
                hasPrice
                  ? `${iso}, approx ${price} ${currency}`
                  : iso
              }
              aria-pressed={isSelected}
              className={`flex h-[50px] sm:h-[52px] min-w-0 flex-col items-center justify-center overflow-hidden rounded-[10px] border px-0.5 text-center transition-all cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] ${cellStyle} ${selectedRing}`}
            >
              <span className="text-[12.5px] font-bold leading-none">{dayNum}</span>
              {hasPrice && tier && (
                <span
                  className={`mt-1 max-w-full whitespace-nowrap text-[8.5px] sm:text-[9.5px] font-bold leading-none tracking-tight ${TIER_PRICE_CLASSES[tier]}`}
                >
                  {formatCompactPrice(price, currency)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Honest status message */}
      <div className="mt-3 text-center text-[11.5px] text-[#64748B]">
        {!hasRoute ? (
          <span>Select From and To cities to see prices under each date.</span>
        ) : loading ? (
          <span>Checking live fares in {currency}...</span>
        ) : hasTiers && lowestPrice !== null ? (
          <span>
            Lowest fare:{' '}
            <strong className="font-bold text-[#15803D] tabular-nums">
              {formatCompactPrice(lowestPrice, currency)}
            </strong>{' '}
            · Estimated fares in {currency} update at search.
          </span>
        ) : fetchState === 'empty' ? (
          <span>
            No cached fares for {legOrigin} → {legDest} in {monthLabel} — pick any date to search.
          </span>
        ) : fetchState === 'error' ? (
          <span>Live date prices are unavailable right now — pick any date to search.</span>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      {/* Backdrop: dark modal backdrop on mobile, transparent click-catcher on desktop */}
      <div
        className="fixed inset-0 z-50 bg-[#061E44]/50 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-none"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile Bottom Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'return' ? 'Select return date' : 'Select departure date'}
        className="sm:hidden fixed inset-x-0 bottom-0 z-50 rounded-t-[24px] bg-white px-4 pt-3 pb-6 shadow-[0_-12px_40px_rgba(15,23,42,0.22)] max-h-[90vh] overflow-y-auto"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#CBD5E1]" />
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[16px] font-bold text-[#0F172A]">
            {mode === 'return' ? 'Select Return Date' : 'Select Departure Date'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {calendarContent}
      </div>

      {/* Desktop Floating Popover */}
      <div
        role="dialog"
        aria-modal="false"
        aria-label={mode === 'return' ? 'Select return date' : 'Select departure date'}
        className="hidden sm:block absolute left-1/2 -translate-x-1/2 md:left-auto md:right-0 md:translate-x-0 top-[64px] z-50 w-[360px] rounded-[20px] bg-white p-4 shadow-[0_18px_45px_rgba(15,23,42,0.18)] border border-[#E2E8F0]"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-bold text-[#0F172A]">
            {mode === 'return' ? 'Return Date' : 'Departure Date'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {calendarContent}
      </div>
    </>
  );
}

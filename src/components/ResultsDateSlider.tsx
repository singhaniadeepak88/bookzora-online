import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CURRENCIES, CurrencyCode } from '../data/routes';
import {
  getDateOffsetIso,
  loadLastFlightSearch,
  parseFlightSearchParam,
  replaceFlightSearchDepartureDate,
  saveLastFlightSearch,
} from '../utils/flightSearch';

type PriceTier = 'low' | 'medium' | 'high';

interface ResultsDateSliderProps {
  currency: CurrencyCode;
}

function addDays(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

function formatDateLabel(iso: string): { weekday: string; dayMonth: string } {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  const dayMonth = dt.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return { weekday, dayMonth };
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

function computeTierMap(
  dates: string[],
  prices: Record<string, number>
): { tierMap: Map<string, PriceTier>; hasAnyPrice: boolean } {
  const entries = dates
    .map((iso) => [iso, prices[iso]] as const)
    .filter(([, p]) => typeof p === 'number' && Number.isFinite(p) && p > 0);

  const tierMap = new Map<string, PriceTier>();
  if (entries.length === 0) {
    return { tierMap, hasAnyPrice: false };
  }

  const values = entries.map(([, p]) => p).sort((a, b) => a - b);
  const minVal = values[0];
  const maxVal = values[values.length - 1];

  if (maxVal === minVal) {
    for (const [iso] of entries) {
      tierMap.set(iso, 'low');
    }
    return { tierMap, hasAnyPrice: true };
  }

  const lowThreshold = values[Math.floor((values.length - 1) * 0.33)];
  const highThreshold = values[Math.floor((values.length - 1) * 0.67)];

  for (const [iso, price] of entries) {
    if (price <= lowThreshold) {
      tierMap.set(iso, 'low');
    } else if (price <= highThreshold) {
      tierMap.set(iso, 'medium');
    } else {
      tierMap.set(iso, 'high');
    }
  }

  return { tierMap, hasAnyPrice: true };
}

export function ResultsDateSlider({ currency }: ResultsDateSliderProps) {
  const parsed = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return parseFlightSearchParam(params.get('flightSearch'));
    } catch {
      return null;
    }
  }, []);

  const dates = useMemo(() => {
    if (!parsed) return [] as string[];
    const todayIso = getDateOffsetIso(0);
    const startCandidate = addDays(parsed.departureDate, -5);
    const startIso = startCandidate < todayIso ? todayIso : startCandidate;
    const result: string[] = [];
    for (let i = 0; i < 15; i += 1) {
      result.push(addDays(startIso, i));
    }
    if (!result.includes(parsed.departureDate)) {
      result.unshift(parsed.departureDate);
      result.sort();
    }
    return result;
  }, [parsed]);

  const monthsNeeded = useMemo(() => {
    const set = new Set<string>();
    for (const iso of dates) {
      set.add(iso.slice(0, 7));
    }
    return Array.from(set);
  }, [dates]);

  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!parsed || monthsNeeded.length === 0) return;

    const controller = new AbortController();
    setLoading(true);

    Promise.all(
      monthsNeeded.map((monthKey) =>
        fetch(
          `/api/calendar?origin=${encodeURIComponent(parsed.fromCode)}&destination=${encodeURIComponent(
            parsed.toCode
          )}&currency=${encodeURIComponent(currency)}&month=${encodeURIComponent(monthKey)}&one_way=true`,
          { signal: controller.signal }
        )
          .then(async (res) => {
            if (!res.ok) return {};
            const ct = res.headers.get('content-type') || '';
            if (!ct.includes('application/json')) return {};
            const payload = await res.json();
            return normalizePriceMap(payload?.prices);
          })
          .catch(() => ({}))
      )
    )
      .then((maps) => {
        if (controller.signal.aborted) return;
        const merged: Record<string, number> = {};
        for (const m of maps) {
          Object.assign(merged, m);
        }
        setPrices(merged);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [parsed, monthsNeeded, currency]);

  // Center the active date in the horizontal track on mount
  useEffect(() => {
    const track = trackRef.current;
    const card = activeCardRef.current;
    if (!track || !card) return;
    const targetLeft = card.offsetLeft - track.clientWidth / 2 + card.offsetWidth / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
  }, [dates.length]);

  const { tierMap, hasAnyPrice } = useMemo(
    () => computeTierMap(dates, prices),
    [dates, prices]
  );

  if (!parsed || dates.length === 0) return null;

  function scrollByDirection(dir: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: dir * Math.max(220, Math.round(track.clientWidth * 0.72)),
      behavior: 'smooth',
    });
  }

  function handleDateClick(nextIso: string) {
    if (!parsed || nextIso === parsed.departureDate) return;
    const { url, nextReturnIso } = replaceFlightSearchDepartureDate(parsed, nextIso, currency);

    // Keep saved homepage search form synced with the newly chosen date
    const existing = loadLastFlightSearch();
    if (existing) {
      saveLastFlightSearch({
        ...existing,
        departureDate: nextIso,
        returnDate: nextReturnIso ?? (existing.returnDate < nextIso ? nextIso : existing.returnDate),
      });
    }

    window.location.replace(url);
  }

  return (
    <section
      data-bookzora-date-slider="true"
      aria-label="Flexible travel dates and prices"
    >
      <div data-bookzora-slider-bar="true">
        <div data-bookzora-slider-meta="true">
          <span data-bookzora-slider-route="true">
            {parsed.fromCode} → {parsed.toCode}
          </span>
          {hasAnyPrice && (
            <div data-bookzora-slider-legend="true" aria-hidden="true">
              <span data-legend-item="low">
                <i /> Low
              </span>
              <span data-legend-item="medium">
                <i /> Medium
              </span>
              <span data-legend-item="high">
                <i /> High
              </span>
            </div>
          )}
        </div>

        <div data-bookzora-slider-row="true">
          <button
            type="button"
            data-bookzora-slider-arrow="prev"
            onClick={() => scrollByDirection(-1)}
            aria-label="Show earlier dates"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.25} />
          </button>

          <div
            ref={trackRef}
            data-bookzora-slider-track="true"
            className="no-scrollbar"
            role="list"
          >
            {dates.map((iso) => {
              const { weekday, dayMonth } = formatDateLabel(iso);
              const price = prices[iso];
              const hasPrice = typeof price === 'number' && Number.isFinite(price) && price > 0;
              const tier = hasPrice ? tierMap.get(iso) ?? 'low' : 'none';
              const isSelected = iso === parsed.departureDate;

              return (
                <button
                  key={iso}
                  ref={isSelected ? activeCardRef : undefined}
                  type="button"
                  role="listitem"
                  data-bookzora-date-card="true"
                  data-tier={tier}
                  data-selected={isSelected ? 'true' : 'false'}
                  onClick={() => handleDateClick(iso)}
                  aria-current={isSelected ? 'date' : undefined}
                  aria-label={
                    hasPrice
                      ? `${weekday} ${dayMonth}, approx ${price} ${currency}`
                      : `${weekday} ${dayMonth}`
                  }
                >
                  <span data-date-weekday="true">{weekday}</span>
                  <span data-date-label="true">{dayMonth}</span>
                  <span data-date-price="true">
                    {hasPrice
                      ? formatCompactPrice(price, currency)
                      : loading
                        ? '...'
                        : '—'}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-bookzora-slider-arrow="next"
            onClick={() => scrollByDirection(1)}
            aria-label="Show later dates"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.25} />
          </button>
        </div>
      </div>
    </section>
  );
}

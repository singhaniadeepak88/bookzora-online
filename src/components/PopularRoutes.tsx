import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import {
  getPopularRoutesForCountry,
  RegionKey,
  RouteItem,
  routesByRegion,
} from '../data/routes';
import { DestinationArtwork } from './DestinationArtwork';
import { getTranslations, LanguageCode } from '../utils/i18n';

interface PopularRoutesProps {
  regionKey: RegionKey;
  detectedCountryCode?: string | null;
  language?: LanguageCode;
  onRegionChange: (key: RegionKey) => void;
  onSelectRoute: (route: RouteItem) => void;
}

const REGION_OPTIONS: RegionKey[] = ['QA', 'AE', 'IN', 'UK', 'US', 'EU', 'GLOBAL'];
const PAGE_SIZE = 6;
const CARD_SWAP_INTERVAL_MS = 3500;
const TRANSITION_CLEANUP_MS = 960;
const MANUAL_STAGGER_MS = 140;

interface SlotState {
  current: RouteItem;
  previous: RouteItem | null;
  version: number;
}

function buildInitialSlots(routes: RouteItem[]): SlotState[] {
  return routes.slice(0, PAGE_SIZE).map((route) => ({
    current: route,
    previous: null,
    version: 0,
  }));
}

export function PopularRoutes({
  regionKey,
  detectedCountryCode = null,
  language = 'en',
  onRegionChange,
  onSelectRoute,
}: PopularRoutesProps) {
  const t = getTranslations(language);
  const config = getPopularRoutesForCountry(detectedCountryCode, regionKey);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [slots, setSlots] = useState<SlotState[]>(() =>
    buildInitialSlots(config.routes)
  );
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeoutsRef = useRef<number[]>([]);
  const stepRef = useRef(0);
  const versionsRef = useRef<number[]>(Array.from({ length: PAGE_SIZE }, () => 0));
  const prevConfigKeyRef = useRef<string>(config.configKey);
  const totalPages = Math.max(1, Math.ceil(config.routes.length / PAGE_SIZE));

  const clearScheduledTransitions = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (prevConfigKeyRef.current === config.configKey) return;
    prevConfigKeyRef.current = config.configKey;
    clearScheduledTransitions();
    stepRef.current = 0;
    versionsRef.current = Array.from({ length: PAGE_SIZE }, () => 0);
    setPage(0);
    setSlots(buildInitialSlots(config.routes));
  }, [config.configKey, config.routes, clearScheduledTransitions]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const swapSingleSlot = useCallback(
    (slotIndex: number, nextRoute: RouteItem) => {
      const nextVersion = (versionsRef.current[slotIndex] ?? 0) + 1;
      versionsRef.current[slotIndex] = nextVersion;

      setSlots((prev) => {
        if (!prev[slotIndex] || prev[slotIndex].current.id === nextRoute.id) {
          return prev;
        }
        const copy = [...prev];
        const prevSlot = copy[slotIndex];
        copy[slotIndex] = {
          current: nextRoute,
          previous: prefersReducedMotion ? null : prevSlot.current,
          version: nextVersion,
        };
        return copy;
      });

      if (!prefersReducedMotion) {
        const cleanupId = window.setTimeout(() => {
          setSlots((prev) => {
            const slot = prev[slotIndex];
            if (!slot || slot.version !== nextVersion || !slot.previous) {
              return prev;
            }
            const copy = [...prev];
            copy[slotIndex] = { ...slot, previous: null };
            return copy;
          });
        }, TRANSITION_CLEANUP_MS);
        timeoutsRef.current.push(cleanupId);
      }
    },
    [prefersReducedMotion]
  );

  // Automatic calm rotation: one card at a time in order (1 -> 2 -> 3 -> 4 -> 5 -> 6) every 3.5 seconds
  useEffect(() => {
    if (
      config.routes.length <= PAGE_SIZE ||
      prefersReducedMotion ||
      isPaused ||
      menuOpen
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const currentStep = stepRef.current;
      const slotIndex = currentStep % PAGE_SIZE;
      const nextRouteIndex = (currentStep + PAGE_SIZE) % config.routes.length;
      const nextRoute = config.routes[nextRouteIndex];
      if (nextRoute) {
        swapSingleSlot(slotIndex, nextRoute);
      }
      const nextStep = (currentStep + 1) % config.routes.length;
      stepRef.current = nextStep;

      // Update dot indicator smoothly once a full set of 6 finishes swapping
      if (nextStep % PAGE_SIZE === 0) {
        setPage(Math.floor(nextStep / PAGE_SIZE) % totalPages);
      }
    }, CARD_SWAP_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [
    config.routes,
    isPaused,
    menuOpen,
    prefersReducedMotion,
    swapSingleSlot,
    totalPages,
  ]);

  const goToPage = useCallback(
    (nextPage: number) => {
      const normalized = ((nextPage % totalPages) + totalPages) % totalPages;
      clearScheduledTransitions();
      stepRef.current = normalized * PAGE_SIZE;
      setPage(normalized);

      const nextRoutes = config.routes.slice(
        normalized * PAGE_SIZE,
        normalized * PAGE_SIZE + PAGE_SIZE
      );

      if (prefersReducedMotion) {
        setSlots(buildInitialSlots(nextRoutes));
        return;
      }

      nextRoutes.forEach((route, slotIndex) => {
        const timerId = window.setTimeout(() => {
          swapSingleSlot(slotIndex, route);
        }, slotIndex * MANUAL_STAGGER_MS);
        timeoutsRef.current.push(timerId);
      });
    },
    [
      clearScheduledTransitions,
      config.routes,
      prefersReducedMotion,
      swapSingleSlot,
      totalPages,
    ]
  );

  useEffect(() => {
    return () => clearScheduledTransitions();
  }, [clearScheduledTransitions]);

  const safePage = page < totalPages ? page : 0;

  const heading = config.detectedCity
    ? t.popularFrom.replace('{city}', config.detectedCity)
    : t.popularRoutes;

  const isCustomCountryHub = config.configKey.startsWith('country:');

  return (
    <section
      aria-labelledby="popular-routes-heading"
      className="mx-auto max-w-[960px] px-4 mb-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <h2
            id="popular-routes-heading"
            className="text-[19px] sm:text-[22px] font-bold tracking-[-0.015em] text-[#0F172A] leading-snug"
          >
            {heading}
          </h2>
          <p className="mt-1 text-[12px] sm:text-[13px] text-[#64748B]">
            {t.basedOnLocation}
          </p>
        </div>

        {/* Interactive Location Pin Badge */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-[#CBD5E1] bg-white px-2.5 text-[11px] font-semibold text-[#1E293B] hover:border-[#0B5ED7] hover:text-[#0B5ED7] shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapPin className="h-3.5 w-3.5 text-[#0B5ED7] shrink-0" />
            <span>{config.detectedCity ?? 'Global'}</span>
            <ChevronDown
              className={`h-3 w-3 text-[#64748B] transition-transform duration-150 ${
                menuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="listbox"
              aria-label="Select departure region"
              className="absolute end-0 mt-1.5 w-52 max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-1.5 shadow-[0_12px_30px_rgba(15,23,42,0.14)] border border-[#E2E8F0] z-30"
            >
              {REGION_OPTIONS.map((key) => {
                const option = routesByRegion[key];
                const selected = !isCustomCountryHub && key === regionKey;
                return (
                  <button
                    key={key}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onRegionChange(key);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] whitespace-nowrap transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EFF6FF] font-bold text-[#0B5ED7]'
                        : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#0B5ED7]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Mobile 2-column grid (gap 12px), Desktop 3-column grid — gentle cross-fade slide one card at a time */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {slots.map((slot, slotIndex) => (
          <div
            key={slotIndex}
            className="relative h-[150px] overflow-hidden rounded-[16px] bg-[#0F172A] shadow-[0_6px_18px_rgba(15,23,42,0.08)]"
          >
            {slot.previous && (
              <div
                key={`exit-${slot.version}-${slot.previous.id}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bookzora-route-exit"
              >
                <RouteCard
                  route={slot.previous}
                  ctaLabel={t.searchFlightsLink}
                  onSelect={onSelectRoute}
                />
              </div>
            )}
            <div
              key={`enter-${slot.version}-${slot.current.id}`}
              className={`absolute inset-0 ${
                slot.version > 0 ? 'bookzora-route-enter' : ''
              }`}
            >
              <RouteCard
                route={slot.current}
                ctaLabel={t.searchFlightsLink}
                onSelect={onSelectRoute}
              />
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-3.5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => goToPage(safePage - 1)}
            aria-label="Show previous popular routes"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0B5ED7] hover:text-[#0B5ED7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Popular route sets"
          >
            {Array.from({ length: totalPages }).map((_, idx) => {
              const active = idx === safePage;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show route set ${idx + 1} of ${totalPages}`}
                  onClick={() => goToPage(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] ${
                    active
                      ? 'w-6 bg-[#0B5ED7]'
                      : 'w-1.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => goToPage(safePage + 1)}
            aria-label="Show next popular routes"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0B5ED7] hover:text-[#0B5ED7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}

interface RouteCardProps {
  route: RouteItem;
  ctaLabel: string;
  onSelect: (route: RouteItem) => void;
}

function RouteCard({ route, ctaLabel, onSelect }: RouteCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(route)}
      className="group relative h-[150px] w-full overflow-hidden rounded-[16px] bg-[#0F172A] text-left shadow-[0_6px_18px_rgba(15,23,42,0.08)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] focus-visible:ring-offset-2 transition-transform duration-200 active:scale-[0.98]"
    >
      {route.image && !imgError ? (
        <img
          src={route.image}
          alt={route.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <DestinationArtwork
          variant={route.artwork ?? 'bangkok'}
          alt={route.imageAlt}
        />
      )}

      {/* Dark bottom gradient overlay for guaranteed legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,30,68,0.08) 0%, rgba(6,30,68,0.42) 52%, rgba(6,18,40,0.88) 100%)',
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-end p-3.5">
        <span className="text-[14px] sm:text-[15px] font-bold leading-tight text-white drop-shadow-sm">
          {route.title}
        </span>
        <span className="mt-1 inline-flex items-center gap-1 text-[11px] sm:text-[12px] font-medium text-white/90 group-hover:text-white transition-colors">
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180" />
        </span>
      </div>
    </button>
  );
}

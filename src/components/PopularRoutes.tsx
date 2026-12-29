import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, MapPin } from 'lucide-react';
import { RegionKey, RouteItem, routesByRegion } from '../data/routes';
import { DestinationArtwork } from './DestinationArtwork';

interface PopularRoutesProps {
  regionKey: RegionKey;
  onRegionChange: (key: RegionKey) => void;
  onSelectRoute: (route: RouteItem) => void;
}

const REGION_OPTIONS: RegionKey[] = ['QA', 'AE', 'IN', 'GLOBAL'];

export function PopularRoutes({
  regionKey,
  onRegionChange,
  onSelectRoute,
}: PopularRoutesProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const config = routesByRegion[regionKey];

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

  const heading = config.detectedCity
    ? `Popular routes from ${config.detectedCity}`
    : 'Popular Routes';

  return (
    <section
      aria-labelledby="popular-routes-heading"
      className="mx-auto max-w-[960px] px-4 mb-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div className="min-w-0">
          <h2
            id="popular-routes-heading"
            className="text-[19px] sm:text-[22px] font-bold tracking-[-0.015em] text-[#0F172A] leading-snug"
          >
            {heading}
          </h2>
          <p className="mt-1 text-[12px] sm:text-[13px] text-[#64748B]">
            Based on your location • Tap a route to search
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
              className="absolute right-0 mt-1.5 w-44 rounded-2xl bg-white p-1.5 shadow-[0_12px_30px_rgba(15,23,42,0.14)] border border-[#E2E8F0] z-30"
            >
              {REGION_OPTIONS.map((key) => {
                const option = routesByRegion[key];
                const selected = key === regionKey;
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
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[12px] transition-colors cursor-pointer ${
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

      {/* Mobile 2-column grid (gap 12px), Desktop 3-column grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {config.routes.map((route) => (
          <RouteCard key={route.id} route={route} onSelect={onSelectRoute} />
        ))}
      </div>
    </section>
  );
}

interface RouteCardProps {
  route: RouteItem;
  onSelect: (route: RouteItem) => void;
}

function RouteCard({ route, onSelect }: RouteCardProps) {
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
          <span>Search flights</span>
          <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  );
}

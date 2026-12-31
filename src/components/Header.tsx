import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check, Globe } from 'lucide-react';
import { CURRENCIES, CurrencyCode } from '../data/routes';
import {
  COUNTRIES,
  CountryOption,
  HEADER_LABELS,
  LanguageCode,
  LANGUAGES,
} from '../utils/i18n';

interface HeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onFlightsClick: () => void;
  countryCode?: string;
  language?: LanguageCode;
  onCountryChange?: (country: CountryOption) => void;
  onLanguageChange?: (lang: LanguageCode) => void;
}

export function Header({
  currency,
  onCurrencyChange,
  onFlightsClick,
  countryCode = 'US',
  language = 'en',
  onCountryChange,
  onLanguageChange,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [globeOpen, setGlobeOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const labels = HEADER_LABELS[language] ?? HEADER_LABELS.en;

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setOpen(false);
      }
      if (globeRef.current && !globeRef.current.contains(target)) {
        setGlobeOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        setGlobeOpen(false);
      }
    }
    if (open || globeOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, globeOpen]);

  return (
    <header
      data-bookzora-header="true"
      className="sticky top-0 z-40 h-[64px] sm:h-[70px] w-full bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]"
    >
      <div
        data-bookzora-header-inner="true"
        className="mx-auto flex h-full max-w-[960px] items-center justify-between gap-3 px-4"
      >
        <a
          href="#top"
          data-bookzora-brand="true"
          onClick={(e) => {
            e.preventDefault();
            if (
              window.location.pathname === '/results' ||
              window.location.pathname.startsWith('/results/') ||
              window.location.pathname === '/claims' ||
              window.location.pathname.startsWith('/claims/')
            ) {
              onFlightsClick();
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="inline-flex items-end gap-[2px] sm:gap-[3px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded-md"
          aria-label="bookzora.online home"
        >
          {/* Tightly framed viewport trims only empty transparent margins of the 2400x1341 PNG so the wordmark fills its 48px/54px height */}
          <span
            data-bookzora-logo-frame="true"
            className="relative block h-[48px] w-[134px] sm:h-[54px] sm:w-[151px] overflow-hidden shrink-0"
          >
            <img
              data-bookzora-logo-img="true"
              src="/assets/aistudio/WA_1798465665664_6109a128.png"
              alt="bookzora"
              className="pointer-events-none select-none absolute max-w-none"
            />
          </span>
          <span
            data-bookzora-domain="true"
            className="mb-[2px] sm:mb-[2.5px] text-[9.5px] sm:text-[11px] font-medium leading-none tracking-[0.01em] text-[#5B7290] whitespace-nowrap shrink-0 select-none"
          >
            .online
          </span>
        </a>

        <div
          data-bookzora-header-actions="true"
          className="flex items-center gap-3 sm:gap-5 shrink-0"
        >
          <button
            type="button"
            data-bookzora-flights-link="true"
            onClick={onFlightsClick}
            className="hidden sm:inline-flex text-[14px] font-semibold text-[#0B5ED7] hover:text-[#084298] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded-md"
          >
            {labels.flights}
          </button>

          <div data-bookzora-controls-group="true" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative" ref={globeRef}>
              <button
                type="button"
                data-bookzora-globe-btn="true"
                onClick={() => {
                  setOpen(false);
                  setGlobeOpen((prev) => !prev);
                }}
                aria-haspopup="dialog"
                aria-expanded={globeOpen}
                aria-label={labels.globeAria}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#0B5ED7] hover:text-[#0B5ED7] hover:bg-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
              >
                <Globe className="h-4 w-4" strokeWidth={2} />
              </button>

              {globeOpen && (
                <div
                  role="dialog"
                  aria-label={labels.globeAria}
                  data-bookzora-globe-menu="true"
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-white p-3 shadow-[0_12px_35px_rgba(15,23,42,0.16)] border border-[#E2E8F0] z-50"
                >
                  <div>
                    <p
                      data-bookzora-globe-heading="true"
                      className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
                    >
                      {labels.language}
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {LANGUAGES.map((opt) => {
                        const selected = opt.code === language;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            data-bookzora-lang-option="true"
                            data-selected={selected ? 'true' : 'false'}
                            onClick={() => {
                              onLanguageChange?.(opt.code);
                            }}
                            className={`rounded-xl px-2 py-2 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              selected
                                ? 'bg-[#0B5ED7] text-white shadow-[0_2px_8px_rgba(11,94,215,0.22)]'
                                : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                            }`}
                          >
                            {opt.nativeLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#E2E8F0]">
                    <p
                      data-bookzora-globe-heading="true"
                      className="px-1 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]"
                    >
                      {labels.country}
                    </p>
                    <div className="max-h-52 overflow-y-auto space-y-0.5 pr-0.5">
                      {COUNTRIES.map((country) => {
                        const selected = country.code === countryCode.toUpperCase();
                        return (
                          <button
                            key={country.code}
                            type="button"
                            data-bookzora-country-option="true"
                            data-selected={selected ? 'true' : 'false'}
                            onClick={() => {
                              onCountryChange?.(country);
                              setGlobeOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#EFF6FF] text-[#0B5ED7] font-semibold'
                                : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <span className="truncate pr-2">{country.name}</span>
                            <span className="inline-flex items-center gap-1.5 shrink-0">
                              <span className="text-[11px] font-bold text-[#64748B] tabular-nums">
                                {country.currency}
                              </span>
                              {selected && <Check className="h-3.5 w-3.5 text-[#0B5ED7]" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                data-bookzora-currency-btn="true"
                onClick={() => {
                  setGlobeOpen(false);
                  setOpen((prev) => !prev);
                }}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={`Select currency, current ${currency}`}
                className="flex h-9 items-center gap-1 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-[12px] font-bold text-[#0F172A] hover:border-[#0B5ED7] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
              >
                <span>{currency}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#64748B] transition-transform duration-150 ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {open && (
                <div
                  role="listbox"
                  aria-label="Currency options"
                  className="absolute right-0 mt-2 w-52 max-h-72 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-[0_12px_35px_rgba(15,23,42,0.14)] border border-[#E2E8F0] z-50"
                >
                  {CURRENCIES.map((opt) => {
                    const selected = opt.code === currency;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          onCurrencyChange(opt.code);
                          setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#EFF6FF] text-[#0B5ED7] font-semibold'
                            : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold w-9 shrink-0 tabular-nums">{opt.code}</span>
                          <span className="text-[12px] text-[#64748B] truncate">{opt.name}</span>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0 text-[#0B5ED7]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

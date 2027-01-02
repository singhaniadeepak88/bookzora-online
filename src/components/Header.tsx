import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Globe,
  Languages,
  MapPin,
  Search,
} from 'lucide-react';
import { CURRENCIES, CurrencyCode } from '../data/routes';
import { TelegramIcon } from './TelegramIcon';
import {
  COUNTRIES,
  CountryOption,
  getTranslations,
  LanguageCode,
  LANGUAGES,
} from '../utils/i18n';

interface HeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onFlightsClick: () => void;
  onGuidesClick?: () => void;
  countryCode?: string;
  language?: LanguageCode;
  onCountryChange?: (country: CountryOption) => void;
  onLanguageChange?: (lang: LanguageCode) => void;
}

type GlobeView = 'home' | 'country' | 'language';

export function Header({
  currency,
  onCurrencyChange,
  onFlightsClick,
  onGuidesClick,
  countryCode = 'US',
  language = 'en',
  onCountryChange,
  onLanguageChange,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [globeOpen, setGlobeOpen] = useState(false);
  const [globeView, setGlobeView] = useState<GlobeView>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const t = getTranslations(language);

  const selectedCountry = useMemo(
    () =>
      COUNTRIES.find((c) => c.code === countryCode.toUpperCase()) ??
      COUNTRIES.find((c) => c.code === 'US') ??
      COUNTRIES[0],
    [countryCode]
  );

  const selectedLanguage = useMemo(
    () => LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0],
    [language]
  );

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.currency.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    if (!globeOpen) {
      setGlobeView('home');
      setSearchQuery('');
    }
  }, [globeOpen]);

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
              window.location.pathname.startsWith('/claims/') ||
              window.location.pathname === '/blog' ||
              window.location.pathname.startsWith('/blog/') ||
              window.location.pathname.startsWith('/flights/')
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
            {t.flights}
          </button>

          <a
            href="/blog"
            data-bookzora-guides-link="true"
            onClick={(e) => {
              if (onGuidesClick) {
                e.preventDefault();
                onGuidesClick();
              }
            }}
            className="hidden sm:inline-flex text-[14px] font-semibold text-[#334155] hover:text-[#0B5ED7] transition-colors whitespace-nowrap shrink-0 py-2 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded-md"
          >
            Travel Guides
          </a>

          <div data-bookzora-controls-group="true" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative hidden sm:inline-flex group" data-bookzora-telegram-wrap="true">
              <a
                href="https://t.me/bookzora_online"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join Bookzora on Telegram"
                title="Join our Telegram for fare alerts"
                data-bookzora-telegram-btn="true"
                className="inline-flex h-9 w-9 md:w-auto md:px-2.5 items-center justify-center gap-1.5 rounded-full border border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#229ED9] hover:text-[#229ED9] hover:bg-[#F0F9FF] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#229ED9]"
              >
                <TelegramIcon className="h-4 w-4 shrink-0" />
                <span data-bookzora-telegram-label="true" className="hidden md:inline text-[12px] font-semibold whitespace-nowrap leading-none">
                  Join Deals
                </span>
              </a>
              <span
                role="tooltip"
                data-bookzora-telegram-tooltip="true"
                className="pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute top-full end-0 mt-2 whitespace-nowrap rounded-lg bg-[#0F172A] px-2.5 py-1.5 text-[11px] font-medium text-white shadow-[0_6px_18px_rgba(15,23,42,0.22)] z-50"
              >
                Join our Telegram for fare alerts
              </span>
            </div>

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
                aria-label={t.globeAria}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#0B5ED7] hover:text-[#0B5ED7] hover:bg-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
              >
                <Globe className="h-4 w-4" strokeWidth={2} />
              </button>

              {globeOpen && (
                <div
                  role="dialog"
                  aria-label={t.globeAria}
                  data-bookzora-globe-menu="true"
                  className="absolute end-0 mt-2 w-[272px] rounded-2xl bg-white p-2.5 shadow-[0_12px_35px_rgba(15,23,42,0.16)] border border-[#E2E8F0] z-50"
                >
                  {globeView === 'home' && (
                    <div data-bookzora-globe-home="true" className="space-y-1.5">
                      <button
                        type="button"
                        data-bookzora-globe-row="true"
                        onClick={() => {
                          setSearchQuery('');
                          setGlobeView('country');
                        }}
                        className="flex w-full items-center justify-between gap-2.5 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-left hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E2E8F0] text-[#0B5ED7]">
                            <MapPin className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#64748B] leading-none">
                              {t.country}
                            </span>
                            <span className="mt-1 block text-[13px] font-bold text-[#0F172A] truncate leading-tight">
                              {selectedCountry.name} ({selectedCountry.currency})
                            </span>
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8] rtl:rotate-180" />
                      </button>

                      <button
                        type="button"
                        data-bookzora-globe-row="true"
                        onClick={() => {
                          setSearchQuery('');
                          setGlobeView('language');
                        }}
                        className="flex w-full items-center justify-between gap-2.5 rounded-xl bg-[#F8FAFC] px-3 py-2.5 text-left hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E2E8F0] text-[#0B5ED7]">
                            <Languages className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#64748B] leading-none">
                              {t.language}
                            </span>
                            <span className="mt-1 block text-[13px] font-bold text-[#0F172A] truncate leading-tight">
                              {selectedLanguage.nativeLabel}
                            </span>
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8] rtl:rotate-180" />
                      </button>
                    </div>
                  )}

                  {globeView === 'country' && (
                    <div>
                      <div className="flex items-center gap-2 pb-2 mb-2 border-b border-[#E2E8F0]">
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setGlobeView('home');
                          }}
                          aria-label={t.back}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                        </button>
                        <p
                          data-bookzora-globe-heading="true"
                          className="text-[12px] font-bold text-[#0F172A] truncate"
                        >
                          {t.country}
                        </p>
                      </div>

                      <div className="relative mb-2">
                        <Search className="pointer-events-none h-3.5 w-3.5 text-[#94A3B8] absolute start-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={t.searchCountry}
                          data-bookzora-globe-search="true"
                          className="h-8 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] ps-8 pe-2.5 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0B5ED7] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="max-h-60 overflow-y-auto space-y-0.5 pe-0.5">
                        {filteredCountries.length === 0 ? (
                          <p className="px-2 py-4 text-center text-[12px] text-[#64748B]">
                            {t.noResults}
                          </p>
                        ) : (
                          filteredCountries.map((country) => {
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
                                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-start text-[12.5px] transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#EFF6FF] text-[#0B5ED7] font-semibold'
                                    : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                                }`}
                              >
                                <span className="truncate pe-2">{country.name}</span>
                                <span className="inline-flex items-center gap-1.5 shrink-0">
                                  <span className="text-[10.5px] font-bold text-[#64748B] tabular-nums">
                                    {country.currency}
                                  </span>
                                  {selected && <Check className="h-3.5 w-3.5 text-[#0B5ED7]" />}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {globeView === 'language' && (
                    <div>
                      <div className="flex items-center gap-2 pb-2 mb-2 border-b border-[#E2E8F0]">
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setGlobeView('home');
                          }}
                          aria-label={t.back}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
                        </button>
                        <p
                          data-bookzora-globe-heading="true"
                          className="text-[12px] font-bold text-[#0F172A] truncate"
                        >
                          {t.language}
                        </p>
                      </div>

                      <div className="relative mb-2">
                        <Search className="pointer-events-none h-3.5 w-3.5 text-[#94A3B8] absolute start-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={t.searchLanguage}
                          data-bookzora-globe-search="true"
                          className="h-8 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] ps-8 pe-2.5 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0B5ED7] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="max-h-60 overflow-y-auto space-y-0.5 pe-0.5">
                        {filteredLanguages.length === 0 ? (
                          <p className="px-2 py-4 text-center text-[12px] text-[#64748B]">
                            {t.noResults}
                          </p>
                        ) : (
                          filteredLanguages.map((opt) => {
                            const selected = opt.code === language;
                            return (
                              <button
                                key={opt.code}
                                type="button"
                                data-bookzora-lang-option="true"
                                data-selected={selected ? 'true' : 'false'}
                                onClick={() => {
                                  onLanguageChange?.(opt.code);
                                  setGlobeOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-start text-[12.5px] transition-colors cursor-pointer ${
                                  selected
                                    ? 'bg-[#EFF6FF] text-[#0B5ED7] font-semibold'
                                    : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                                }`}
                              >
                                <span className="truncate pe-2">
                                  <span className="font-semibold">{opt.nativeLabel}</span>
                                  {opt.nativeLabel !== opt.label && (
                                    <span className="ms-1.5 text-[11px] text-[#64748B] font-normal">
                                      {opt.label}
                                    </span>
                                  )}
                                </span>
                                {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[#0B5ED7]" />}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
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
                  className="absolute end-0 mt-2 w-56 max-h-72 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-[0_12px_35px_rgba(15,23,42,0.14)] border border-[#E2E8F0] z-50"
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

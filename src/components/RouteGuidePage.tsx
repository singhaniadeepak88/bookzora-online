import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, Plane } from 'lucide-react';
import { CurrencyCode, RouteItem } from '../data/routes';
import {
  ALL_CORRIDOR_GUIDES,
  CorridorGuide,
  CorridorSlug,
} from '../data/southAsiaRoutes';
import { CountryOption, LanguageCode } from '../utils/i18n';
import { Header } from './Header';
import { Footer } from './Footer';

interface RouteGuidePageProps {
  guide: CorridorGuide;
  currency: CurrencyCode;
  countryCode: string;
  language: LanguageCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onCountryChange: (country: CountryOption) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onBackHome: () => void;
  onSelectRoute: (route: RouteItem) => void;
  onOpenGuide: (slug: CorridorSlug) => void;
  onOpenBlog?: () => void;
}

export function RouteGuidePage({
  guide,
  currency,
  countryCode,
  language,
  onCurrencyChange,
  onCountryChange,
  onLanguageChange,
  onBackHome,
  onSelectRoute,
  onOpenGuide,
  onOpenBlog,
}: RouteGuidePageProps) {
  useEffect(() => {
    const prevTitle = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    const prevDesc = descEl?.getAttribute('content') ?? null;

    document.title = guide.metaTitle;
    if (descEl) {
      descEl.setAttribute('content', guide.metaDescription);
    }

    return () => {
      document.title = prevTitle;
      if (descEl && prevDesc !== null) {
        descEl.setAttribute('content', prevDesc);
      }
    };
  }, [guide]);

  // Dynamically group routes in declaration order so Western, Gulf, and India corridors all render cleanly.
  const regionGroups: Array<{ region: string; items: CorridorGuide['routes'] }> = [];
  for (const item of guide.routes) {
    let group = regionGroups.find((g) => g.region === item.originRegion);
    if (!group) {
      group = { region: item.originRegion, items: [] };
      regionGroups.push(group);
    }
    group.items.push(item);
  }

  const otherGuides = ALL_CORRIDOR_GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0F172A] overflow-x-hidden">
      <Header
        currency={currency}
        countryCode={countryCode}
        language={language}
        onCurrencyChange={onCurrencyChange}
        onCountryChange={onCountryChange}
        onLanguageChange={onLanguageChange}
        onFlightsClick={onBackHome}
        onGuidesClick={onOpenBlog}
      />

      <main className="flex-1 w-full">
        <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-8">
          <button
            type="button"
            onClick={onBackHome}
            aria-label="Back to flight search"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-semibold text-[#0F172A] border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:bg-[#F8FAFC] hover:text-[#0B5ED7] hover:border-[#CBD5E1] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.25} />
            <span>Back to search</span>
          </button>

          <section className="mt-5 rounded-[20px] bg-white p-5 sm:p-7 shadow-[0_12px_35px_rgba(11,94,215,0.08)]">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0B5ED7]">
                <Plane className="h-5 w-5" strokeWidth={2.1} />
              </div>
              <div className="min-w-0">
                <h1 className="text-[22px] sm:text-[28px] font-extrabold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  {guide.headline}
                </h1>
                <p className="mt-2 text-[14.5px] text-[#475569] leading-[1.6]">
                  {guide.intro}
                </p>
                <p className="mt-3 text-[12.5px] font-medium text-[#64748B]">
                  Key airports: {guide.hubs.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {regionGroups.map(({ region, items }) => (
                <div
                  key={region}
                  className="rounded-[16px] border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                >
                  <h2 className="text-[14px] font-bold text-[#0F172A] pb-2 border-b border-[#E2E8F0]">
                    {region}
                  </h2>
                  <ul className="mt-2.5 space-y-1.5">
                    {items.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onSelectRoute(item.route)}
                          className="group flex w-full items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-left text-[13.5px] font-medium text-[#1E293B] border border-[#E2E8F0]/70 hover:border-[#BFDBFE] hover:text-[#0B5ED7] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
                        >
                          <span className="truncate">{item.label}</span>
                          <ArrowRight
                            className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] group-hover:text-[#0B5ED7] group-hover:translate-x-0.5 transition-all"
                            strokeWidth={2.2}
                          />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-6 rounded-[20px] bg-white p-5 sm:p-7 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
            <h2 className="text-[18px] sm:text-[20px] font-bold tracking-[-0.015em] text-[#0F172A]">
              Smart booking tips for {guide.country}
            </h2>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {guide.tips.map((tip) => (
                <li
                  key={tip.title}
                  className="rounded-[14px] bg-[#F8FAFC] border border-[#E2E8F0]/80 p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0B5ED7]">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                    </span>
                    <h3 className="text-[13.5px] font-bold text-[#0F172A] leading-snug">
                      {tip.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-[13px] text-[#475569] leading-[1.55]">
                    {tip.body}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 rounded-[20px] bg-white p-5 sm:p-6 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
            <h2 className="text-[15px] font-bold text-[#0F172A]">
              Explore more flight guides
            </h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {otherGuides.map((g) => (
                <a
                  key={g.slug}
                  href={g.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenGuide(g.slug);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2 text-[13px] font-semibold text-[#0F172A] hover:border-[#BFDBFE] hover:text-[#0B5ED7] transition-colors"
                >
                  <span>{g.cardTitle}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                </a>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer language={language} currency={currency} onOpenBlog={onOpenBlog} />
    </div>
  );
}

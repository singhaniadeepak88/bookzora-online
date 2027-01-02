import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Plane,
  Send,
} from 'lucide-react';
import { CurrencyCode } from '../data/routes';
import {
  getTravelGuideBySlug,
  TRAVEL_GUIDES,
} from '../data/travelGuides';
import { CountryOption, LanguageCode } from '../utils/i18n';
import { Header } from './Header';
import { Footer } from './Footer';

interface BlogPageProps {
  articleSlug: string | null;
  currency: CurrencyCode;
  countryCode: string;
  language: LanguageCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onCountryChange: (country: CountryOption) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onBackHome: () => void;
  onOpenBlog: () => void;
  onOpenArticle: (slug: string) => void;
}

const TELEGRAM_URL = 'https://t.me/bookzora_online';

export function BlogPage({
  articleSlug,
  currency,
  countryCode,
  language,
  onCurrencyChange,
  onCountryChange,
  onLanguageChange,
  onBackHome,
  onOpenBlog,
  onOpenArticle,
}: BlogPageProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const activeArticle = getTravelGuideBySlug(articleSlug);

  const categories = [
    'All',
    ...Array.from(new Set(TRAVEL_GUIDES.map((g) => g.category))),
  ];

  const filteredGuides =
    activeCategory === 'All'
      ? TRAVEL_GUIDES
      : TRAVEL_GUIDES.filter((g) => g.category === activeCategory);

  useEffect(() => {
    const prevTitle = document.title;
    const descEl = document.querySelector('meta[name="description"]');
    const prevDesc = descEl?.getAttribute('content') ?? null;

    if (activeArticle) {
      document.title = `${activeArticle.title} | bookzora.online`;
      descEl?.setAttribute('content', activeArticle.excerpt);
    } else {
      document.title = 'Travel Guides & Tips | bookzora.online';
      descEl?.setAttribute(
        'content',
        'Practical flight comparison tips, baggage guides, and layover checklists from bookzora.online to help you travel smarter.'
      );
    }

    return () => {
      document.title = prevTitle;
      if (descEl && prevDesc !== null) {
        descEl.setAttribute('content', prevDesc);
      }
    };
  }, [activeArticle]);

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
        {activeArticle ? (
          /* ================= ARTICLE READER VIEW (~720px max width) ================= */
          <div className="mx-auto max-w-[752px] px-4 py-6 sm:py-10">
            <button
              type="button"
              onClick={onOpenBlog}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-semibold text-[#0F172A] border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:bg-[#F8FAFC] hover:text-[#0B5ED7] hover:border-[#CBD5E1] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.25} />
              <span>Back to Travel Guides</span>
            </button>

            <article className="mt-5 rounded-[22px] bg-white p-6 sm:p-9 shadow-[0_12px_35px_rgba(11,94,215,0.07)] border border-[#E2E8F0]/80">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE]/80 px-2.5 py-0.5 text-[11.5px] font-bold text-[#0B5ED7]">
                  <BookOpen className="h-3 w-3 shrink-0" strokeWidth={2.2} />
                  <span>{activeArticle.category}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#64748B]">
                  <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  <span>{activeArticle.readTime}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  <span>Updated {activeArticle.updatedDate}</span>
                </span>
              </div>

              <h1 className="mt-4 text-[24px] sm:text-[32px] font-extrabold tracking-[-0.025em] leading-[1.2] text-[#0F172A]">
                {activeArticle.title}
              </h1>

              <p className="mt-4 text-[16px] leading-[1.75] text-[#334155]">
                {activeArticle.intro}
              </p>

              <div className="mt-7 space-y-7 border-t border-[#F1F5F9] pt-7">
                {activeArticle.sections.map((section) => (
                  <section key={section.heading}>
                    <h2 className="text-[19px] sm:text-[21px] font-bold tracking-[-0.015em] leading-[1.3] text-[#0F172A]">
                      {section.heading}
                    </h2>

                    {section.paragraphs?.map((para, idx) => (
                      <p
                        key={idx}
                        className="mt-3 text-[15.5px] leading-[1.75] text-[#334155]"
                      >
                        {para}
                      </p>
                    ))}

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-3.5 space-y-2.5">
                        {section.bullets.map((bullet, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="mt-1.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0B5ED7]">
                              <Check className="h-3 w-3" strokeWidth={2.75} />
                            </span>
                            <span className="text-[15px] leading-[1.68] text-[#334155]">
                              {bullet}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              {/* Subtle Reader CTA Box */}
              <div className="mt-9 rounded-[18px] bg-gradient-to-br from-[#F8FAFC] to-[#EFF6FF] border border-[#BFDBFE]/80 p-5 sm:p-6">
                <h2 className="text-[17px] sm:text-[18px] font-bold text-[#0F172A]">
                  Ready to put these tips to work?
                </h2>
                <p className="mt-1.5 text-[14px] leading-[1.6] text-[#475569]">
                  Compare live airline fares with zero hidden search fees on{' '}
                  <strong className="font-semibold text-[#0F172A]">bookzora.online</strong>,
                  or join our Telegram channel for fresh fare updates and travel guides.
                </p>

                <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0B5ED7] px-5 text-[13.5px] font-bold text-white hover:bg-[#084298] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
                  >
                    <Plane className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                    <span>Compare Live Fares</span>
                  </button>
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white border border-[#CBD5E1] px-5 text-[13.5px] font-bold text-[#0F172A] hover:border-[#0B5ED7] hover:text-[#0B5ED7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
                  >
                    <Send className="h-4 w-4 shrink-0 text-[#0B5ED7]" strokeWidth={2.1} />
                    <span>Join Telegram Channel</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-65" />
                  </a>
                </div>
              </div>
            </article>
          </div>
        ) : (
          /* ================= BLOG LISTING VIEW ================= */
          <div className="mx-auto max-w-[960px] px-4 py-6 sm:py-10">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-semibold text-[#0F172A] border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:bg-[#F8FAFC] hover:text-[#0B5ED7] hover:border-[#CBD5E1] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.25} />
              <span>Back to flight search</span>
            </button>

            <section className="mt-5 rounded-[22px] bg-white p-5 sm:p-8 shadow-[0_10px_30px_rgba(11,94,215,0.07)] border border-[#E2E8F0]/80">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE]/80 px-3 py-1 text-[11.5px] font-bold text-[#0B5ED7]">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                    <span>bookzora.online Blog</span>
                  </span>
                  <h1 className="mt-3 text-[24px] sm:text-[32px] font-extrabold tracking-[-0.025em] leading-[1.18] text-[#0F172A]">
                    Travel Guides &amp; Tips
                  </h1>
                  <p className="mt-2 max-w-[580px] text-[14.5px] leading-[1.6] text-[#475569]">
                    Honest, practical guides on comparing flight prices, avoiding baggage fees,
                    and planning smoother international layovers.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter travel guides by category"
                  className="inline-flex w-fit max-w-full overflow-x-auto rounded-xl bg-[#F1F5F9] p-1 gap-0.5 shrink-0"
                >
                  {categories.map((cat) => {
                    const selected = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveCategory(cat)}
                        className={`whitespace-nowrap rounded-[9px] px-3 py-1.5 text-[12px] font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] ${
                          selected
                            ? 'bg-white text-[#0B5ED7] shadow-[0_1px_4px_rgba(15,23,42,0.1)]'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section
              aria-label="Travel guide articles"
              className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
            >
              {filteredGuides.map((guide) => (
                <article
                  key={guide.slug}
                  className="group flex flex-col rounded-[20px] bg-white p-5 sm:p-6 border border-[#E2E8F0]/80 shadow-[0_6px_20px_rgba(15,23,42,0.05)] hover:border-[#BFDBFE] hover:shadow-[0_12px_30px_rgba(11,94,215,0.1)] transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE]/80 px-2.5 py-0.5 text-[11px] font-bold text-[#0B5ED7]">
                      <span>{guide.category}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#64748B] whitespace-nowrap">
                      <Clock className="h-3 w-3 shrink-0" strokeWidth={2} />
                      <span>{guide.readTime}</span>
                    </span>
                  </div>

                  <h2 className="mt-3.5 text-[17px] font-bold leading-[1.35] text-[#0F172A] group-hover:text-[#0B5ED7] transition-colors">
                    <a
                      href={`/blog/${guide.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenArticle(guide.slug);
                      }}
                      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded"
                    >
                      {guide.title}
                    </a>
                  </h2>

                  <p className="mt-2.5 flex-1 text-[13.5px] leading-[1.6] text-[#475569] line-clamp-2">
                    {guide.excerpt}
                  </p>

                  <div className="mt-4 text-[12px] font-medium text-[#64748B]">
                    Updated {guide.updatedDate}
                  </div>

                  <a
                    href={`/blog/${guide.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenArticle(guide.slug);
                    }}
                    className="mt-3.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 text-[13px] font-bold text-[#0B5ED7] hover:bg-[#0B5ED7] hover:text-white hover:border-[#0B5ED7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
                  </a>
                </article>
              ))}
            </section>
          </div>
        )}
      </main>

      <Footer language={language} currency={currency} onOpenBlog={onOpenBlog} />
    </div>
  );
}

import { useState } from 'react';
import { ArrowRight, ChevronDown, Plane } from 'lucide-react';
import { RouteItem } from '../data/routes';
import {
  CORRIDOR_TABS,
  CorridorSlug,
  CorridorTabKey,
  SOUTH_ASIA_FAQS,
} from '../data/southAsiaRoutes';

interface SouthAsiaRoutesProps {
  onSelectRoute: (route: RouteItem) => void;
  onOpenGuide: (slug: CorridorSlug) => void;
}

export function SouthAsiaRoutes({
  onSelectRoute,
  onOpenGuide,
}: SouthAsiaRoutesProps) {
  const [activeTabKey, setActiveTabKey] =
    useState<CorridorTabKey>('west-to-south-asia');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeTab =
    CORRIDOR_TABS.find((tab) => tab.key === activeTabKey) ?? CORRIDOR_TABS[0];

  return (
    <section
      aria-labelledby="flight-corridors-heading"
      className="mx-auto max-w-[960px] px-4 mb-10"
    >
      <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
        <div className="min-w-0">
          <h2
            id="flight-corridors-heading"
            className="text-[20px] sm:text-[22px] font-extrabold tracking-[-0.02em] text-[#0F172A] leading-tight"
          >
            Popular Flight Corridors
          </h2>
          <p className="mt-1.5 text-[14px] text-[#475569] leading-[1.55]">
            {activeTab.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Flight corridor regions"
          className="inline-flex w-fit max-w-full overflow-x-auto rounded-xl bg-[#E9EEF5] p-1 gap-0.5 shrink-0"
        >
          {CORRIDOR_TABS.map((tab) => {
            const isSelected = tab.key === activeTab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTabKey(tab.key)}
                className={`whitespace-nowrap rounded-[9px] px-3 py-1.5 text-[12.5px] font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] ${
                  isSelected
                    ? 'bg-white text-[#0B5ED7] shadow-[0_1px_4px_rgba(15,23,42,0.1)]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        aria-label={activeTab.label}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {activeTab.cards.map((card) => (
          <article
            key={card.id}
            className="flex flex-col rounded-[20px] bg-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(15,23,42,0.05)] border border-[#E2E8F0]/80"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
              <div className="min-w-0">
                <h3 className="text-[15px] font-bold text-[#0F172A] leading-snug">
                  {card.title}
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B] leading-snug">
                  {card.subtitle}
                </p>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0B5ED7]">
                <Plane className="h-4 w-4" strokeWidth={2.1} />
              </span>
            </div>

            <ul className="mt-3 flex-1 space-y-1.5">
              {card.routes.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectRoute(item.route)}
                    className="group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] font-medium text-[#1E293B] hover:bg-[#F8FAFC] hover:text-[#0B5ED7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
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

            <a
              href={`/flights/${card.guideSlug}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenGuide(card.guideSlug);
              }}
              className="mt-3.5 inline-flex items-center gap-1 pt-3 border-t border-[#F1F5F9] text-[12.5px] font-semibold text-[#0B5ED7] hover:text-[#084298] transition-colors w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded"
            >
              <span>View flight guide</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
            </a>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-[20px] bg-white p-5 sm:p-6 shadow-[0_6px_20px_rgba(15,23,42,0.05)] border border-[#E2E8F0]/80">
        <h3 className="text-[16px] sm:text-[18px] font-bold tracking-[-0.015em] text-[#0F172A]">
          Frequently Asked Questions
        </h3>
        <div className="mt-3 divide-y divide-[#F1F5F9]">
          {SOUTH_ASIA_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.question} className="py-2.5 first:pt-1 last:pb-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 py-1 text-left text-[14px] font-semibold text-[#0F172A] hover:text-[#0B5ED7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0B5ED7]' : ''
                    }`}
                    strokeWidth={2.2}
                  />
                </button>
                {isOpen && (
                  <p className="pt-1.5 pb-1 text-[13.5px] leading-[1.6] text-[#475569]">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

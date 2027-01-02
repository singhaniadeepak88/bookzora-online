import { ArrowRight, ExternalLink, Luggage, ShieldAlert } from 'lucide-react';
import { AFFILIATE_LINK_PROPS, PARTNERS } from '../config/partners';
import { CurrencyCode } from '../data/routes';
import { buildCurrencySafeOutboundUrl } from '../utils/outboundCurrency';

interface TravelEssentialsProps {
  onOpenClaims: () => void;
  currency?: CurrencyCode;
}

export function TravelEssentials({ onOpenClaims, currency }: TravelEssentialsProps) {
  const storagePartner = PARTNERS.storage.radical;
  const storageHref = buildCurrencySafeOutboundUrl(storagePartner.url, currency);

  return (
    <section
      aria-labelledby="travel-essentials-heading"
      className="mx-auto max-w-[960px] px-4 mb-6 space-y-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[18px] bg-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0B5ED7]">
            <Luggage className="h-5 w-5" strokeWidth={2.1} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#0B5ED7]">
                Travel Essentials
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <span className="text-[12px] font-semibold text-[#64748B]">
                {storagePartner.name}
              </span>
            </div>
            <h2
              id="travel-essentials-heading"
              className="mt-0.5 text-[15px] sm:text-[16px] font-bold text-[#0F172A] leading-snug"
            >
              Luggage storage when you arrive early
            </h2>
            <p className="mt-0.5 text-[13px] text-[#64748B] leading-[1.45]">
              {storagePartner.tagline}
            </p>
          </div>
        </div>

        <a
          href={storageHref}
          {...AFFILIATE_LINK_PROPS}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#EFF6FF] px-4 text-[13px] font-bold text-[#0B5ED7] border border-[#BFDBFE] hover:bg-[#0B5ED7] hover:text-white hover:border-[#0B5ED7] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
        >
          <span>{storagePartner.ctaLabel}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>

      {/* Compact Flight Delay & Cancellation Claims Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[18px] bg-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0B5ED7]">
            <ShieldAlert className="h-5 w-5" strokeWidth={2.1} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15px] sm:text-[16px] font-bold text-[#0F172A] leading-snug">
              Flight Delay &amp; Cancellation Claims
            </h3>
            <p className="mt-0.5 text-[13px] text-[#64748B] leading-[1.45]">
              Check airline compensation eligibility for delayed, cancelled, or overbooked flights.
            </p>
          </div>
        </div>

        <a
          href="/claims"
          onClick={(e) => {
            e.preventDefault();
            onOpenClaims();
          }}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#EFF6FF] px-5 text-[13px] font-bold text-[#0B5ED7] border border-[#BFDBFE] hover:bg-[#0B5ED7] hover:text-white hover:border-[#0B5ED7] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
        >
          <span>Claim</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>
    </section>
  );
}

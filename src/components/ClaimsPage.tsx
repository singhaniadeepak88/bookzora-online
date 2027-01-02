import { ArrowLeft, ExternalLink, ShieldAlert } from 'lucide-react';
import { CurrencyCode } from '../data/routes';
import { AFFILIATE_LINK_PROPS, PARTNERS } from '../config/partners';
import { Header } from './Header';
import { Footer } from './Footer';
import { CountryOption, LanguageCode } from '../utils/i18n';
import { buildCurrencySafeOutboundUrl } from '../utils/outboundCurrency';

interface ClaimsPageProps {
  currency: CurrencyCode;
  countryCode: string;
  language: LanguageCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onCountryChange: (country: CountryOption) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onBackHome: () => void;
  onOpenBlog?: () => void;
}

export function ClaimsPage({
  currency,
  countryCode,
  language,
  onCurrencyChange,
  onCountryChange,
  onLanguageChange,
  onBackHome,
  onOpenBlog,
}: ClaimsPageProps) {
  const claimPartners = [PARTNERS.claims.airhelp, PARTNERS.claims.compensair];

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
            aria-label="Back to homepage"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-semibold text-[#0F172A] border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:bg-[#F8FAFC] hover:text-[#0B5ED7] hover:border-[#CBD5E1] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={2.25} />
            <span>Back</span>
          </button>

          <div className="mt-5 rounded-[20px] bg-white p-5 sm:p-7 shadow-[0_12px_35px_rgba(11,94,215,0.08)]">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0B5ED7]">
                <ShieldAlert className="h-5 w-5" strokeWidth={2.1} />
              </div>
              <div className="min-w-0">
                <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-[#0F172A] leading-tight">
                  Flight Delay &amp; Cancellation Claims
                </h1>
                <p className="mt-1.5 text-[14px] text-[#64748B] leading-[1.5]">
                  Choose a trusted passenger rights partner below to check if your disrupted flight qualifies for compensation.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {claimPartners.map((partner) => (
                <div
                  key={partner.id}
                  className="flex flex-col justify-between rounded-[16px] border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-colors hover:border-[#BFDBFE] hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 text-[11px] font-bold text-[#0B5ED7]">
                        {partner.name}
                      </span>
                      <span className="text-[11px] font-medium text-[#64748B]">
                        Claims partner
                      </span>
                    </div>

                    <h2 className="mt-3 text-[16px] font-bold text-[#0F172A]">
                      Claim with {partner.name}
                    </h2>
                    <p className="mt-1.5 text-[13px] text-[#64748B] leading-[1.5]">
                      {partner.tagline}
                    </p>
                  </div>

                  <a
                    href={buildCurrencySafeOutboundUrl(partner.url, currency)}
                    {...AFFILIATE_LINK_PROPS}
                    className="mt-5 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0B5ED7] px-4 text-[13px] font-bold text-white hover:bg-[#084298] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
                  >
                    <span>{partner.ctaLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              ))}
            </div>

            <p className="mt-5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-3 text-[12px] text-[#64748B] leading-[1.5]">
              Note: Compensation eligibility depends on the airline, flight route, disruption details, and each partner&apos;s terms and conditions. Bookzora directs you to partner websites to submit and manage any claim.
            </p>
          </div>
        </div>
      </main>

      <Footer language={language} currency={currency} onOpenBlog={onOpenBlog} />
    </div>
  );
}

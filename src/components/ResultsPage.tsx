import { useEffect } from 'react';
import { ArrowLeft, ExternalLink, ShieldAlert } from 'lucide-react';
import { CurrencyCode } from '../data/routes';
import { AFFILIATE_LINK_PROPS, PARTNERS } from '../config/partners';
import { Header } from './Header';
import { Footer } from './Footer';
import { ResultsDateSlider } from './ResultsDateSlider';
import { CountryOption, LanguageCode } from '../utils/i18n';
import {
  buildCurrencySafeOutboundUrl,
  persistActiveCurrency,
} from '../utils/outboundCurrency';

interface ResultsPageProps {
  currency: CurrencyCode;
  countryCode: string;
  language: LanguageCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onCountryChange: (country: CountryOption) => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onBackHome: () => void;
}

const TPWL_SCRIPT_SRC = 'https://tpwidg.com/wl_web/main.js?wl_id=26597';

export function ResultsPage({
  currency,
  countryCode,
  language,
  onCurrencyChange,
  onCountryChange,
  onLanguageChange,
  onBackHome,
}: ResultsPageProps) {
  // 1. स्क्रिप्ट लोड होने से पहले सुनिश्चित करें कि URL में चुनी हुई currency मौजूद है
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const urlCurrency = url.searchParams.get('currency')?.toUpperCase();
      if (!urlCurrency && currency) {
        url.searchParams.set('currency', currency.toUpperCase());
        window.history.replaceState({}, '', url.toString());
        persistActiveCurrency(currency);
      } else if (urlCurrency && urlCurrency !== url.searchParams.get('currency')) {
        url.searchParams.set('currency', urlCurrency);
        window.history.replaceState({}, '', url.toString());
        persistActiveCurrency(urlCurrency);
      } else if (urlCurrency) {
        persistActiveCurrency(urlCurrency);
      }
    } catch {
      // ignore URL errors
    }

    // 2. Travelpayouts White Label स्क्रिप्ट को सिर्फ़ /results पर एक बार इंजेक्ट करें
    const existing = document.querySelector('script[data-tpwl-results="true"]');
    if (existing) {
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.type = 'module';
    script.src = TPWL_SCRIPT_SRC;
    script.setAttribute('nowprocket', '');
    script.setAttribute('data-noptimize', '1');
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('data-wpfc-render', 'false');
    script.setAttribute('seraph-accel-crit', '1');
    script.setAttribute('data-no-defer', '1');
    script.setAttribute('data-tpwl-results', 'true');
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
    // Intentionally run once on mount so currency updates use full reload in handleCurrencySelect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCurrencySelect(next: CurrencyCode) {
    onCurrencyChange(next);
    persistActiveCurrency(next, true);
    const url = new URL(window.location.href);
    url.searchParams.set('currency', next.toUpperCase());
    window.location.replace(url.toString());
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] text-[#0F172A] overflow-x-hidden">
      <style>{`
        #tpwl-tickets {
          margin-top: 0 !important;
          padding-top: 0 !important;
          min-height: 0 !important;
        }
        #tpwl-tickets > *:first-child {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
        #tpwl-tickets .tpwl-search-results,
        #tpwl-tickets [class*="tpwl-tickets"] {
          margin-top: 0 !important;
          padding-top: 0 !important;
        }
      `}</style>

      <Header
        currency={currency}
        countryCode={countryCode}
        language={language}
        onCurrencyChange={handleCurrencySelect}
        onCountryChange={(country) => {
          onCountryChange(country);
          const url = new URL(window.location.href);
          url.searchParams.set('currency', country.currency.toUpperCase());
          window.location.replace(url.toString());
        }}
        onLanguageChange={onLanguageChange}
        onFlightsClick={onBackHome}
      />

      <main className="flex-1 w-full max-w-full overflow-x-hidden m-0 p-0">
        <div className="mx-auto w-full max-w-[1140px] m-0 p-0">
          <div className="flex items-center">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="Back to flight search"
              style={{ margin: '8px 16px 6px' }}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#0F172A] border border-[#E2E8F0] shadow-[0_2px_10px_rgba(15,23,42,0.08)] hover:bg-[#F8FAFC] hover:text-[#0B5ED7] hover:border-[#CBD5E1] active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2.25} />
            </button>
          </div>

          <ResultsDateSlider currency={currency} />

          <div
            id="tpwl-tickets"
            className="w-full max-w-full overflow-x-hidden m-0 pt-0 px-0 sm:px-2"
          />

          <aside
            aria-label="Flight delay and cancellation help"
            data-bookzora-claims-banner="true"
            className="mx-4 my-6 sm:mx-2 rounded-[16px] bg-white border border-[#E2E8F0] p-4 shadow-[0_4px_14px_rgba(15,23,42,0.04)]"
          >
            <div
              data-bookzora-claims-inner="true"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div
                data-bookzora-claims-content="true"
                className="flex items-start gap-3 min-w-0"
              >
                <div
                  data-bookzora-claims-icon="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0B5ED7]"
                >
                  <ShieldAlert className="h-[18px] w-[18px]" strokeWidth={2.1} />
                </div>
                <div data-bookzora-claims-text="true" className="min-w-0">
                  <p
                    data-bookzora-claims-title="true"
                    className="text-[13px] sm:text-[14px] font-bold text-[#0F172A]"
                  >
                    Flight delayed or cancelled?
                  </p>
                  <p
                    data-bookzora-claims-desc="true"
                    className="mt-0.5 text-[12px] text-[#64748B]"
                  >
                    Check passenger rights and potential compensation with our claims partners.
                  </p>
                </div>
              </div>

              <div
                data-bookzora-claims-actions="true"
                className="flex flex-wrap items-center gap-2 shrink-0"
              >
                <a
                  href={buildCurrencySafeOutboundUrl(PARTNERS.claims.airhelp.url, currency)}
                  {...AFFILIATE_LINK_PROPS}
                  data-bookzora-claims-btn="primary"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 text-[12.5px] font-bold text-[#0B5ED7] hover:bg-[#0B5ED7] hover:text-white hover:border-[#0B5ED7] transition-colors whitespace-nowrap"
                >
                  <span>{PARTNERS.claims.airhelp.name}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={buildCurrencySafeOutboundUrl(PARTNERS.claims.compensair.url, currency)}
                  {...AFFILIATE_LINK_PROPS}
                  data-bookzora-claims-btn="secondary"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-[12.5px] font-bold text-[#1E293B] hover:border-[#0B5ED7] hover:text-[#0B5ED7] transition-colors whitespace-nowrap"
                >
                  <span>{PARTNERS.claims.compensair.name}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer language={language} currency={currency} />
    </div>
  );
}

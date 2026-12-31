import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CurrencyCode } from '../data/routes';
import { Header } from './Header';

interface ResultsPageProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onBackHome: () => void;
}

const TPWL_SCRIPT_SRC = 'https://tpwidg.com/wl_web/main.js?wl_id=26597';

export function ResultsPage({
  currency,
  onCurrencyChange,
  onBackHome,
}: ResultsPageProps) {
  // 1. स्क्रिप्ट लोड होने से पहले सुनिश्चित करें कि URL में चुनी हुई currency मौजूद है
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const urlCurrency = url.searchParams.get('currency')?.toUpperCase();
      if (urlCurrency !== currency.toUpperCase()) {
        url.searchParams.set('currency', currency.toUpperCase());
        window.history.replaceState({}, '', url.toString());
      }
    } catch {
      // ignore URL errors
    }

    // 2. Travelpayouts White Label स्क्रिप्ट को सिर्फ़ /results पर इंजेक्ट करें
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
  }, [currency]);

  function handleCurrencySelect(next: CurrencyCode) {
    onCurrencyChange(next);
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
        onCurrencyChange={handleCurrencySelect}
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

          <div
            id="tpwl-tickets"
            className="w-full max-w-full overflow-x-hidden m-0 pt-0 px-0 sm:px-2"
          />
        </div>
      </main>
    </div>
  );
}

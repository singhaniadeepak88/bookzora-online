import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { CURRENCIES, CurrencyCode } from '../data/routes';

interface HeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (code: CurrencyCode) => void;
  onFlightsClick: () => void;
}

export function Header({ currency, onCurrencyChange, onFlightsClick }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 h-[64px] sm:h-[70px] w-full bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="mx-auto flex h-full max-w-[960px] items-center justify-between gap-3 px-4">
        <a
          href="#top"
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
          <span className="relative block h-[48px] w-[134px] sm:h-[54px] sm:w-[151px] overflow-hidden shrink-0">
            <img
              src="/assets/aistudio/WA_1798465665664_6109a128.png"
              alt="bookzora"
              className="pointer-events-none select-none absolute max-w-none"
              style={{
                width: '126.45%',
                height: '197.2%',
                left: '-13.6%',
                top: '-31%',
              }}
            />
          </span>
          <span className="mb-[2px] sm:mb-[2.5px] text-[9.5px] sm:text-[11px] font-medium leading-none tracking-[0.01em] text-[#5B7290] whitespace-nowrap shrink-0 select-none">
            .online
          </span>
        </a>

        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <button
            type="button"
            onClick={onFlightsClick}
            className="hidden sm:inline-flex text-[14px] font-semibold text-[#0B5ED7] hover:text-[#084298] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5ED7] rounded-md"
          >
            Flights
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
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
    </header>
  );
}

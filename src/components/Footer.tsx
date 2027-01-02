import { ExternalLink, Mail } from 'lucide-react';
import { AFFILIATE_LINK_PROPS, PARTNERS } from '../config/partners';
import { CurrencyCode } from '../data/routes';
import { getTranslations, LanguageCode } from '../utils/i18n';
import { buildCurrencySafeOutboundUrl } from '../utils/outboundCurrency';
import { TelegramIcon } from './TelegramIcon';

interface FooterProps {
  language?: LanguageCode;
  currency?: CurrencyCode;
  onOpenBlog?: () => void;
}

export function Footer({ language = 'en', currency, onOpenBlog }: FooterProps) {
  const t = getTranslations(language);

  return (
    <footer
      data-bookzora-footer="true"
      className="w-full bg-[#0A192F] text-white"
    >
      <div
        data-bookzora-footer-inner="true"
        className="mx-auto max-w-[960px] px-4 py-8 sm:py-10"
      >
        <div
          data-bookzora-footer-row="true"
          className="flex flex-col sm:flex-row sm:items-start justify-between gap-6"
        >
          <div>
            <p
              data-bookzora-footer-brand="true"
              className="inline-flex items-baseline gap-[1px] m-0"
            >
              <span
                data-bookzora-footer-name="true"
                className="text-[21px] font-extrabold tracking-[-0.025em] text-white leading-none"
              >
                bookzora
              </span>
              <span
                data-bookzora-footer-domain="true"
                className="text-[12px] font-semibold tracking-[0.01em] text-[#93C5FD] leading-none"
              >
                .online
              </span>
            </p>
            <p
              data-bookzora-footer-tagline="true"
              className="mt-2.5 max-w-[520px] text-[13px] leading-[1.55] text-slate-300"
            >
              {t.footerTagline}
            </p>

            <div
              data-bookzora-footer-community="true"
              className="mt-4 flex flex-wrap items-center gap-3"
            >
              <a
                href="mailto:info@bookzora.online"
                data-bookzora-footer-email="true"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={2} />
                <span>info@bookzora.online</span>
              </a>

              <span
                aria-hidden="true"
                data-bookzora-footer-divider="true"
                className="h-3.5 w-px bg-white/15"
              />

              <a
                href="https://t.me/bookzora_online"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Join Bookzora on Telegram"
                title="Join our Telegram for fare alerts"
                data-bookzora-footer-telegram="true"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[12px] font-medium text-slate-200 hover:border-[#229ED9]/70 hover:bg-[#229ED9]/15 hover:text-[#229ED9] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#229ED9]"
              >
                <TelegramIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Telegram</span>
              </a>
            </div>
          </div>

          <div
            data-bookzora-footer-cols="true"
            className="flex flex-col sm:flex-row gap-6 sm:gap-10 shrink-0"
          >
            <div data-bookzora-footer-links="true" className="shrink-0">
              <h2
                data-bookzora-footer-heading="true"
                className="text-[12px] font-bold uppercase tracking-[0.06em] text-slate-300"
              >
                Explore
              </h2>
              <div data-bookzora-footer-link-list="true" className="mt-2.5 flex flex-col gap-2">
                <a
                  href="/blog"
                  data-bookzora-footer-link="true"
                  onClick={(e) => {
                    if (onOpenBlog) {
                      e.preventDefault();
                      onOpenBlog();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/90 hover:text-[#60A5FA] transition-colors w-fit"
                >
                  <span>Travel Guides</span>
                </a>
              </div>
            </div>

            <div data-bookzora-footer-links="true" className="shrink-0">
              <h2
                data-bookzora-footer-heading="true"
                className="text-[12px] font-bold uppercase tracking-[0.06em] text-slate-300"
              >
                Passenger Rights &amp; Claims
              </h2>
              <div data-bookzora-footer-link-list="true" className="mt-2.5 flex flex-col gap-2">
                <a
                  href={buildCurrencySafeOutboundUrl(PARTNERS.claims.airhelp.url, currency)}
                  {...AFFILIATE_LINK_PROPS}
                  data-bookzora-footer-link="true"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/90 hover:text-[#60A5FA] transition-colors w-fit"
                >
                  <span>{PARTNERS.claims.airhelp.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" />
                </a>
                <a
                  href={buildCurrencySafeOutboundUrl(PARTNERS.claims.compensair.url, currency)}
                  {...AFFILIATE_LINK_PROPS}
                  data-bookzora-footer-link="true"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/90 hover:text-[#60A5FA] transition-colors w-fit"
                >
                  <span>{PARTNERS.claims.compensair.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

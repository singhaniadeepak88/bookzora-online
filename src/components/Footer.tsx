import { ExternalLink } from 'lucide-react';
import { AFFILIATE_LINK_PROPS, PARTNERS } from '../config/partners';
import { getTranslations, LanguageCode } from '../utils/i18n';

interface FooterProps {
  language?: LanguageCode;
}

export function Footer({ language = 'en' }: FooterProps) {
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
                href={PARTNERS.claims.airhelp.url}
                {...AFFILIATE_LINK_PROPS}
                data-bookzora-footer-link="true"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/90 hover:text-[#60A5FA] transition-colors w-fit"
              >
                <span>{PARTNERS.claims.airhelp.name}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" />
              </a>
              <a
                href={PARTNERS.claims.compensair.url}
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
    </footer>
  );
}

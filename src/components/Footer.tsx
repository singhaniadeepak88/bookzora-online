import { ExternalLink } from 'lucide-react';
import { AFFILIATE_LINK_PROPS, PARTNERS } from '../config/partners';

export function Footer() {
  return (
    <footer className="w-full bg-[#0A192F] text-white">
      <div className="mx-auto max-w-[960px] px-4 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div>
            <p className="text-[20px] font-extrabold tracking-[-0.02em] text-white">
              bookzora
            </p>
            <p className="mt-2.5 max-w-[520px] text-[13px] leading-[1.55] text-slate-300">
              Flights are provided by our travel partners. Final booking and payment happen on partner website.
            </p>
          </div>

          <div className="shrink-0">
            <h2 className="text-[12px] font-bold uppercase tracking-[0.06em] text-slate-300">
              Passenger Rights &amp; Claims
            </h2>
            <div className="mt-2.5 flex flex-col gap-2">
              <a
                href={PARTNERS.claims.airhelp.url}
                {...AFFILIATE_LINK_PROPS}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/90 hover:text-[#60A5FA] transition-colors w-fit"
              >
                <span>{PARTNERS.claims.airhelp.name}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" />
              </a>
              <a
                href={PARTNERS.claims.compensair.url}
                {...AFFILIATE_LINK_PROPS}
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

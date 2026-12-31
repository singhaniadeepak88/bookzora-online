import { BadgeCheck, ShieldCheck, Tag } from 'lucide-react';
import { getTranslations, LanguageCode } from '../utils/i18n';

interface TrustBadgesProps {
  language?: LanguageCode;
}

export function TrustBadges({ language = 'en' }: TrustBadgesProps) {
  const t = getTranslations(language);
  const badges = [
    {
      title: t.trustSecure,
      icon: ShieldCheck,
    },
    {
      title: t.trustBestPrices,
      icon: Tag,
    },
    {
      title: t.trustSupport,
      icon: BadgeCheck,
    },
  ];

  return (
    <section
      aria-label="Trust guarantees"
      className="mx-auto max-w-[960px] px-4 mb-7"
    >
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {badges.map(({ title, icon: Icon }) => (
          <div
            key={title}
            className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 rounded-[14px] bg-white px-2 py-3 sm:px-4 sm:py-3.5 text-center sm:text-left shadow-[0_4px_14px_rgba(15,23,42,0.05)]"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0B5ED7]">
              <Icon className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <span className="text-[11px] sm:text-[13px] font-semibold leading-[1.25] text-[#1E293B]">
              {title}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

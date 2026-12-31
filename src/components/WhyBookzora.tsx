import { Check } from 'lucide-react';
import { getTranslations, LanguageCode } from '../utils/i18n';

interface WhyBookzoraProps {
  language?: LanguageCode;
}

export function WhyBookzora({ language = 'en' }: WhyBookzoraProps) {
  const t = getTranslations(language);
  const reasons = [t.why1, t.why2, t.why3];

  return (
    <section
      aria-labelledby="why-bookzora-heading"
      className="mx-auto max-w-[960px] px-4 mb-10"
    >
      <div className="rounded-[20px] bg-white p-5 sm:p-7 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
        <h2
          id="why-bookzora-heading"
          className="text-[18px] sm:text-[20px] font-bold tracking-[-0.015em] text-[#0F172A]"
        >
          {t.whyTitle}
        </h2>

        <ul className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
          {reasons.map((text) => (
            <li key={text} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0B5ED7]">
                <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
              </span>
              <span className="text-[14px] font-medium leading-[1.45] text-[#1E293B]">
                {text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

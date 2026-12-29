import { HERO_IMAGE } from '../data/routes';

export function HeroBanner() {
  return (
    <section
      id="top"
      className="relative w-full h-[240px] sm:h-[300px] overflow-hidden bg-[#061E44]"
    >
      <img
        src={HERO_IMAGE}
        alt="Airplane wing flying above soft clouds at sunset"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-[58%_54%] scale-[1.32] select-none"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,30,68,0.55) 0%, rgba(11,94,215,0.75) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto flex h-full max-w-[960px] flex-col justify-end px-5 pt-7 pb-[70px] sm:px-6 sm:pb-[84px]">
        <h1 className="text-[28px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white [text-wrap:balance]">
          Flights made simple.
        </h1>
        <p className="mt-2 max-w-[460px] text-[14px] sm:text-[16px] font-normal leading-[1.45] text-white/95">
          Search hundreds of airlines and compare prices in seconds.
        </p>
      </div>
    </section>
  );
}

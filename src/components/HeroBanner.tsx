import { useCallback, useEffect, useRef, useState } from 'react';
import { HERO_IMAGE } from '../data/routes';
import { getTranslations, LanguageCode } from '../utils/i18n';

interface HeroSlide {
  headline: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  imageClassName: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    headline: 'Flights made simple.',
    subtitle: 'Search hundreds of airlines and compare real fares in seconds.',
    image: HERO_IMAGE,
    imageAlt: 'Airplane wing flying above soft clouds at sunset',
    imageClassName: 'object-[58%_54%] scale-[1.32]',
  },
  {
    headline: 'Hotels & stays, coming soon.',
    subtitle: 'Trusted stay comparisons are joining Bookzora alongside flights.',
    image: '/src/assets/images/hero_hotels_clean_1798726572324.jpg',
    imageAlt: 'Serene oceanfront infinity pool resort illuminated at blue hour dusk',
    imageClassName: 'object-center',
  },
  {
    headline: 'Experiences in every city.',
    subtitle: 'Skip-the-line attractions, airport transfers, and local-led tours.',
    image: '/src/assets/images/hero_city_experiences_1798726560484.jpg',
    imageAlt: 'Golden-hour aerial view of a historic coastal city harbor and skyline',
    imageClassName: 'object-center',
  },
  {
    headline: 'Your whole trip in one place.',
    subtitle: 'Compare flights today — buses and more travel tools coming next.',
    image: '/src/assets/images/hero_whole_trip_1798726560626.jpg',
    imageAlt: 'Scenic coastal bridge and expressway winding toward distant city lights at dusk',
    imageClassName: 'object-center',
  },
];

const ROTATE_INTERVAL_MS = 6000;
const FADE_DURATION_MS = 320;

interface HeroBannerProps {
  language?: LanguageCode;
}

export function HeroBanner({ language = 'en' }: HeroBannerProps) {
  const t = getTranslations(language);
  const [activeIndex, setActiveIndex] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const fadeTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const clearFadeTimeout = useCallback(() => {
    if (fadeTimeoutRef.current !== null) {
      window.clearTimeout(fadeTimeoutRef.current);
      fadeTimeoutRef.current = null;
    }
  }, []);

  const transitionToSlide = useCallback(
    (nextIndex: number) => {
      if (nextIndex === activeIndex) return;
      clearFadeTimeout();
      if (prefersReducedMotion) {
        setActiveIndex(nextIndex);
        setTextVisible(true);
        return;
      }
      // Crossfade background immediately while gently fading text
      setTextVisible(false);
      fadeTimeoutRef.current = window.setTimeout(() => {
        setActiveIndex(nextIndex);
        setTextVisible(true);
        fadeTimeoutRef.current = null;
      }, FADE_DURATION_MS);
    },
    [activeIndex, clearFadeTimeout, prefersReducedMotion]
  );

  useEffect(() => {
    if (prefersReducedMotion || isPaused) return;
    const timer = window.setInterval(() => {
      transitionToSlide((activeIndex + 1) % HERO_SLIDES.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, prefersReducedMotion, transitionToSlide]);

  useEffect(() => {
    return () => clearFadeTimeout();
  }, [clearFadeTimeout]);

  const currentSlide = HERO_SLIDES[activeIndex];
  const displayHeadline =
    language !== 'en' && activeIndex === 0 ? t.heroHeadline : currentSlide.headline;
  const displaySubtitle =
    language !== 'en' && activeIndex === 0 ? t.heroSubtitle : currentSlide.subtitle;

  return (
    <section
      id="top"
      className="relative w-full h-[240px] sm:h-[300px] overflow-hidden bg-[#061E44]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      {/* Stacked background photos for smooth flicker-free crossfade */}
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === activeIndex;
        return (
          <img
            key={slide.image}
            src={slide.image}
            alt={isActive ? slide.imageAlt : ''}
            aria-hidden={!isActive}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full object-cover select-none transition-opacity duration-[1200ms] ease-in-out ${
              slide.imageClassName
            } ${isActive ? 'opacity-100' : 'opacity-0'}`}
          />
        );
      })}

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,30,68,0.55) 0%, rgba(11,94,215,0.72) 100%)',
        }}
      />

      <div className="relative z-10 mx-auto flex h-full max-w-[960px] flex-col justify-end px-5 pt-7 pb-[64px] sm:px-6 sm:pb-[78px]">
        <div
          aria-live="polite"
          className={`transition-opacity duration-500 ease-out ${
            textVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <h1 className="text-[28px] sm:text-[40px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white [text-wrap:balance]">
            {displayHeadline}
          </h1>
          <p className="mt-2 max-w-[480px] text-[14px] sm:text-[16px] font-normal leading-[1.45] text-white/95">
            {displaySubtitle}
          </p>
        </div>

        <div
          className="mt-3.5 flex items-center gap-1.5"
          role="tablist"
          aria-label="Featured highlights"
        >
          {HERO_SLIDES.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.headline}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show slide ${index + 1}: ${slide.headline}`}
                onClick={() => transitionToSlide(index)}
                className={`h-[3px] rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                  isActive
                    ? 'w-7 bg-white'
                    : 'w-2.5 bg-white/40 hover:bg-white/65'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

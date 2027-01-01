import { useEffect, useMemo, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { FestivalTheme, getActiveFestival } from '../data/festivals';

interface FestivalBannerProps {
  countryCode: string;
}

const DISMISS_STORAGE_PREFIX = 'bookzora_festival_dismissed_';

const THEME_STYLES: Record<
  FestivalTheme,
  {
    bannerBg: string;
    border: string;
    iconBg: string;
    iconColor: string;
    particles: string[];
  }
> = {
  'new-year': {
    bannerBg: 'bg-gradient-to-r from-[#0A192F] via-[#102A54] to-[#0A192F]',
    border: 'border-[#38BDF8]/30',
    iconBg: 'bg-[#FACC15]/15',
    iconColor: 'text-[#FDE047]',
    particles: ['#FDE047', '#38BDF8', '#FFFFFF', '#F59E0B'],
  },
  winter: {
    bannerBg: 'bg-gradient-to-r from-[#0C2540] via-[#134E7A] to-[#0C2540]',
    border: 'border-[#93C5FD]/35',
    iconBg: 'bg-white/15',
    iconColor: 'text-[#E0F2FE]',
    particles: ['#FFFFFF', '#BAE6FD', '#93C5FD', '#E0F2FE'],
  },
  saffron: {
    bannerBg: 'bg-gradient-to-r from-[#1E293B] via-[#312E81] to-[#1E293B]',
    border: 'border-[#FB923C]/40',
    iconBg: 'bg-[#FB923C]/20',
    iconColor: 'text-[#FDBA74]',
    particles: ['#FB923C', '#FFFFFF', '#22C55E', '#FDE047'],
  },
  emerald: {
    bannerBg: 'bg-gradient-to-r from-[#064E3B] via-[#065F46] to-[#064E3B]',
    border: 'border-[#FDE047]/35',
    iconBg: 'bg-[#FDE047]/15',
    iconColor: 'text-[#FDE047]',
    particles: ['#34D399', '#FDE047', '#FFFFFF', '#A7F3D0'],
  },
  crimson: {
    bannerBg: 'bg-gradient-to-r from-[#4C0519] via-[#7F1D1D] to-[#4C0519]',
    border: 'border-[#FDE047]/30',
    iconBg: 'bg-[#FDE047]/15',
    iconColor: 'text-[#FDE047]',
    particles: ['#FDE047', '#FDA4AF', '#FFFFFF', '#F59E0B'],
  },
  royal: {
    bannerBg: 'bg-gradient-to-r from-[#0F2A5C] via-[#1D4ED8] to-[#0F2A5C]',
    border: 'border-[#93C5FD]/35',
    iconBg: 'bg-white/15',
    iconColor: 'text-[#FDE047]',
    particles: ['#60A5FA', '#FFFFFF', '#FDE047', '#F87171'],
  },
};

const PARTICLES = [
  { left: 6, delay: 0.1, duration: 4.8, size: 7, shape: 'dot', drift: 18 },
  { left: 13, delay: 0.6, duration: 5.2, size: 6, shape: 'ribbon', drift: -14 },
  { left: 20, delay: 0.25, duration: 4.6, size: 8, shape: 'diamond', drift: 22 },
  { left: 28, delay: 0.9, duration: 5.0, size: 6, shape: 'dot', drift: -18 },
  { left: 36, delay: 0.4, duration: 4.9, size: 7, shape: 'ribbon', drift: 14 },
  { left: 44, delay: 1.1, duration: 5.3, size: 6, shape: 'dot', drift: -12 },
  { left: 52, delay: 0.15, duration: 4.7, size: 8, shape: 'diamond', drift: 16 },
  { left: 60, delay: 0.75, duration: 5.1, size: 6, shape: 'ribbon', drift: -20 },
  { left: 68, delay: 0.35, duration: 4.8, size: 7, shape: 'dot', drift: 15 },
  { left: 76, delay: 0.95, duration: 5.2, size: 8, shape: 'diamond', drift: -16 },
  { left: 84, delay: 0.2, duration: 4.9, size: 6, shape: 'ribbon', drift: 18 },
  { left: 92, delay: 0.7, duration: 5.0, size: 7, shape: 'dot', drift: -14 },
  { left: 10, delay: 1.4, duration: 4.6, size: 6, shape: 'diamond', drift: 12 },
  { left: 24, delay: 1.6, duration: 4.8, size: 5, shape: 'dot', drift: -14 },
  { left: 40, delay: 1.3, duration: 4.7, size: 6, shape: 'ribbon', drift: 16 },
  { left: 56, delay: 1.5, duration: 4.5, size: 7, shape: 'dot', drift: -18 },
  { left: 72, delay: 1.2, duration: 4.9, size: 6, shape: 'diamond', drift: 12 },
  { left: 88, delay: 1.7, duration: 4.6, size: 5, shape: 'ribbon', drift: -15 },
] as const;

export function FestivalBanner({ countryCode }: FestivalBannerProps) {
  const festival = useMemo(
    () => getActiveFestival(countryCode),
    [countryCode]
  );

  const [dismissedKey, setDismissedKey] = useState<string | null>(() => {
    if (!festival) return null;
    try {
      const storageKey = `${DISMISS_STORAGE_PREFIX}${festival.dateKey}_${festival.id}`;
      return sessionStorage.getItem(storageKey) === '1'
        ? `${festival.dateKey}_${festival.id}`
        : null;
    } catch {
      return null;
    }
  });

  const [showParticles, setShowParticles] = useState(true);

  const currentKey = festival ? `${festival.dateKey}_${festival.id}` : null;
  const isDismissed = currentKey !== null && dismissedKey === currentKey;

  useEffect(() => {
    if (!festival || isDismissed) return;
    setShowParticles(true);
    const timer = window.setTimeout(() => {
      setShowParticles(false);
    }, 6800);
    return () => window.clearTimeout(timer);
  }, [festival?.id, festival?.dateKey, isDismissed]);

  if (!festival || isDismissed) return null;

  const theme = THEME_STYLES[festival.theme];

  function handleDismiss() {
    if (!festival) return;
    const key = `${festival.dateKey}_${festival.id}`;
    setDismissedKey(key);
    try {
      sessionStorage.setItem(`${DISMISS_STORAGE_PREFIX}${key}`, '1');
    } catch {
      // ignore storage errors
    }
  }

  return (
    <>
      <div
        role="region"
        aria-label={festival.resolvedTitle}
        className={`relative w-full border-b ${theme.bannerBg} ${theme.border} text-white`}
      >
        <div className="mx-auto flex max-w-[960px] items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${theme.iconBg} ${theme.iconColor}`}
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <p className="min-w-0 text-[12.5px] sm:text-[13.5px] leading-[1.35]">
              <strong className="font-bold tracking-[-0.01em] text-white">
                {festival.resolvedTitle}
              </strong>
              <span className="hidden sm:inline text-white/80">
                {' '}
                — {festival.subtitle}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss greeting banner"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {showParticles && (
        <div
          aria-hidden="true"
          className="bookzora-festival-layer pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          {PARTICLES.map((p, idx) => {
            const color = theme.particles[idx % theme.particles.length];
            const style = {
              left: `${p.left}%`,
              width: p.shape === 'ribbon' ? `${p.size * 0.65}px` : `${p.size}px`,
              height: p.shape === 'ribbon' ? `${p.size * 1.9}px` : `${p.size}px`,
              backgroundColor: color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
              ['--bz-drift' as string]: `${p.drift}px`,
              borderRadius:
                p.shape === 'dot' ? '9999px' : p.shape === 'ribbon' ? '2px' : '1px',
              transform: p.shape === 'diamond' ? 'rotate(45deg)' : undefined,
            } as React.CSSProperties;

            return (
              <span
                key={idx}
                className="bookzora-festival-particle"
                style={style}
              />
            );
          })}
        </div>
      )}
    </>
  );
}

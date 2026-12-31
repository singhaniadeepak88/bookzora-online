import { useMemo } from 'react';

export type ArtworkVariant =
  | 'bangkok'
  | 'mumbai'
  | 'doha'
  | 'singapore'
  | 'goa'
  | 'paris'
  | 'europe'
  | 'istanbul';

interface DestinationArtworkProps {
  variant: ArtworkVariant;
  alt: string;
}

const ARTWORK_PALETTES: Record<
  ArtworkVariant,
  { bg: string; glow: string; silhouette: string; water: string }
> = {
  bangkok: {
    bg: 'linear-gradient(160deg, #1E1B4B 0%, #7C2D12 58%, #EA580C 100%)',
    glow: '#FDBA74',
    silhouette: '#17112B',
    water: 'rgba(253, 186, 116, 0.22)',
  },
  mumbai: {
    bg: 'linear-gradient(160deg, #0C4A6E 0%, #1D4ED8 46%, #F59E0B 100%)',
    glow: '#FDE68A',
    silhouette: '#0B1E3A',
    water: 'rgba(253, 230, 138, 0.24)',
  },
  doha: {
    bg: 'linear-gradient(160deg, #061E44 0%, #0E7490 55%, #F97316 100%)',
    glow: '#FED7AA',
    silhouette: '#081830',
    water: 'rgba(186, 230, 253, 0.24)',
  },
  singapore: {
    bg: 'linear-gradient(160deg, #0F172A 0%, #0E7490 52%, #2DD4BF 100%)',
    glow: '#99F6E4',
    silhouette: '#071524',
    water: 'rgba(153, 246, 228, 0.24)',
  },
  goa: {
    bg: 'linear-gradient(160deg, #1E3A8A 0%, #0284C7 45%, #FB923C 100%)',
    glow: '#FED7AA',
    silhouette: '#0B1F33',
    water: 'rgba(254, 215, 170, 0.28)',
  },
  paris: {
    bg: 'linear-gradient(160deg, #172554 0%, #3730A3 48%, #F472B6 100%)',
    glow: '#FBCFE8',
    silhouette: '#0F172A',
    water: 'rgba(251, 207, 232, 0.24)',
  },
  europe: {
    bg: 'linear-gradient(160deg, #0B1E3A 0%, #1D4ED8 54%, #38BDF8 100%)',
    glow: '#BAE6FD',
    silhouette: '#08162B',
    water: 'rgba(186, 230, 253, 0.24)',
  },
  istanbul: {
    bg: 'linear-gradient(160deg, #1E1B4B 0%, #9A3412 56%, #F59E0B 100%)',
    glow: '#FDE68A',
    silhouette: '#141026',
    water: 'rgba(253, 230, 138, 0.22)',
  },
};

export function DestinationArtwork({ variant, alt }: DestinationArtworkProps) {
  const palette = ARTWORK_PALETTES[variant];

  const skylinePath = useMemo(() => {
    switch (variant) {
      case 'bangkok':
        return (
          <>
            {/* Grand Palace & Wat Arun spires */}
            <path d="M0 120 L0 102 L18 102 L18 82 L24 72 L30 82 L30 102 L48 102 L58 64 L62 42 L66 64 L76 102 L94 102 L98 86 L108 86 L112 102 L134 102 L144 54 L149 28 L154 54 L164 102 L184 102 L192 78 L200 78 L208 102 L226 102 L232 68 L236 52 L240 68 L246 102 L270 102 L278 88 L300 88 L300 120 Z" />
          </>
        );
      case 'mumbai':
        return (
          <>
            {/* Gateway of India & Marine Drive towers */}
            <path d="M0 120 L0 88 L18 88 L18 68 L36 68 L36 92 L54 92 L54 56 L72 56 L72 95 L98 95 L98 76 L104 76 L104 66 L116 66 L116 58 L142 58 L142 66 L154 66 L154 76 L160 76 L160 95 L186 95 L186 60 L206 60 L206 46 L224 46 L224 90 L244 90 L244 64 L268 64 L268 86 L300 86 L300 120 Z" />
            <rect x="122" y="79" width="14" height="19" rx="7" fill={palette.glow} opacity="0.65" />
          </>
        );
      case 'doha':
        return (
          <>
            {/* West Bay skyline towers */}
            <path d="M0 120 L0 98 L24 98 L24 84 L42 84 L42 98 L62 98 L66 56 L78 56 L82 98 L94 98 L94 42 L112 42 L112 98 L124 98 L128 32 L134 22 L140 32 L144 98 L156 98 L160 48 L178 48 L182 98 L194 98 L194 62 L212 62 L212 98 L226 98 L234 74 L266 74 L274 98 L300 98 L300 120 Z" />
          </>
        );
      case 'singapore':
        return (
          <>
            {/* Marina Bay Sands + skyline */}
            <path d="M0 120 L0 92 L26 92 L26 66 L44 66 L44 92 L62 92 L62 50 L82 50 L82 92 L116 92 L120 56 L132 56 L134 92 L148 92 L152 56 L164 56 L166 92 L180 92 L184 56 L196 56 L198 92 L216 92 L216 62 L238 62 L238 44 L256 44 L256 92 L278 92 L278 72 L300 72 L300 120 Z" />
            <path d="M108 54 Q158 44 214 52 L212 58 Q158 51 110 59 Z" />
          </>
        );
      case 'goa':
        return (
          <>
            {/* Setting sun + coastal palms silhouette */}
            <circle cx="152" cy="70" r="24" fill={palette.glow} opacity="0.55" />
            <path d="M0 120 L0 92 Q40 84 85 92 Q130 100 190 95 Q245 90 300 80 L300 120 Z" />
            {/* Left palm */}
            <path d="M56 92 Q52 64 42 46 L46 45 Q57 62 61 92 Z" />
            <path d="M44 46 Q26 42 18 52 Q28 48 44 49 Z" />
            <path d="M44 46 Q34 32 22 34 Q35 37 45 47 Z" />
            <path d="M44 46 Q56 30 68 36 Q55 38 45 47 Z" />
            <path d="M44 46 Q62 44 68 56 Q56 49 45 48 Z" />
            {/* Right palm */}
            <path d="M240 88 Q244 58 254 40 L250 39 Q239 56 235 88 Z" />
            <path d="M252 40 Q270 36 280 46 Q268 42 252 43 Z" />
            <path d="M252 40 Q262 24 274 28 Q261 31 251 41 Z" />
            <path d="M252 40 Q238 24 226 32 Q240 33 251 41 Z" />
            <path d="M252 40 Q232 40 226 52 Q238 45 251 42 Z" />
          </>
        );
      case 'paris':
        return (
          <>
            {/* Eiffel Tower + Haussmann rooftops */}
            <path d="M0 120 L0 94 L32 94 L32 82 L68 82 L68 94 L112 94 L128 74 L138 48 L145 22 L150 14 L155 22 L162 48 L172 74 L188 94 L224 94 L224 84 L262 84 L262 94 L300 94 L300 120 Z" />
            <path d="M138 94 Q150 78 162 94 Z" fill={palette.glow} opacity="0.45" />
          </>
        );
      case 'europe':
        return (
          <>
            {/* Historic cathedral spires & canal houses */}
            <path d="M0 120 L0 92 L22 92 L22 72 L38 72 L38 92 L58 92 L64 60 L70 92 L88 92 L88 68 L112 68 L112 92 L134 92 L144 48 L152 34 L160 48 L170 92 L192 92 L192 74 L218 74 L218 92 L238 92 L244 64 L250 92 L272 92 L272 78 L300 78 L300 120 Z" />
          </>
        );
      case 'istanbul':
        return (
          <>
            {/* Bosphorus mosque domes & minarets */}
            <path d="M0 120 L0 96 L42 96 L45 48 L48 96 L68 96 Q82 68 96 96 L112 96 Q150 48 188 96 L204 96 Q218 68 232 96 L252 96 L255 48 L258 96 L300 96 L300 120 Z" />
          </>
        );
    }
  }, [variant, palette.glow]);

  return (
    <div
      role="img"
      aria-label={alt}
      className="absolute inset-0 h-full w-full overflow-hidden"
      style={{ background: palette.bg }}
    >
      {/* Horizon glow */}
      <div
        aria-hidden="true"
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 h-32 w-56 rounded-full blur-2xl opacity-60"
        style={{ background: palette.glow }}
      />

      {/* Crisp minimal skyline silhouette */}
      <svg
        viewBox="0 0 300 120"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-x-0 bottom-4 h-[78%] w-full opacity-90"
        fill={palette.silhouette}
        aria-hidden="true"
      >
        {skylinePath}
      </svg>

      {/* Water shimmer lines */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-7"
        style={{
          background: `linear-gradient(180deg, ${palette.silhouette} 0%, ${palette.silhouette} 100%)`,
        }}
      >
        <div
          className="mx-auto mt-1.5 h-[2px] w-24 rounded-full"
          style={{ background: palette.water }}
        />
        <div
          className="mx-auto mt-1.5 h-[1.5px] w-16 rounded-full opacity-70"
          style={{ background: palette.water }}
        />
      </div>
    </div>
  );
}

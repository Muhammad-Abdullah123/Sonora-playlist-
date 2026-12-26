import type { ArtworkTheme } from '../types/music';

interface AlbumArtworkProps {
  artwork: ArtworkTheme;
  title: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero' | 'fill';
  spinning?: boolean;
  showLabel?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AlbumArtworkProps['size']>, string> = {
  xs: 'w-10 h-10 rounded-lg',
  sm: 'w-12 h-12 rounded-xl',
  md: 'w-20 h-20 rounded-2xl',
  lg: 'w-full aspect-square rounded-2xl',
  hero: 'w-full aspect-square rounded-[24px]',
  fill: 'w-full h-full rounded-[22px]',
};

/**
 * Renders moody, high-resolution generative album sleeve artwork matching
 * SONORA's dark crystal-glass aesthetic with zero external image dependencies.
 */
export function AlbumArtwork({
  artwork,
  title,
  size = 'md',
  spinning = false,
  showLabel = false,
  className = '',
}: AlbumArtworkProps) {
  const safeId = `${artwork.motif}-${title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`;
  const primaryTitle = title.toUpperCase();

  return (
    <div
      className={`relative overflow-hidden select-none shrink-0 ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: `radial-gradient(120% 110% at 15% 10%, ${artwork.secondary} 0%, ${artwork.base} 62%, #050706 100%)`,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 16px 40px rgba(0,0,0,0.45)',
      }}
      role="img"
      aria-label={`${title} album artwork`}
    >
      {/* Dynamic SVG atmospheric motif */}
      <svg
        viewBox="0 0 400 400"
        className={`w-full h-full object-cover ${spinning ? 'vinyl-spin' : ''}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`g1-${safeId}`} cx="28%" cy="32%" r="62%">
            <stop offset="0%" stopColor={artwork.highlight} stopOpacity="0.62" />
            <stop offset="48%" stopColor={artwork.secondary} stopOpacity="0.28" />
            <stop offset="100%" stopColor={artwork.base} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`g2-${safeId}`} cx="78%" cy="68%" r="58%">
            <stop offset="0%" stopColor={artwork.accent} stopOpacity="0.32" />
            <stop offset="55%" stopColor={artwork.secondary} stopOpacity="0.16" />
            <stop offset="100%" stopColor="#050706" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`lin-${safeId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={artwork.highlight} stopOpacity="0.25" />
            <stop offset="50%" stopColor={artwork.secondary} stopOpacity="0.1" />
            <stop offset="100%" stopColor={artwork.accent} stopOpacity="0.2" />
          </linearGradient>
          <filter id={`blur-${safeId}`}>
            <feGaussianBlur stdDeviation="20" />
          </filter>
        </defs>

        {/* Base light fields */}
        <rect width="400" height="400" fill={`url(#g1-${safeId})`} />
        <rect width="400" height="400" fill={`url(#g2-${safeId})`} />

        {artwork.motif === 'rain' && (
          <g>
            {/* Dreamy multi-hue atmospheric rain bokeh */}
            <circle cx="88" cy="128" r="78" fill={artwork.highlight} opacity="0.30" filter={`url(#blur-${safeId})`} />
            <circle cx="318" cy="96" r="88" fill="#c084fc" opacity="0.22" filter={`url(#blur-${safeId})`} />
            <circle cx="290" cy="268" r="96" fill={artwork.accent} opacity="0.22" filter={`url(#blur-${safeId})`} />
            <circle cx="176" cy="202" r="108" fill="#0d9488" opacity="0.26" filter={`url(#blur-${safeId})`} />
            {/* Crisp wet-glass bokeh discs */}
            <circle cx="72" cy="192" r="18" fill={artwork.highlight} opacity="0.38" />
            <circle cx="114" cy="158" r="11" fill="#E8F5E9" opacity="0.34" />
            <circle cx="58" cy="252" r="24" fill={artwork.highlight} opacity="0.22" />
            <circle cx="148" cy="98" r="28" fill={artwork.accent} opacity="0.16" />
            <circle cx="282" cy="152" r="22" fill="#e879f9" opacity="0.22" />
            <circle cx="242" cy="112" r="12" fill="#E8F5E9" opacity="0.3" />
            {/* Soft crystalline light refraction arcs */}
            <path
              d="M60 310 Q180 180 340 245"
              stroke={artwork.highlight}
              strokeWidth="2.5"
              fill="none"
              opacity="0.35"
              filter={`url(#blur-${safeId})`}
            />
            <path
              d="M120 350 Q210 120 360 155"
              stroke="#E8F5E9"
              strokeWidth="1.5"
              fill="none"
              opacity="0.22"
            />
            <path
              d="M95 365 Q195 165 345 195"
              stroke={artwork.accent}
              strokeWidth="2"
              fill="none"
              opacity="0.28"
            />
            {/* Delicate rain streaks on glass */}
            {Array.from({ length: 18 }).map((_, i) => (
              <line
                key={i}
                x1={20 + i * 22}
                y1={(i * 43) % 190}
                x2={20 + i * 22}
                y2={((i * 43) % 190) + 42 + (i % 3) * 26}
                stroke="#E8F5E9"
                strokeOpacity={0.1 + (i % 4) * 0.045}
                strokeWidth={i % 3 === 0 ? 1.4 : 0.9}
                strokeLinecap="round"
              />
            ))}
          </g>
        )}

        {artwork.motif === 'prism' && (
          <g>
            <circle cx="200" cy="200" r="140" fill={artwork.accent} opacity="0.18" filter={`url(#blur-${safeId})`} />
            <polygon points="200,56 330,295 70,295" fill={`url(#lin-${safeId})`} stroke={artwork.highlight} strokeWidth="2" strokeOpacity="0.65" />
            <polygon points="200,104 288,266 112,266" fill="#050706" fillOpacity="0.35" stroke={artwork.accent} strokeWidth="1.5" strokeOpacity="0.55" />
            <line x1="0" y1="230" x2="200" y2="178" stroke="#E8F5E9" strokeWidth="2" strokeOpacity="0.45" />
            <line x1="200" y1="178" x2="400" y2="132" stroke={artwork.accent} strokeWidth="3" strokeOpacity="0.6" />
            <line x1="200" y1="178" x2="400" y2="210" stroke={artwork.highlight} strokeWidth="2.2" strokeOpacity="0.45" />
          </g>
        )}

        {artwork.motif === 'vinyl' && (
          <g>
            <circle cx="200" cy="200" r="165" fill="#070a08" opacity="0.82" />
            {[152, 134, 118, 102, 86, 72].map((r, i) => (
              <circle
                key={r}
                cx="200"
                cy="200"
                r={r}
                fill="none"
                stroke={i % 2 === 0 ? '#E8F5E9' : artwork.accent}
                strokeOpacity={i % 2 === 0 ? 0.14 : 0.18}
                strokeWidth="1.2"
              />
            ))}
            <circle cx="200" cy="200" r="56" fill={`url(#g1-${safeId})`} stroke={artwork.highlight} strokeOpacity="0.45" />
            <circle cx="200" cy="200" r="10" fill="#050706" />
            <path d="M90 110 Q200 185 310 290" stroke="#E8F5E9" strokeOpacity="0.16" strokeWidth="28" fill="none" filter={`url(#blur-${safeId})`} />
          </g>
        )}

        {artwork.motif === 'waves' && (
          <g>
            {Array.from({ length: 7 }).map((_, i) => (
              <path
                key={i}
                d={`M-20 ${130 + i * 32} Q100 ${70 + i * 26} 200 ${150 + i * 24} T420 ${125 + i * 28}`}
                fill="none"
                stroke={i % 2 === 0 ? artwork.highlight : artwork.accent}
                strokeOpacity={0.22 + (i % 3) * 0.12}
                strokeWidth={2 + (i % 2)}
              />
            ))}
          </g>
        )}

        {artwork.motif === 'aurora' && (
          <g>
            <path d="M0 240 C95 140, 180 280, 290 130 C335 75, 370 100, 400 70 L400 280 L0 320 Z" fill={artwork.highlight} opacity="0.28" filter={`url(#blur-${safeId})`} />
            <path d="M0 290 C120 200, 240 280, 400 165 L400 400 L0 400 Z" fill={artwork.accent} opacity="0.18" filter={`url(#blur-${safeId})`} />
            <path d="M0 320 Q200 290 400 325 L400 400 L0 400 Z" fill="#050706" opacity="0.78" />
          </g>
        )}

        {artwork.motif === 'rings' && (
          <g>
            <circle cx="200" cy="200" r="148" fill="none" stroke={artwork.highlight} strokeOpacity="0.22" strokeWidth="1.5" />
            <circle cx="200" cy="200" r="112" fill="none" stroke={artwork.accent} strokeOpacity="0.4" strokeWidth="2.4" />
            <circle cx="200" cy="200" r="76" fill="none" stroke="#E8F5E9" strokeOpacity="0.28" strokeWidth="1.2" />
            <circle cx="200" cy="200" r="46" fill={artwork.accent} opacity="0.34" filter={`url(#blur-${safeId})`} />
            <circle cx="200" cy="200" r="24" fill="#E8F5E9" fillOpacity="0.88" />
          </g>
        )}

        {artwork.motif === 'mist' && (
          <g>
            <ellipse cx="140" cy="180" rx="160" ry="70" fill={artwork.highlight} opacity="0.26" filter={`url(#blur-${safeId})`} />
            <ellipse cx="290" cy="260" rx="170" ry="85" fill={artwork.accent} opacity="0.18" filter={`url(#blur-${safeId})`} />
            <rect x="0" y="255" width="400" height="145" fill="#050706" opacity="0.45" />
            <line x1="0" y1="255" x2="400" y2="255" stroke="#E8F5E9" strokeOpacity="0.24" strokeWidth="1" />
          </g>
        )}

        {artwork.motif === 'horizon' && (
          <g>
            <circle cx="200" cy="220" r="90" fill={artwork.highlight} opacity="0.38" filter={`url(#blur-${safeId})`} />
            <circle cx="200" cy="220" r="48" fill={artwork.highlight} opacity="0.72" />
            <path d="M0 245 Q110 220 200 242 T400 232 L400 400 L0 400 Z" fill="#060e0a" opacity="0.86" />
            {[268, 286, 308, 336].map((y, idx) => (
              <line
                key={y}
                x1={155 - idx * 24}
                y1={y}
                x2={245 + idx * 24}
                y2={y}
                stroke={artwork.highlight}
                strokeOpacity={0.38 - idx * 0.08}
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
        )}

        {/* Fine bottom gradient scrim for typography */}
        <linearGradient id={`scrim-${safeId}`} x1="0%" y1="45%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#050706" stopOpacity="0" />
          <stop offset="100%" stopColor="#050706" stopOpacity="0.78" />
        </linearGradient>
        <rect width="400" height="400" fill={`url(#scrim-${safeId})`} />
      </svg>

      {/* Editorial sleeve caption on large / hero art */}
      {showLabel && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center justify-end p-4 text-center sm:p-6">
          <span
            className={`font-display font-medium text-[#E8F5E9]/95 drop-shadow max-w-full truncate ${
              size === 'fill'
                ? 'text-sm sm:text-xl tracking-[0.26em]'
                : 'text-[11px] sm:text-xs tracking-[0.22em]'
            }`}
          >
            {primaryTitle}
          </span>
          {artwork.subtitle && (
            <span
              className={`mt-1 text-[#E8F5E9]/72 max-w-full truncate ${
                size === 'fill'
                  ? 'text-[10px] sm:text-xs tracking-[0.38em]'
                  : 'text-[9px] tracking-[0.3em]'
              }`}
            >
              {artwork.subtitle}
            </span>
          )}
        </div>
      )}

      {/* Subtle glass specular bevel rim */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.22)',
        }}
      />
    </div>
  );
}

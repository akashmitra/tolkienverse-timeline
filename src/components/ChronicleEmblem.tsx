import type { AgeId, MonumentKind } from '../data/types';

interface ChronicleEmblemProps {
  kind: MonumentKind | AgeId | 'compass';
  color?: string;
  size?: number;
  className?: string;
}

/**
 * Lightweight inline SVG illuminated emblems inspired by the Red Book
 * of Westmarch—used on placeholder bookplates and compact TimeNav pins.
 */
export function ChronicleEmblem({
  kind,
  color = 'currentColor',
  size = 64,
  className,
}: ChronicleEmblemProps) {
  const stroke = {
    stroke: color,
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const renderGlyph = () => {
    switch (kind) {
      case 'compass':
      case 'timeless-halls':
      case 'harmonic-rings':
        return (
          <>
            <circle cx="32" cy="32" r="22" {...stroke} strokeOpacity="0.45" />
            <circle cx="32" cy="32" r="14" {...stroke} strokeOpacity="0.7" />
            <path d="M32 6 L35.5 28.5 L58 32 L35.5 35.5 L32 58 L28.5 35.5 L6 32 L28.5 28.5 Z" {...stroke} />
            <circle cx="32" cy="32" r="3.2" fill={color} />
          </>
        );
      case 'flame-imperishable':
        return (
          <>
            <path d="M32 10 C38 22, 46 26, 46 37 C46 46, 39.5 52, 32 52 C24.5 52, 18 46, 18 37 C18 26, 26 22, 32 10 Z" {...stroke} />
            <path d="M32 23 C36 30, 39 33, 39 39 C39 43.5, 36 46.5, 32 46.5 C28 46.5, 25 43.5, 25 39 C25 33, 28 30, 32 23 Z" fill={color} fillOpacity="0.28" {...stroke} />
            <circle cx="32" cy="39" r="2.2" fill={color} />
          </>
        );
      case 'years-of-lamps':
      case 'twin-lamps':
        return (
          <>
            <path d="M18 52 L18 22 M46 52 L46 22" {...stroke} />
            <path d="M12 52 L24 52 M40 52 L52 52" {...stroke} />
            <path d="M18 11 L23 19 L18 24 L13 19 Z" fill={color} fillOpacity="0.28" {...stroke} />
            <path d="M46 11 L51 19 L46 24 L41 19 Z" fill={color} fillOpacity="0.28" {...stroke} />
            <path d="M10 42 Q32 34 54 42" {...stroke} strokeOpacity="0.45" />
          </>
        );
      case 'years-of-trees':
      case 'two-trees':
      case 'white-tree':
      case 'blighted-tree':
        return (
          <>
            <path d="M32 54 L32 26" {...stroke} />
            <path d="M22 54 L42 54" {...stroke} />
            <path d="M32 38 C22 36, 16 28, 20 20 C22 14, 29 12, 32 16 C35 12, 42 14, 44 20 C48 28, 42 36, 32 38 Z" {...stroke} />
            <circle cx="25" cy="22" r="2" fill={color} fillOpacity="0.7" />
            <circle cx="39" cy="22" r="2" fill={color} fillOpacity="0.7" />
            <circle cx="32" cy="14" r="2" fill={color} fillOpacity="0.7" />
            {kind === 'blighted-tree' && (
              <path d="M14 14 L50 50" {...stroke} strokeDasharray="3 3" />
            )}
          </>
        );
      case 'silmaril-gem':
      case 'crown-silmaril':
        return (
          <>
            <path d="M32 10 L46 28 L32 52 L18 28 Z" fill={color} fillOpacity="0.2" {...stroke} />
            <path d="M18 28 L46 28 M32 10 L32 52" {...stroke} strokeOpacity="0.55" />
            <path d="M32 4 L32 8 M12 14 L15 17 M52 14 L49 17" {...stroke} strokeOpacity="0.7" />
            {kind === 'crown-silmaril' && (
              <path d="M14 48 L18 38 L25 44 L32 34 L39 44 L46 38 L50 48 Z" {...stroke} />
            )}
          </>
        );
      case 'golden-ring':
      case 'forge-ring':
      case 'council-ring':
        return (
          <>
            <circle cx="32" cy="32" r="18" {...stroke} strokeWidth={3} />
            <circle cx="32" cy="32" r="13" {...stroke} strokeOpacity="0.45" />
            <circle cx="32" cy="32" r="23" {...stroke} strokeDasharray="2 5" strokeOpacity="0.6" />
          </>
        );
      case 'first-age':
      case 'sun-orb':
        return (
          <>
            <circle cx="32" cy="32" r="12" fill={color} fillOpacity="0.22" {...stroke} />
            <path d="M32 8 V14 M32 50 V56 M8 32 H14 M50 32 H56 M15 15 L19 19 M45 45 L49 49 M49 15 L45 19 M19 45 L15 49" {...stroke} />
          </>
        );
      case 'second-age':
      case 'star-island':
      case 'star-lake':
        return (
          <>
            <path d="M32 8 L38 24 L55 24 L41 35 L46 52 L32 42 L18 52 L23 35 L9 24 L26 24 Z" fill={color} fillOpacity="0.18" {...stroke} />
            <circle cx="32" cy="32" r="3" fill={color} />
          </>
        );
      case 'third-age':
      case 'white-tower':
      case 'hidden-tower':
      case 'iron-citadel':
      case 'dark-spire':
        return (
          <>
            <path d="M24 54 L26 20 L32 10 L38 20 L40 54 Z" fill={color} fillOpacity="0.16" {...stroke} />
            <path d="M16 54 L48 54 M26 30 H38 M25 42 H39" {...stroke} />
            <path d="M20 54 L20 34 L24 30 M44 54 L44 34 L40 30" {...stroke} />
          </>
        );
      case 'volcano-peak':
      case 'sinking-spire':
        return (
          <>
            <path d="M8 50 L26 18 L38 18 L56 50 Z" fill={color} fillOpacity="0.16" {...stroke} />
            <path d="M26 18 L30 24 L34 20 L38 18" {...stroke} />
            <path d="M32 12 C28 8, 36 8, 32 4" {...stroke} strokeOpacity="0.7" />
          </>
        );
      case 'fourth-age':
      case 'white-ship':
      case 'wave-crest':
        return (
          <>
            <path d="M14 40 Q32 48 50 40 L44 48 L20 48 Z" fill={color} fillOpacity="0.2" {...stroke} />
            <path d="M32 14 V42 M32 16 C44 22, 46 31, 44 37 L32 37 Z" {...stroke} />
            <path d="M10 53 Q21 48 32 53 Q43 48 54 53" {...stroke} strokeOpacity="0.55" />
          </>
        );
      case 'broken-blade':
      case 'valar-spire':
        return (
          <>
            <path d="M32 8 L36 30 L32 34 L28 30 Z" fill={color} fillOpacity="0.2" {...stroke} />
            <path d="M22 40 H42 M32 40 V54 M28 54 H36" {...stroke} />
            <path d="M25 36 L39 36" {...stroke} strokeDasharray="2 3" strokeOpacity="0.5" />
          </>
        );
      case 'red-book':
        return (
          <>
            <rect x="16" y="12" width="32" height="40" rx="3" fill={color} fillOpacity="0.16" {...stroke} />
            <path d="M23 12 V52 M28 24 H42 M28 32 H40 M28 40 H36" {...stroke} />
          </>
        );
      default:
        return (
          <>
            <circle cx="32" cy="32" r="20" {...stroke} strokeOpacity="0.55" />
            <path d="M32 14 L38 26 L50 32 L38 38 L32 50 L26 38 L14 32 L26 26 Z" fill={color} fillOpacity="0.18" {...stroke} />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {renderGlyph()}
    </svg>
  );
}

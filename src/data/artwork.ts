import type { AgeId } from './types';

/**
 * Zero-404 Vite glob loader for manually generated Gemini illustrations.
 * Dropping any .png, .jpg, .jpeg, or .webp into src/assets/images/
 * automatically swaps out the illuminated placeholder card via HMR.
 */
const IMAGE_MODULES = import.meta.glob<string>(
  '/src/assets/images/**/*.{png,jpg,jpeg,webp}',
  { eager: true, import: 'default' },
);

const NORMALIZED_MAP = new Map<string, string>();
for (const [fullPath, url] of Object.entries(IMAGE_MODULES)) {
  const withoutExt = fullPath.replace(/\.(png|jpe?g|webp)$/i, '');
  NORMALIZED_MAP.set(withoutExt.toLowerCase(), url);
}

function lookup(basePath: string): string | null {
  return NORMALIZED_MAP.get(basePath.toLowerCase()) ?? null;
}

export interface ArtworkResolution {
  url: string | null;
  expectedPath: string;
}

export function getCoverArtwork(): ArtworkResolution {
  return {
    url: lookup('/src/assets/images/cover'),
    expectedPath: 'src/assets/images/cover.png',
  };
}

export function getAgeArtwork(ageId: AgeId): ArtworkResolution {
  return {
    url: lookup(`/src/assets/images/ages/${ageId}`),
    expectedPath: `src/assets/images/ages/${ageId}.png`,
  };
}

export function getEventArtwork(eventId: string): ArtworkResolution {
  return {
    url: lookup(`/src/assets/images/events/${eventId}`),
    expectedPath: `src/assets/images/events/${eventId}.png`,
  };
}

export function getArtworkCounts(): {
  cover: number;
  ages: number;
  events: number;
  total: number;
} {
  let cover = 0;
  let ages = 0;
  let events = 0;
  for (const key of NORMALIZED_MAP.keys()) {
    if (key === '/src/assets/images/cover') cover += 1;
    else if (key.startsWith('/src/assets/images/ages/')) ages += 1;
    else if (key.startsWith('/src/assets/images/events/')) events += 1;
  }
  return { cover, ages, events, total: cover + ages + events };
}

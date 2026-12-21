import { AGES } from './ages';
import { SUN_YEARS_PER_VALIAN_YEAR } from './calendar';
import { TIMELINE_EVENTS } from './events';
import type { AgeId } from './types';

export type TimelineScaleMode = 'grouped' | 'proportional';

/**
 * Canonical anchor offsets (in approximate Sun Years from the raising of
 * the Twin Lamps) so the Proportional TimeNav mode reflects true macro-era
 * durations while keeping "Before Time" on a compact introductory bracket.
 */
const EPOCH_SUN_YEARS: Record<AgeId, [number, number]> = {
  // Compressed mythic prelude before physical solar reckoning (~3,000 units)
  'timeless-halls': [-3000, 0],
  // Years of the Lamps: V.Y. 1 – 3500 (~33,537 Sun Years)
  'years-of-lamps': [0, Math.round(3500 * SUN_YEARS_PER_VALIAN_YEAR)],
  // Years of the Trees: V.Y. 1 – 1500 (~14,373 Sun Years)
  'years-of-trees': [33537, 33537 + Math.round(1500 * SUN_YEARS_PER_VALIAN_YEAR)],
  // First Age (Years of the Sun): 590 years
  'first-age': [47910, 48500],
  // Second Age: 3,441 years
  'second-age': [48500, 51941],
  // Third Age: 3,021 years
  'third-age': [51941, 54962],
  // Fourth Age shown across its recorded chronicle span (Fo.A. 1 – 120+)
  'fourth-age': [54962, 55800],
};

const TOTAL_SUN_SPAN =
  EPOCH_SUN_YEARS['fourth-age'][1] - EPOCH_SUN_YEARS['timeless-halls'][0];

/**
 * Event-level approximate Sun Year positions within their canonical Age.
 * Used when TimelineScaleMode === 'proportional'.
 */
const EVENT_SUN_YEAR_OVERRIDES: Record<string, number> = {
  ainulindale: -2600,
  'flame-imperishable': -1500,
  'valar-enter-arda': -400,
  'spring-of-arda': Math.round(1900 * SUN_YEARS_PER_VALIAN_YEAR),
  'awakening-dwarves-sleep': Math.round(3000 * SUN_YEARS_PER_VALIAN_YEAR),
  'shattering-of-lamps': Math.round(3450 * SUN_YEARS_PER_VALIAN_YEAR),
  'two-trees-bloom': 33537 + Math.round(1 * SUN_YEARS_PER_VALIAN_YEAR),
  'awakening-of-elves': 33537 + Math.round(1050 * SUN_YEARS_PER_VALIAN_YEAR),
  'forging-of-silmarils': 33537 + Math.round(1450 * SUN_YEARS_PER_VALIAN_YEAR),
  'darkening-of-valinor': 33537 + Math.round(1495 * SUN_YEARS_PER_VALIAN_YEAR),
  'kinslaying-helcaraxe': 33537 + Math.round(1499 * SUN_YEARS_PER_VALIAN_YEAR),
  'first-rising-sun': 47910 + 1,
  'mereth-aderthad': 47910 + 230,
  'dagor-bragollach': 47910 + 455,
  'beren-and-luthien': 47910 + 466,
  'nirnaeth-arnoediad': 47910 + 472,
  'fall-of-gondolin': 47910 + 510,
  'war-of-wrath': 47910 + 566,
  'founding-of-numenor': 48500 + 32,
  'forging-of-rings': 48500 + 1590,
  'war-elves-sauron': 48500 + 1699,
  'downfall-of-numenor': 48500 + 3319,
  'last-alliance': 48500 + 3440,
  'disaster-gladden-fields': 51941 + 2,
  'founding-of-shire': 51941 + 1601,
  'riding-of-eorl': 51941 + 2510,
  'bilbo-finds-ring': 51941 + 2941,
  'council-of-elrond': 51941 + 3018.8,
  'battle-helms-deep': 51941 + 3019.17,
  'pelennor-fields': 51941 + 3019.2,
  'destruction-of-ring': 51941 + 3019.23,
  'crowning-aragorn': 54962 + 30,
  'departure-grey-havens': 54962 + 260,
  'dominion-of-men': 54962 + 700,
};

export interface PositionedBand {
  ageId: AgeId;
  leftPct: number;
  widthPct: number;
}

export interface PositionedEvent {
  eventId: string;
  pct: number; // 0..100 along the track
  row: 0 | 1 | 2; // staggered vertical lane to minimize collisions
}

export function getAgeBandLayout(mode: TimelineScaleMode): PositionedBand[] {
  if (mode === 'grouped') {
    return AGES.map((age) => ({
      ageId: age.id,
      leftPct: age.progressRange[0] * 100,
      widthPct: (age.progressRange[1] - age.progressRange[0]) * 100,
    }));
  }

  const origin = EPOCH_SUN_YEARS['timeless-halls'][0];
  return AGES.map((age) => {
    const [start, end] = EPOCH_SUN_YEARS[age.id];
    return {
      ageId: age.id,
      leftPct: ((start - origin) / TOTAL_SUN_SPAN) * 100,
      widthPct: ((end - start) / TOTAL_SUN_SPAN) * 100,
    };
  });
}

export function getEventPositionPct(
  eventId: string,
  mode: TimelineScaleMode,
): number {
  const event = TIMELINE_EVENTS.find((ev) => ev.id === eventId);
  if (!event) return 0;

  if (mode === 'grouped') {
    return event.timelineProgress * 100;
  }

  const origin = EPOCH_SUN_YEARS['timeless-halls'][0];
  const sunYear = EVENT_SUN_YEAR_OVERRIDES[eventId];
  if (sunYear === undefined) {
    return event.timelineProgress * 100;
  }
  return Math.max(0, Math.min(100, ((sunYear - origin) / TOTAL_SUN_SPAN) * 100));
}

export function getPositionedEvents(mode: TimelineScaleMode): PositionedEvent[] {
  const base = TIMELINE_EVENTS.map((ev, index) => ({
    eventId: ev.id,
    pct: getEventPositionPct(ev.id, mode),
    row: (index % 3) as 0 | 1 | 2,
  }));

  // In grouped mode, alternate cleanly across 3 vertical lanes.
  // In proportional mode, pack greedily into the lane whose last flag is farthest left.
  if (mode === 'grouped') {
    return base;
  }

  const lastPctInRow = [-Infinity, -Infinity, -Infinity];
  return base.map((item) => {
    let bestRow: 0 | 1 | 2 = 0;
    let bestGap = -Infinity;
    for (const r of [0, 1, 2] as const) {
      const gap = item.pct - lastPctInRow[r];
      if (gap > bestGap) {
        bestGap = gap;
        bestRow = r;
      }
    }
    lastPctInRow[bestRow] = item.pct;
    return { ...item, row: bestRow };
  });
}

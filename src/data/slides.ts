import { AGES } from './ages';
import { TIMELINE_EVENTS } from './events';
import type { AgeDefinition, AgeId, TimelineEvent } from './types';

export const COVER_SLIDE_ID = 'cover';

export type ChronicleSlide =
  | {
      id: typeof COVER_SLIDE_ID;
      kind: 'cover';
      title: string;
      subtitle: string;
      description: string;
    }
  | {
      id: string; // `age:<ageId>`
      kind: 'age';
      ageId: AgeId;
      age: AgeDefinition;
      romanNumeral: string;
      events: TimelineEvent[];
    }
  | {
      id: string; // `<eventId>`
      kind: 'event';
      ageId: AgeId;
      age: AgeDefinition;
      event: TimelineEvent;
      eventNumber: number; // 1-based across all 34 events
    };

export const AGE_ROMAN_NUMERALS: Record<AgeId, string> = {
  'timeless-halls': '0',
  'years-of-lamps': 'I',
  'years-of-trees': 'II',
  'first-age': 'III',
  'second-age': 'IV',
  'third-age': 'V',
  'fourth-age': 'VI',
};

export function ageSlideId(ageId: AgeId): string {
  return `age:${ageId}`;
}

export const CHRONICLE_SLIDES: ChronicleSlide[] = (() => {
  const slides: ChronicleSlide[] = [
    {
      id: COVER_SLIDE_ID,
      kind: 'cover',
      title: 'Arda Chronicles',
      subtitle: 'From the Music of the Ainur to the Dominion of Men',
      description:
        'An illustrated horizontal chronicle of Tolkien’s Legendarium—spanning seven Ages, thirty-four turning points, and the enduring threads of fate woven through the Red Book of Westmarch.',
    },
  ];

  let eventCounter = 0;
  for (const age of AGES) {
    const ageEvents = TIMELINE_EVENTS.filter((ev) => ev.ageId === age.id);
    slides.push({
      id: ageSlideId(age.id),
      kind: 'age',
      ageId: age.id,
      age,
      romanNumeral: AGE_ROMAN_NUMERALS[age.id],
      events: ageEvents,
    });
    for (const event of ageEvents) {
      eventCounter += 1;
      slides.push({
        id: event.id,
        kind: 'event',
        ageId: age.id,
        age,
        event,
        eventNumber: eventCounter,
      });
    }
  }

  return slides;
})();

export const SLIDE_INDEX_BY_ID: Record<string, number> = CHRONICLE_SLIDES.reduce(
  (acc, slide, index) => {
    acc[slide.id] = index;
    return acc;
  },
  {} as Record<string, number>,
);

export const SLIDE_BY_ID: Record<string, ChronicleSlide> = CHRONICLE_SLIDES.reduce(
  (acc, slide) => {
    acc[slide.id] = slide;
    return acc;
  },
  {} as Record<string, ChronicleSlide>,
);

export function parseHashToSlideId(hash: string): string | null {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return null;
  if (SLIDE_BY_ID[cleaned]) return cleaned;
  // Support `#first-age` shorthand as well as `#age:first-age`
  const asAge = ageSlideId(cleaned as AgeId);
  if (SLIDE_BY_ID[asAge]) return asAge;
  return null;
}

export function formatSlideIdToHash(slideId: string): string {
  return `#${slideId}`;
}

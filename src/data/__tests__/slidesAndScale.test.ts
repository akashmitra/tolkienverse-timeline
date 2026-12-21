import { describe, expect, it } from 'vitest';
import { AGES } from '../ages';
import { TIMELINE_EVENTS } from '../events';
import {
  CHRONICLE_SLIDES,
  COVER_SLIDE_ID,
  SLIDE_BY_ID,
  ageSlideId,
  formatSlideIdToHash,
  parseHashToSlideId,
} from '../slides';
import { getAgeBandLayout, getEventPositionPct, getPositionedEvents } from '../timelineScale';

describe('Chronicle Slides Deck', () => {
  it('contains 42 ordered slides (1 cover + 7 age chapters + 34 events)', () => {
    expect(AGES).toHaveLength(7);
    expect(TIMELINE_EVENTS).toHaveLength(34);
    expect(CHRONICLE_SLIDES).toHaveLength(42);
    expect(CHRONICLE_SLIDES[0].id).toBe(COVER_SLIDE_ID);

    const ageSlides = CHRONICLE_SLIDES.filter((s) => s.kind === 'age');
    const eventSlides = CHRONICLE_SLIDES.filter((s) => s.kind === 'event');
    expect(ageSlides).toHaveLength(7);
    expect(eventSlides).toHaveLength(34);

    // Every slide ID is unique
    expect(Object.keys(SLIDE_BY_ID)).toHaveLength(42);
  });

  it('parses and formats URL hashes for cover, age chapters, and events', () => {
    expect(parseHashToSlideId('#cover')).toBe(COVER_SLIDE_ID);
    expect(parseHashToSlideId('#age:first-age')).toBe(ageSlideId('first-age'));
    expect(parseHashToSlideId('#first-age')).toBe(ageSlideId('first-age'));
    expect(parseHashToSlideId('#council-of-elrond')).toBe('council-of-elrond');
    expect(parseHashToSlideId('#does-not-exist')).toBeNull();
    expect(formatSlideIdToHash('council-of-elrond')).toBe('#council-of-elrond');
  });
});

describe('TimeNav Scale Layout', () => {
  it('spans 0% to 100% contiguously in both grouped and proportional modes', () => {
    for (const mode of ['grouped', 'proportional'] as const) {
      const bands = getAgeBandLayout(mode);
      expect(bands).toHaveLength(7);
      expect(bands[0].leftPct).toBeCloseTo(0, 4);
      const last = bands[bands.length - 1];
      expect(last.leftPct + last.widthPct).toBeCloseTo(100, 4);
    }
  });

  it('keeps event positions ordered monotonically in [0, 100] and assigns 3 lanes', () => {
    for (const mode of ['grouped', 'proportional'] as const) {
      const events = getPositionedEvents(mode);
      expect(events).toHaveLength(TIMELINE_EVENTS.length);
      for (let i = 0; i < events.length; i++) {
        expect(events[i].pct).toBeGreaterThanOrEqual(0);
        expect(events[i].pct).toBeLessThanOrEqual(100);
        expect([0, 1, 2]).toContain(events[i].row);
        if (i > 0) {
          expect(events[i].pct).toBeGreaterThan(events[i - 1].pct);
        }
      }
    }

    // Proportional mode gives the Lamps era much more width than the First Age
    const lampsPct = getEventPositionPct('shattering-of-lamps', 'proportional');
    const firstRisingPct = getEventPositionPct('first-rising-sun', 'proportional');
    const lastFirstAgePct = getEventPositionPct('war-of-wrath', 'proportional');
    expect(lampsPct).toBeGreaterThan(lastFirstAgePct - firstRisingPct);
  });
});

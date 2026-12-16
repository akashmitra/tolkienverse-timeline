import { describe, expect, it } from 'vitest';
import {
  parseNumericValianYear,
  sunToValianYears,
  valianToSunYears,
} from '../calendar';
import { searchTimelineEvents } from '../search';

describe('Valian Calendar Converter', () => {
  it('converts Valian Years to Sun Years and back cleanly', () => {
    expect(valianToSunYears(100)).toBe(958);
    expect(sunToValianYears(958.2)).toBe(100);
    expect(valianToSunYears(-5)).toBe(0);
  });

  it('parses numeric Valian year strings from event display dates', () => {
    expect(parseNumericValianYear('V.Y. 1050')).toBe(1050);
    expect(parseNumericValianYear('V.Y. ~3000')).toBe(3000);
    expect(parseNumericValianYear('T.A. 3019')).toBeNull();
  });
});

describe('Lore Search', () => {
  it('finds events by title, figure, and location', () => {
    const byTitle = searchTimelineEvents('Gondolin');
    expect(byTitle[0]?.event.id).toBe('fall-of-gondolin');

    const byActor = searchTimelineEvents('Fëanor');
    expect(byActor.some((r) => r.event.id === 'forging-of-silmarils')).toBe(true);

    const byPlace = searchTimelineEvents('Rivendell');
    expect(byPlace.some((r) => r.event.id === 'council-of-elrond')).toBe(true);
  });

  it('returns empty list for unmatched gibberish', () => {
    expect(searchTimelineEvents('xyznonexistenttoken999')).toEqual([]);
  });
});

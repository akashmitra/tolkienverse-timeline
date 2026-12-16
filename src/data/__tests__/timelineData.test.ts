import { describe, expect, it } from 'vitest';
import { AGES, AGE_BY_ID, getAgeForProgress } from '../ages';
import { EVENT_BY_ID, TIMELINE_EVENTS } from '../events';
import { FATE_THREADS } from '../threads';
import { getEventWorldPosition, sampleTimelinePosition } from '../../scene/timelineSpline';

describe('Tolkienverse Lore Dataset Integrity', () => {
  it('defines 7 contiguous Ages spanning 0 to 1', () => {
    expect(AGES).toHaveLength(7);
    expect(AGES[0].progressRange[0]).toBe(0);
    expect(AGES[AGES.length - 1].progressRange[1]).toBe(1);

    for (let i = 0; i < AGES.length - 1; i++) {
      expect(AGES[i].progressRange[1]).toBeCloseTo(AGES[i + 1].progressRange[0], 6);
    }
  });

  it('has unique event IDs and strictly increasing timelineProgress within Age ranges', () => {
    const ids = new Set<string>();
    for (let i = 0; i < TIMELINE_EVENTS.length; i++) {
      const ev = TIMELINE_EVENTS[i];
      expect(ids.has(ev.id)).toBe(false);
      ids.add(ev.id);

      const age = AGE_BY_ID[ev.ageId];
      expect(age).toBeDefined();
      expect(ev.timelineProgress).toBeGreaterThanOrEqual(age.progressRange[0]);
      expect(ev.timelineProgress).toBeLessThanOrEqual(age.progressRange[1]);

      if (i > 0) {
        expect(ev.timelineProgress).toBeGreaterThan(TIMELINE_EVENTS[i - 1].timelineProgress);
      }
    }
  });

  it('resolves all causal links (causedBy / leadsTo) and thread event references', () => {
    for (const ev of TIMELINE_EVENTS) {
      for (const causeId of ev.causedBy ?? []) {
        expect(EVENT_BY_ID[causeId], `Missing causedBy "${causeId}" on "${ev.id}"`).toBeDefined();
      }
      for (const nextId of ev.leadsTo ?? []) {
        expect(EVENT_BY_ID[nextId], `Missing leadsTo "${nextId}" on "${ev.id}"`).toBeDefined();
      }
    }

    for (const thread of FATE_THREADS) {
      expect(thread.eventIds.length).toBeGreaterThan(1);
      for (const id of thread.eventIds) {
        expect(EVENT_BY_ID[id], `Missing thread event "${id}" in "${thread.id}"`).toBeDefined();
      }
    }
  });

  it('maps getAgeForProgress consistently across boundaries', () => {
    expect(getAgeForProgress(0).id).toBe('timeless-halls');
    expect(getAgeForProgress(0.3).id).toBe('years-of-trees');
    expect(getAgeForProgress(0.5).id).toBe('first-age');
    expect(getAgeForProgress(1).id).toBe('fourth-age');
  });

  it('lands spline camera focal point accurately on every event monument', () => {
    for (const ev of TIMELINE_EVENTS) {
      const expected = getEventWorldPosition(ev);
      const sampled = sampleTimelinePosition(ev.timelineProgress);
      expect(sampled.distanceTo(expected)).toBeLessThan(0.05);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { AGES } from '../../data/ages';
import { AGE_SOUNDSCAPE_PROFILES, AmbientEngine } from '../AmbientEngine';

describe('AmbientEngine Procedural Audio', () => {
  it('defines a soundscape profile for every canonical Age', () => {
    for (const age of AGES) {
      const profile = AGE_SOUNDSCAPE_PROFILES[age.id];
      expect(profile).toBeDefined();
      expect(profile.chordHz).toHaveLength(3);
      expect(profile.chimeScaleHz.length).toBeGreaterThan(2);
      expect(profile.filterCutoffHz).toBeGreaterThan(100);
    }
  });

  it('degrades safely in headless Node environments without AudioContext', () => {
    const engine = new AmbientEngine();
    expect(() => {
      engine.setEnabled(true);
      engine.setAge('first-age');
      engine.setVolume(0.75);
      engine.triggerChimeNote();
      engine.setEnabled(false);
      engine.dispose();
    }).not.toThrow();
  });
});

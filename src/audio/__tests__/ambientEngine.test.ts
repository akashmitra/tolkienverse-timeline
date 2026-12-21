import { describe, expect, it } from 'vitest';
import { AGES } from '../../data/ages';
import { AGE_SOUNDSCAPE_PROFILES, AmbientEngine, synthesizePluckedStringSamples } from '../AmbientEngine';
import { AGE_ORCHESTRAL_SCORES, midiToHz } from '../scores';

describe('AmbientEngine Procedural Orchestral Audio', () => {
  it('defines a soundscape profile for every canonical Age', () => {
    for (const age of AGES) {
      const profile = AGE_SOUNDSCAPE_PROFILES[age.id];
      expect(profile).toBeDefined();
      expect(profile.chordHz).toHaveLength(3);
      expect(profile.chimeScaleHz.length).toBeGreaterThan(2);
      expect(profile.filterCutoffHz).toBeGreaterThan(100);
    }
  });

  it('defines a 4-chord orchestral progression, flute phrases, and horn calls for every Age', () => {
    expect(midiToHz(69)).toBeCloseTo(440, 2);
    expect(midiToHz(60)).toBeCloseTo(261.63, 1);

    for (const age of AGES) {
      const score = AGE_ORCHESTRAL_SCORES[age.id];
      expect(score).toBeDefined();
      expect(score.progression).toHaveLength(4);
      expect(score.flutePhrases.length).toBeGreaterThan(0);
      expect(score.hornCalls.length).toBeGreaterThan(0);
      for (const chord of score.progression) {
        expect(chord.pad.length).toBeGreaterThanOrEqual(3);
        expect(chord.arp.length).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it('synthesizes decaying, finite Karplus-Strong plucked string samples', () => {
    const samples = synthesizePluckedStringSamples(44100, 293.66, 1.5);
    expect(samples.length).toBe(66150);

    let peak = 0;
    let startEnergy = 0;
    let tailEnergy = 0;
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      expect(Number.isFinite(s)).toBe(true);
      const abs = Math.abs(s);
      if (abs > peak) peak = abs;
      if (i < 4410) startEnergy += abs;
      if (i >= samples.length - 4410) tailEnergy += abs;
    }

    expect(peak).toBeGreaterThan(0.5);
    expect(peak).toBeLessThanOrEqual(0.95);
    expect(tailEnergy).toBeLessThan(startEnergy * 0.5);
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

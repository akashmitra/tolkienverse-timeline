import type { AgeId } from '../data/types';

export interface AgeSoundProfile {
  /** Base frequencies (Hz) for the 3-voice harmonic drone/pad */
  chordHz: [number, number, number];
  /** Oscillator waveform for pad warmth */
  waveform: OscillatorType;
  /** Low-pass filter cutoff (Hz) controlling brightness vs dark rumble */
  filterCutoffHz: number;
  /** Ambient wind/sea noise gain multiplier (0..1) */
  noiseLevel: number;
  /** Periodic chime/harp probability & interval (ms) */
  chimeIntervalMs: number;
  chimeScaleHz: number[];
}

export const AGE_SOUNDSCAPE_PROFILES: Record<AgeId, AgeSoundProfile> = {
  'timeless-halls': {
    chordHz: [110, 164.81, 220], // A2 - E3 - A3 (celestial fifths)
    waveform: 'sine',
    filterCutoffHz: 950,
    noiseLevel: 0.08,
    chimeIntervalMs: 2600,
    chimeScaleHz: [440, 554.37, 659.25, 880],
  },
  'years-of-lamps': {
    chordHz: [130.81, 196, 261.63], // C3 - G3 - C4
    waveform: 'triangle',
    filterCutoffHz: 1100,
    noiseLevel: 0.14,
    chimeIntervalMs: 2200,
    chimeScaleHz: [523.25, 587.33, 783.99, 1046.5],
  },
  'years-of-trees': {
    chordHz: [146.83, 220, 293.66], // D3 - A3 - D4 (Lydian Valinor shimmer)
    waveform: 'sine',
    filterCutoffHz: 1250,
    noiseLevel: 0.12,
    chimeIntervalMs: 1900,
    chimeScaleHz: [587.33, 739.99, 880, 1174.66],
  },
  'first-age': {
    chordHz: [73.42, 110, 174.61], // D2 - A2 - F3 (tragic minor)
    waveform: 'sawtooth',
    filterCutoffHz: 420,
    noiseLevel: 0.24,
    chimeIntervalMs: 3600,
    chimeScaleHz: [293.66, 349.23, 440],
  },
  'second-age': {
    chordHz: [98, 146.83, 246.94], // G2 - D3 - B3 (Númenor sea grandeur)
    waveform: 'triangle',
    filterCutoffHz: 680,
    noiseLevel: 0.32,
    chimeIntervalMs: 3000,
    chimeScaleHz: [392, 493.88, 587.33, 783.99],
  },
  'third-age': {
    chordHz: [65.41, 98, 155.56], // C2 - G2 - Eb3 (shadow & endurance)
    waveform: 'sawtooth',
    filterCutoffHz: 360,
    noiseLevel: 0.28,
    chimeIntervalMs: 3800,
    chimeScaleHz: [261.63, 311.13, 392],
  },
  'fourth-age': {
    chordHz: [130.81, 196, 329.63], // C3 - G3 - E4 (peaceful sunlit dawn)
    waveform: 'sine',
    filterCutoffHz: 1050,
    noiseLevel: 0.18,
    chimeIntervalMs: 2100,
    chimeScaleHz: [523.25, 659.25, 783.99, 987.77],
  },
};

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    // Soft brown/pink slope for gentle wind/ocean wash
    lastOut = (lastOut + 0.03 * white) / 1.03;
    data[i] = lastOut * 2.4;
  }
  return buffer;
}

/**
 * Zero-dependency Web Audio API procedural soundscape generator.
 * Safely degrades to no-op in headless/Node environments without AudioContext.
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padFilter: BiquadFilterNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private noiseGain: GainNode | null = null;
  private chimeTimer: number | null = null;

  private enabled = false;
  private volume = 0.45;
  private currentAgeId: AgeId = 'timeless-halls';
  private chimeStep = 0;

  private ensureContext(): boolean {
    if (this.ctx) return true;
    if (typeof window === 'undefined') return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 900;
    padFilter.Q.value = 0.8;

    const padGain = ctx.createGain();
    padGain.gain.value = 0.18;
    padFilter.connect(padGain);
    padGain.connect(masterGain);

    const profile = AGE_SOUNDSCAPE_PROFILES[this.currentAgeId];
    const oscs = profile.chordHz.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = profile.waveform;
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1) * 4; // subtle chorus warmth
      osc.connect(padFilter);
      osc.start();
      return osc;
    });

    // Wind / sea texture noise loop
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = createNoiseBuffer(ctx);
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 340;
    noiseFilter.Q.value = 0.7;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = profile.noiseLevel * 0.25;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.padFilter = padFilter;
    this.padOscs = oscs;
    this.noiseGain = noiseGain;

    return true;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopChimes();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0, now, 0.25);
      }
      return;
    }

    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.volume, now, 0.45);
    this.applyAgeProfile(this.currentAgeId);
    this.startChimes();
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.enabled && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.12);
    }
  }

  public setAge(ageId: AgeId): void {
    if (this.currentAgeId === ageId) return;
    this.currentAgeId = ageId;
    if (this.enabled) {
      this.applyAgeProfile(ageId);
      this.startChimes();
    }
  }

  private applyAgeProfile(ageId: AgeId): void {
    if (!this.ctx || !this.padFilter || !this.noiseGain) return;
    const profile = AGE_SOUNDSCAPE_PROFILES[ageId];
    const now = this.ctx.currentTime;

    this.padOscs.forEach((osc, i) => {
      osc.type = profile.waveform;
      osc.frequency.setTargetAtTime(profile.chordHz[i] ?? profile.chordHz[0], now, 0.9);
    });

    this.padFilter.frequency.setTargetAtTime(profile.filterCutoffHz, now, 0.9);
    this.noiseGain.gain.setTargetAtTime(profile.noiseLevel * 0.25, now, 0.9);
  }

  private startChimes(): void {
    this.stopChimes();
    if (typeof window === 'undefined' || !this.enabled) return;
    const profile = AGE_SOUNDSCAPE_PROFILES[this.currentAgeId];
    this.chimeTimer = window.setInterval(() => {
      this.triggerChimeNote();
    }, profile.chimeIntervalMs);
  }

  private stopChimes(): void {
    if (this.chimeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
  }

  public triggerChimeNote(): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const profile = AGE_SOUNDSCAPE_PROFILES[this.currentAgeId];
    const scale = profile.chimeScaleHz;
    const freq = scale[this.chimeStep % scale.length];
    this.chimeStep += 1;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.08, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.5);
  }

  public dispose(): void {
    this.stopChimes();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.padFilter = null;
      this.padOscs = [];
      this.noiseGain = null;
    }
  }
}

export const ambientEngine = new AmbientEngine();

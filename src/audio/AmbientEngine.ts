import type { AgeId } from '../data/types';
import {
  AGE_ORCHESTRAL_SCORES,
  midiToHz,
  type AgeOrchestralScore,
  type ChordVoicing,
  type MotifNote,
} from './scores';

export interface AgeSoundProfile {
  /** Base frequencies (Hz) for the primary chord voicing */
  chordHz: [number, number, number];
  /** Oscillator waveform descriptor for compatibility */
  waveform: OscillatorType;
  /** Low-pass filter cutoff (Hz) controlling mellow warmth */
  filterCutoffHz: number;
  /** Ambient noise level (0 for pure mellow tones) */
  noiseLevel: number;
  /** Base phrase interval (ms) */
  chimeIntervalMs: number;
  /** Primary scale frequencies (Hz) */
  chimeScaleHz: number[];
}

function buildCompatibilityProfile(score: AgeOrchestralScore): AgeSoundProfile {
  const first = score.progression[0];
  const padHz = first.pad.slice(0, 3).map(midiToHz);
  while (padHz.length < 3) padHz.push(midiToHz(first.bass));
  const beatMs = (60 / score.tempoBpm) * 1000;
  return {
    chordHz: [padHz[0], padHz[1], padHz[2]],
    waveform: 'sine',
    filterCutoffHz: score.stringCutoffHz,
    noiseLevel: 0,
    chimeIntervalMs: Math.round(beatMs * 4),
    chimeScaleHz: first.arp.map(midiToHz),
  };
}

export const AGE_SOUNDSCAPE_PROFILES: Record<AgeId, AgeSoundProfile> = {
  'timeless-halls': buildCompatibilityProfile(AGE_ORCHESTRAL_SCORES['timeless-halls']),
  'years-of-lamps': buildCompatibilityProfile(AGE_ORCHESTRAL_SCORES['years-of-lamps']),
  'years-of-trees': buildCompatibilityProfile(AGE_ORCHESTRAL_SCORES['years-of-trees']),
  'first-age': buildCompatibilityProfile(AGE_ORCHESTRAL_SCORES['first-age']),
  'second-age': buildCompatibilityProfile(AGE_ORCHESTRAL_SCORES['second-age']),
  'third-age': buildCompatibilityProfile(AGE_ORCHESTRAL_SCORES['third-age']),
  'fourth-age': buildCompatibilityProfile(AGE_ORCHESTRAL_SCORES['fourth-age']),
};

/**
 * Pure Karplus-Strong soft-plucked string helper retained for test compatibility
 * (live playback now uses purely sustained legato strings & flute with zero staccato plucks).
 */
export function synthesizePluckedStringSamples(
  sampleRate: number,
  frequencyHz: number,
  durationSec = 3.2,
): Float32Array<ArrayBuffer> {
  const length = Math.max(128, Math.floor(sampleRate * durationSec));
  const out = new Float32Array(new ArrayBuffer(length * 4));
  const period = Math.max(8, Math.round(sampleRate / Math.max(55, frequencyHz)));
  const ring = new Float32Array(period);

  let prev1 = 0;
  let prev2 = 0;
  let seed = (Math.round(frequencyHz * 100) + 1337) | 0;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) | 0;
    return ((seed >>> 0) / 4294967296) * 2 - 1;
  };
  for (let i = 0; i < period; i++) {
    const raw = nextRand();
    prev1 = prev1 * 0.72 + raw * 0.28;
    prev2 = prev2 * 0.68 + prev1 * 0.32;
    ring[i] = prev2;
  }

  const normalizedPitch = Math.min(1, Math.max(0, (frequencyHz - 90) / 700));
  const damping = 0.9964 - normalizedPitch * 0.0044;

  let idx = 0;
  let peak = 0;
  for (let i = 0; i < length; i++) {
    const cur = ring[idx];
    const nextIdx = (idx + 1) % period;
    const nxt = ring[nextIdx];
    const filtered = (cur * 0.5 + nxt * 0.5) * damping;
    ring[idx] = filtered;
    out[i] = cur;
    const abs = Math.abs(cur);
    if (abs > peak) peak = abs;
    idx = nextIdx;
  }

  const scale = peak > 0.0001 ? 0.85 / peak : 1;
  const fadeSamples = Math.min(length, Math.floor(sampleRate * 0.016));
  for (let i = 0; i < length; i++) {
    let sample = out[i] * scale;
    if (i < fadeSamples) {
      const x = i / fadeSamples;
      sample *= x * x;
    }
    out[i] = sample;
  }

  return out;
}

/**
 * Warm, soft, heavily-damped wooden hall impulse (~2.8s) so sustained chords
 * melt effortlessly from one harmony to the next with zero sharp edges.
 */
function createLegatoRoomImpulse(ctx: AudioContext, durationSec = 2.8): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * durationSec);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, 2.4) * Math.min(1, i / (sampleRate * 0.06));
      const white = Math.random() * 2 - 1;
      const damp = 0.16 * (1 - t * 0.45);
      smooth = smooth * (1 - damp) + white * damp;
      data[i] = smooth * env * 0.48;
    }
  }
  return impulse;
}

/**
 * Zero-dependency Web Audio **melancholic legato reading score**:
 *   • ZERO staccato plucks, zero sawtooths, zero noise hiss, zero percussion
 *   • Seamless crossfaded low cello & velvet string chords (long 1.6s+ swells)
 *   • Weeping **single-breath legato flute** that glides smoothly between notes
 *     inside each descending minor phrase without re-tonguing or breaking flow
 *   • Soft silk master low-pass (`1650 Hz`) + warm damped `2.8s` room tail
 *
 * Safely degrades to a no-op in headless/Node environments without AudioContext.
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;

  private schedulerTimer: number | null = null;
  private enabled = false;
  private volume = 0.45;
  private currentAgeId: AgeId = 'timeless-halls';

  private chordIndex = 0;
  private flutePhraseIdx = 0;
  private celloIdx = 0;
  private arpStep = 0;
  private nextBarTime = 0;
  private nextFluteTime = 0;
  private nextCelloLineTime = 0;

  private ensureContext(): boolean {
    if (this.ctx) return true;
    if (typeof window === 'undefined') return false;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();

    // Warm silk master low-pass keeps every tone round, dark, and gentle
    const silkFilter = ctx.createBiquadFilter();
    silkFilter.type = 'lowpass';
    silkFilter.frequency.value = 1650;
    silkFilter.Q.value = 0.45;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 22;
    compressor.ratio.value = 2.2;
    compressor.attack.value = 0.06;
    compressor.release.value = 0.5;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    silkFilter.connect(compressor);
    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Dry bus: intimate velvety presence
    const dryBus = ctx.createGain();
    dryBus.gain.value = 0.62;
    dryBus.connect(silkFilter);

    // Wet bus: warm seamless room melt (damped at 1280 Hz)
    const wetBus = ctx.createGain();
    wetBus.gain.value = 0.58;
    const convolver = ctx.createConvolver();
    convolver.buffer = createLegatoRoomImpulse(ctx, 2.8);
    const wetLowpass = ctx.createBiquadFilter();
    wetLowpass.type = 'lowpass';
    wetLowpass.frequency.value = 1280;
    wetBus.connect(convolver);
    convolver.connect(wetLowpass);
    wetLowpass.connect(silkFilter);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.dryBus = dryBus;
    this.wetBus = wetBus;
    return true;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopScheduler();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0, now, 0.55);
      }
      return;
    }

    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.volume, now, 0.85);

    this.resetMusicalClocks(now);
    this.startScheduler();
    this.schedulerTick();
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.enabled && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.2);
    }
  }

  public setAge(ageId: AgeId): void {
    if (this.currentAgeId === ageId) return;
    this.currentAgeId = ageId;
    this.chordIndex = 0;
    this.flutePhraseIdx = 0;
    this.celloIdx = 0;
    if (this.enabled && this.ctx) {
      const now = this.ctx.currentTime;
      this.nextBarTime = Math.min(this.nextBarTime, now + 0.45);
      this.nextFluteTime = now + 3.8;
      this.nextCelloLineTime = now + 6.5;
    }
  }

  private resetMusicalClocks(now: number): void {
    this.chordIndex = 0;
    this.nextBarTime = now + 0.08;
    this.nextFluteTime = now + 3.2;
    this.nextCelloLineTime = now + 7.5;
  }

  private startScheduler(): void {
    this.stopScheduler();
    if (typeof window === 'undefined' || !this.enabled) return;
    this.schedulerTimer = window.setInterval(() => this.schedulerTick(), 260);
  }

  private stopScheduler(): void {
    if (this.schedulerTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  /** Slow, overlapping legato scheduler — zero separated staccato attacks. */
  private schedulerTick(): void {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const lookAhead = 0.85;
    const score = AGE_ORCHESTRAL_SCORES[this.currentAgeId];
    const beatSec = 60 / score.tempoBpm;

    if (now + lookAhead >= this.nextBarTime) {
      const barStart = Math.max(now + 0.05, this.nextBarTime);
      const chord = score.progression[this.chordIndex % score.progression.length];
      const barDur = beatSec * score.beatsPerChord;

      this.playSustainedCello(barStart, barDur, chord);
      this.playLegatoStringChord(barStart, barDur, chord, score);

      this.chordIndex = (this.chordIndex + 1) % score.progression.length;
      this.nextBarTime = barStart + barDur;
    }

    if (now + lookAhead >= this.nextFluteTime) {
      const startAt = Math.max(now + 0.06, this.nextFluteTime);
      const phrase = score.flutePhrases[this.flutePhraseIdx % score.flutePhrases.length];
      const dur = this.playContinuousLegatoLead(startAt, phrase, beatSec, 'flute');
      this.flutePhraseIdx += 1;
      // Generous weeping pause before next phrase enters
      this.nextFluteTime = startAt + dur + beatSec * (5.5 + Math.random() * 4);
    }

    if (now + lookAhead >= this.nextCelloLineTime) {
      const startAt = Math.max(now + 0.06, this.nextCelloLineTime);
      const line = score.hornCalls[this.celloIdx % score.hornCalls.length];
      const dur = this.playContinuousLegatoLead(startAt, line, beatSec, 'cello');
      this.celloIdx += 1;
      this.nextCelloLineTime = startAt + dur + beatSec * (8 + Math.random() * 5);
    }
  }

  private connectToRoom(node: AudioNode, pan = 0, wetSend = 0.56): void {
    if (!this.ctx || !this.dryBus || !this.wetBus) return;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.65, Math.min(0.65, pan));
      node.connect(panner);
      panner.connect(this.dryBus);
      const send = this.ctx.createGain();
      send.gain.value = wetSend;
      panner.connect(send);
      send.connect(this.wetBus);
    } else {
      node.connect(this.dryBus);
      node.connect(this.wetBus);
    }
  }

  /** Deep velvet cello pedal fading smoothly across chord boundaries (+45% overlap). */
  private playSustainedCello(barStart: number, barDur: number, chord: ChordVoicing): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const bassMidi = chord.bass < 40 ? chord.bass + 12 : chord.bass;
    const freq = midiToHz(bassMidi);
    const total = barDur * 1.48;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 280;
    lp.Q.value = 0.5;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, barStart);
    env.gain.linearRampToValueAtTime(0.115, barStart + barDur * 0.34);
    env.gain.setValueAtTime(0.11, barStart + barDur * 0.68);
    env.gain.exponentialRampToValueAtTime(0.0001, barStart + total);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, barStart);

    const warm = ctx.createOscillator();
    warm.type = 'triangle';
    warm.frequency.setValueAtTime(freq, barStart);
    warm.detune.value = 2.5;
    const warmGain = ctx.createGain();
    warmGain.gain.value = 0.35;

    sub.connect(env);
    warm.connect(warmGain);
    warmGain.connect(lp);
    lp.connect(env);
    this.connectToRoom(env, -0.14, 0.45);

    sub.start(barStart);
    warm.start(barStart);
    sub.stop(barStart + total + 0.1);
    warm.stop(barStart + total + 0.1);
  }

  /**
   * Lush, weeping legato string chord — pure sine + detuned triangle pairs
   * breathing slowly in & out with massive 45% overlap (zero attack edge).
   */
  private playLegatoStringChord(
    barStart: number,
    barDur: number,
    chord: ChordVoicing,
    score: AgeOrchestralScore,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const total = barDur * 1.46;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.45;
    // Steady warm filter avoids an underwater/moaning opening sweep
    lp.frequency.setValueAtTime(Math.min(1100, score.stringCutoffHz * 0.9), barStart);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, barStart);
    env.gain.linearRampToValueAtTime(0.068, barStart + barDur * 0.24);
    env.gain.setValueAtTime(0.064, barStart + barDur * 0.7);
    env.gain.exponentialRampToValueAtTime(0.0001, barStart + total);

    lp.connect(env);
    this.connectToRoom(env, 0, 0.68);

    chord.pad.forEach((midi, idx) => {
      const freq = midiToHz(midi);
      [-5.5, 5.5].forEach((detune) => {
        const osc = ctx.createOscillator();
        // Pure sine & soft triangle only — zero sawtooth buzz
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, barStart);
        osc.detune.value = detune;
        osc.connect(lp);
        osc.start(barStart);
        osc.stop(barStart + total + 0.1);
      });
    });
  }

  /**
   * Soft crossfaded legato melody voice (flute or warm tenor cello):
   * Each note holds a steady, true pitch (zero whale-like pitch glides or
   * sub-octave moan) while gently overlapping its fade-in with the previous
   * note's fade-out for smooth, unbroken, melancholic flow.
   */
  private playContinuousLegatoLead(
    startAt: number,
    phrase: MotifNote[],
    beatSec: number,
    voice: 'flute' | 'cello',
  ): number {
    const ctx = this.ctx;
    const notes = phrase.filter((n): n is MotifNote & { midi: number } => n.midi !== null);
    if (!ctx || notes.length === 0) return 0;

    const isFlute = voice === 'flute';
    const peak = isFlute ? 0.056 : 0.06;
    const crossfade = 0.45;
    let cursor = startAt;

    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      const dur = note.beats * beatSec;
      const isFirst = i === 0;
      const isLast = i === notes.length - 1;

      // Keep flute mellow (<= D5) and cello warmly above deep sub-bass (>= G3)
      let midi = note.midi;
      if (isFlute && midi > 74) midi -= 12;
      if (!isFlute && midi < 55) midi += 12;
      const freq = midiToHz(midi);

      const noteStart = isFirst ? cursor : cursor - crossfade * 0.5;
      const fadeIn = isFirst ? Math.min(0.65, dur * 0.32) : crossfade;
      const fadeOut = isLast ? Math.min(1.4, dur * 0.45) : crossfade;
      const sustainEnd = cursor + dur;
      const stopAt = sustainEnd + fadeOut + 0.08;
      const notePeak = peak * (note.vel ?? 0.78);

      const mainOsc = ctx.createOscillator();
      mainOsc.type = isFlute ? 'sine' : 'triangle';
      mainOsc.frequency.setValueAtTime(freq, noteStart);

      const harmOsc = ctx.createOscillator();
      harmOsc.type = 'sine';
      harmOsc.frequency.setValueAtTime(freq * 2, noteStart);
      const harmGain = ctx.createGain();
      harmGain.gain.value = isFlute ? 0.08 : 0.14;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = isFlute ? 1500 : 880;
      lp.Q.value = 0.45;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, noteStart);
      env.gain.linearRampToValueAtTime(notePeak, noteStart + fadeIn);
      env.gain.setValueAtTime(notePeak * 0.9, Math.max(noteStart + fadeIn, sustainEnd - 0.1));
      env.gain.exponentialRampToValueAtTime(0.0001, sustainEnd + fadeOut);

      mainOsc.connect(lp);
      harmOsc.connect(harmGain);
      harmGain.connect(lp);
      lp.connect(env);
      this.connectToRoom(env, isFlute ? 0.18 : -0.18, isFlute ? 0.56 : 0.46);

      mainOsc.start(noteStart);
      harmOsc.start(noteStart);
      mainOsc.stop(stopAt);
      harmOsc.stop(stopAt);

      cursor += dur;
    }

    return cursor - startAt;
  }

  /** Play a soft sustained swell note from the active Age voicing (no pluck). */
  public triggerChimeNote(): void {
    if (!this.enabled || !this.ctx || !this.dryBus) return;
    const score = AGE_ORCHESTRAL_SCORES[this.currentAgeId];
    const chord = score.progression[this.chordIndex % score.progression.length];
    const midi = chord.pad[this.arpStep % chord.pad.length];
    this.arpStep += 1;
    this.playContinuousLegatoLead(
      this.ctx.currentTime,
      [{ midi, beats: 3, vel: 0.7 }],
      60 / score.tempoBpm,
      'flute',
    );
  }

  public dispose(): void {
    this.stopScheduler();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.dryBus = null;
      this.wetBus = null;
    }
  }
}

export const ambientEngine = new AmbientEngine();

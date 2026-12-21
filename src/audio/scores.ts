import type { AgeId } from '../data/types';

/** Convert a MIDI note number (A4 = 69) to frequency in Hz. */
export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export interface ChordVoicing {
  /** Chord label for documentation and debugging */
  name: string;
  /** Low celli / contrabass pedal MIDI note */
  bass: number;
  /** Warm sustained string pad MIDI notes */
  pad: number[];
  /** Scale/voicing MIDI notes retained for compatibility */
  arp: number[];
}

export interface MotifNote {
  /** MIDI note number, or null for an expressive rest */
  midi: number | null;
  /** Duration in beats relative to the Age tempo */
  beats: number;
  /** Velocity multiplier (0..1) */
  vel?: number;
}

export interface AgeOrchestralScore {
  id: AgeId;
  keyLabel: string;
  /** Slow melancholic tempo in BPM */
  tempoBpm: number;
  /** Beats held per chord in the harmonic progression */
  beatsPerChord: number;
  /** Four-chord melancholic harmonic progression looping seamlessly */
  progression: [ChordVoicing, ChordVoicing, ChordVoicing, ChordVoicing];
  /** Warm low-pass brightness ceiling (Hz) */
  stringCutoffHz: number;
  /** Relative mix weights (0..1) */
  choirLevel: number;
  harpLevel: number;
  fluteLevel: number;
  hornLevel: number;
  timpaniLevel: number;
  /** Ambient noise level (0 for pure mellow tones) */
  noiseLevel: number;
  /** Formant frequencies (kept for score compatibility) */
  choirFormantsHz: [number, number];
  /** Weeping descending legato flute phrases */
  flutePhrases: MotifNote[][];
  /** Solemn low cello/viola lament phrases */
  hornCalls: MotifNote[][];
}

export const AGE_ORCHESTRAL_SCORES: Record<AgeId, AgeOrchestralScore> = {
  'timeless-halls': {
    id: 'timeless-halls',
    keyLabel: 'A Minor (Vast & Lonely)',
    tempoBpm: 44,
    beatsPerChord: 8,
    progression: [
      { name: 'Am(add9)', bass: 45, pad: [52, 57, 59, 60], arp: [57, 60, 64, 67, 71] },
      { name: 'Fmaj7', bass: 41, pad: [53, 57, 60, 64], arp: [53, 57, 60, 64, 69] },
      { name: 'Dm9', bass: 38, pad: [53, 57, 60, 64], arp: [50, 53, 57, 60, 64] },
      { name: 'Esus4', bass: 40, pad: [52, 57, 59, 62], arp: [52, 55, 59, 62, 64] },
    ],
    stringCutoffHz: 920,
    choirLevel: 0.4,
    harpLevel: 0,
    fluteLevel: 0.65,
    hornLevel: 0.45,
    timpaniLevel: 0,
    noiseLevel: 0,
    choirFormantsHz: [340, 740],
    flutePhrases: [
      [
        { midi: 72, beats: 3, vel: 0.72 },
        { midi: 71, beats: 2, vel: 0.68 },
        { midi: 69, beats: 4, vel: 0.62 },
      ],
      [
        { midi: 76, beats: 2.5, vel: 0.66 },
        { midi: 72, beats: 2.5, vel: 0.7 },
        { midi: 71, beats: 2, vel: 0.64 },
        { midi: 69, beats: 4, vel: 0.56 },
      ],
    ],
    hornCalls: [
      [
        { midi: 57, beats: 3.5, vel: 0.65 },
        { midi: 55, beats: 2.5, vel: 0.58 },
        { midi: 52, beats: 4.5, vel: 0.52 },
      ],
    ],
  },

  'years-of-lamps': {
    id: 'years-of-lamps',
    keyLabel: 'E Minor (Fading Amber)',
    tempoBpm: 46,
    beatsPerChord: 8,
    progression: [
      { name: 'Em9', bass: 40, pad: [55, 59, 62, 66], arp: [52, 55, 59, 62, 66] },
      { name: 'Cmaj7', bass: 36, pad: [52, 55, 59, 64], arp: [48, 52, 55, 59, 64] },
      { name: 'Am7', bass: 45, pad: [52, 55, 60, 64], arp: [57, 60, 64, 67, 71] },
      { name: 'Bsus4', bass: 47, pad: [54, 57, 59, 64], arp: [47, 52, 54, 59, 62] },
    ],
    stringCutoffHz: 980,
    choirLevel: 0.35,
    harpLevel: 0,
    fluteLevel: 0.68,
    hornLevel: 0.42,
    timpaniLevel: 0,
    noiseLevel: 0,
    choirFormantsHz: [360, 760],
    flutePhrases: [
      [
        { midi: 71, beats: 3, vel: 0.72 },
        { midi: 69, beats: 2, vel: 0.66 },
        { midi: 67, beats: 2, vel: 0.62 },
        { midi: 64, beats: 4, vel: 0.55 },
      ],
      [
        { midi: 74, beats: 2.5, vel: 0.68 },
        { midi: 71, beats: 2.5, vel: 0.7 },
        { midi: 69, beats: 4, vel: 0.58 },
      ],
    ],
    hornCalls: [
      [
        { midi: 59, beats: 3, vel: 0.62 },
        { midi: 55, beats: 4, vel: 0.56 },
      ],
    ],
  },

  'years-of-trees': {
    id: 'years-of-trees',
    keyLabel: 'D Minor (Silver-Gold Sorrow)',
    tempoBpm: 44,
    beatsPerChord: 8,
    progression: [
      { name: 'Dm(add9)', bass: 38, pad: [53, 57, 62, 64], arp: [50, 53, 57, 62, 64] },
      { name: 'Bbmaj7', bass: 34, pad: [50, 53, 57, 62], arp: [46, 50, 53, 57, 62] },
      { name: 'Gm9', bass: 43, pad: [50, 53, 58, 62], arp: [50, 55, 58, 62, 65] },
      { name: 'Asus4', bass: 45, pad: [52, 57, 62, 64], arp: [45, 52, 57, 62, 64] },
    ],
    stringCutoffHz: 940,
    choirLevel: 0.42,
    harpLevel: 0,
    fluteLevel: 0.7,
    hornLevel: 0.44,
    timpaniLevel: 0,
    noiseLevel: 0,
    choirFormantsHz: [330, 720],
    flutePhrases: [
      [
        { midi: 74, beats: 3, vel: 0.7 },
        { midi: 72, beats: 2, vel: 0.66 },
        { midi: 69, beats: 2.5, vel: 0.62 },
        { midi: 65, beats: 4, vel: 0.55 },
      ],
      [
        { midi: 69, beats: 2.5, vel: 0.66 },
        { midi: 70, beats: 2, vel: 0.68 },
        { midi: 69, beats: 2, vel: 0.62 },
        { midi: 62, beats: 4.5, vel: 0.54 },
      ],
    ],
    hornCalls: [
      [
        { midi: 57, beats: 3.5, vel: 0.64 },
        { midi: 53, beats: 4.5, vel: 0.56 },
      ],
    ],
  },

  'first-age': {
    id: 'first-age',
    keyLabel: 'D Minor (Lament of Beleriand)',
    tempoBpm: 42,
    beatsPerChord: 8,
    progression: [
      { name: 'Dm', bass: 38, pad: [50, 53, 57, 62], arp: [50, 53, 57, 62, 65] },
      { name: 'Bbmaj7', bass: 34, pad: [46, 53, 57, 62], arp: [46, 50, 53, 57, 62] },
      { name: 'Gm6', bass: 43, pad: [50, 52, 58, 62], arp: [50, 55, 58, 62, 64] },
      { name: 'Asus4', bass: 33, pad: [45, 52, 57, 62], arp: [45, 52, 57, 62, 64] },
    ],
    stringCutoffHz: 780,
    choirLevel: 0.38,
    harpLevel: 0,
    fluteLevel: 0.62,
    hornLevel: 0.58,
    timpaniLevel: 0,
    noiseLevel: 0,
    choirFormantsHz: [300, 660],
    flutePhrases: [
      [
        { midi: 69, beats: 3.5, vel: 0.72 },
        { midi: 65, beats: 2.5, vel: 0.66 },
        { midi: 64, beats: 2, vel: 0.6 },
        { midi: 62, beats: 4.5, vel: 0.54 },
      ],
      [
        { midi: 65, beats: 2.5, vel: 0.68 },
        { midi: 67, beats: 2, vel: 0.7 },
        { midi: 65, beats: 2.5, vel: 0.62 },
        { midi: 62, beats: 4, vel: 0.54 },
      ],
    ],
    hornCalls: [
      [
        { midi: 50, beats: 3.5, vel: 0.68 },
        { midi: 53, beats: 2.5, vel: 0.66 },
        { midi: 50, beats: 4.5, vel: 0.54 },
      ],
    ],
  },

  'second-age': {
    id: 'second-age',
    keyLabel: 'E Minor (Lost Númenor)',
    tempoBpm: 44,
    beatsPerChord: 8,
    progression: [
      { name: 'Em', bass: 40, pad: [52, 55, 59, 64], arp: [52, 55, 59, 64, 67] },
      { name: 'Cmaj7', bass: 36, pad: [48, 55, 59, 64], arp: [48, 52, 55, 59, 64] },
      { name: 'Am9', bass: 45, pad: [52, 55, 59, 60], arp: [52, 57, 59, 60, 64] },
      { name: 'Bsus4', bass: 35, pad: [47, 52, 54, 59], arp: [47, 52, 54, 59, 64] },
    ],
    stringCutoffHz: 860,
    choirLevel: 0.36,
    harpLevel: 0,
    fluteLevel: 0.66,
    hornLevel: 0.52,
    timpaniLevel: 0,
    noiseLevel: 0,
    choirFormantsHz: [320, 700],
    flutePhrases: [
      [
        { midi: 71, beats: 3, vel: 0.7 },
        { midi: 67, beats: 2.5, vel: 0.64 },
        { midi: 66, beats: 2, vel: 0.6 },
        { midi: 64, beats: 4.5, vel: 0.54 },
      ],
      [
        { midi: 67, beats: 2.5, vel: 0.66 },
        { midi: 71, beats: 2.5, vel: 0.7 },
        { midi: 69, beats: 2.5, vel: 0.62 },
        { midi: 64, beats: 4, vel: 0.54 },
      ],
    ],
    hornCalls: [
      [
        { midi: 52, beats: 3.5, vel: 0.66 },
        { midi: 55, beats: 2.5, vel: 0.62 },
        { midi: 52, beats: 4.5, vel: 0.52 },
      ],
    ],
  },

  'third-age': {
    id: 'third-age',
    keyLabel: 'C Minor (Twilight & Endurance)',
    tempoBpm: 42,
    beatsPerChord: 8,
    progression: [
      { name: 'Cm(add9)', bass: 36, pad: [48, 51, 55, 62], arp: [48, 51, 55, 60, 62] },
      { name: 'Abmaj7', bass: 32, pad: [48, 51, 55, 56], arp: [44, 48, 51, 55, 60] },
      { name: 'Fm9', bass: 41, pad: [48, 51, 56, 60], arp: [48, 53, 56, 60, 63] },
      { name: 'Gsus4', bass: 43, pad: [50, 55, 60, 62], arp: [43, 50, 55, 60, 62] },
    ],
    stringCutoffHz: 740,
    choirLevel: 0.4,
    harpLevel: 0,
    fluteLevel: 0.64,
    hornLevel: 0.6,
    timpaniLevel: 0,
    noiseLevel: 0,
    choirFormantsHz: [290, 640],
    flutePhrases: [
      [
        { midi: 67, beats: 3, vel: 0.72 },
        { midi: 68, beats: 2, vel: 0.68 },
        { midi: 67, beats: 2, vel: 0.64 },
        { midi: 63, beats: 2.5, vel: 0.6 },
        { midi: 60, beats: 4.5, vel: 0.54 },
      ],
      [
        { midi: 63, beats: 3, vel: 0.66 },
        { midi: 62, beats: 2.5, vel: 0.6 },
        { midi: 60, beats: 4.5, vel: 0.52 },
      ],
    ],
    hornCalls: [
      [
        { midi: 48, beats: 3.5, vel: 0.68 },
        { midi: 51, beats: 2.5, vel: 0.64 },
        { midi: 48, beats: 4.5, vel: 0.52 },
      ],
    ],
  },

  'fourth-age': {
    id: 'fourth-age',
    keyLabel: 'A Minor (Quiet Farewell)',
    tempoBpm: 46,
    beatsPerChord: 8,
    progression: [
      { name: 'Am7', bass: 45, pad: [52, 55, 57, 60], arp: [52, 57, 60, 64, 67] },
      { name: 'Fmaj7', bass: 41, pad: [53, 57, 60, 64], arp: [53, 57, 60, 64, 69] },
      { name: 'Em7', bass: 40, pad: [52, 55, 59, 62], arp: [52, 55, 59, 62, 67] },
      { name: 'Dm9', bass: 38, pad: [53, 57, 60, 64], arp: [50, 53, 57, 60, 64] },
    ],
    stringCutoffHz: 940,
    choirLevel: 0.36,
    harpLevel: 0,
    fluteLevel: 0.72,
    hornLevel: 0.38,
    timpaniLevel: 0,
    noiseLevel: 0,
    choirFormantsHz: [350, 750],
    flutePhrases: [
      [
        { midi: 72, beats: 2.5, vel: 0.72 },
        { midi: 71, beats: 2, vel: 0.66 },
        { midi: 69, beats: 2.5, vel: 0.64 },
        { midi: 64, beats: 4.5, vel: 0.54 },
      ],
      [
        { midi: 69, beats: 2.5, vel: 0.68 },
        { midi: 72, beats: 2.5, vel: 0.7 },
        { midi: 71, beats: 2, vel: 0.62 },
        { midi: 69, beats: 4.5, vel: 0.54 },
      ],
    ],
    hornCalls: [
      [
        { midi: 57, beats: 3.5, vel: 0.62 },
        { midi: 52, beats: 4.5, vel: 0.54 },
      ],
    ],
  },
};

export type ThemeMode = 'dark' | 'light';

export type AgeId =
  | 'timeless-halls'
  | 'years-of-lamps'
  | 'years-of-trees'
  | 'first-age'
  | 'second-age'
  | 'third-age'
  | 'fourth-age';

export type FactionId = 'valar' | 'elves' | 'men' | 'dwarves' | 'hobbits' | 'shadow';

export type MonumentKind =
  | 'harmonic-rings'
  | 'flame-imperishable'
  | 'valar-spire'
  | 'twin-lamps'
  | 'forge-anvil'
  | 'shattered-pillar'
  | 'two-trees'
  | 'star-lake'
  | 'silmaril-gem'
  | 'blighted-tree'
  | 'ice-crown'
  | 'sun-orb'
  | 'hidden-tower'
  | 'iron-citadel'
  | 'crown-silmaril'
  | 'fallen-banner'
  | 'sinking-spire'
  | 'star-island'
  | 'forge-ring'
  | 'elven-arch'
  | 'wave-crest'
  | 'broken-blade'
  | 'river-reed'
  | 'shire-hill'
  | 'horse-standard'
  | 'golden-ring'
  | 'council-ring'
  | 'white-tower'
  | 'dark-spire'
  | 'volcano-peak'
  | 'white-tree'
  | 'white-ship'
  | 'red-book';

export interface AgeAtmospherePalette {
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  accentGlow: string;
}

export interface AgeDefinition {
  id: AgeId;
  order: number;
  name: string;
  shortName: string;
  calendarNote: string;
  spanLabel: string;
  description: string;
  progressRange: [number, number];
  terraceCenter: [number, number, number];
  terraceSize: [number, number];
  terraceStyle:
    | 'celestial'
    | 'lamps'
    | 'trees'
    | 'beleriand'
    | 'numenor'
    | 'middle-earth'
    | 'havens';
  darkPalette: AgeAtmospherePalette;
  lightPalette: AgeAtmospherePalette;
}

export interface TimelineEvent {
  id: string;
  ageId: AgeId;
  title: string;
  displayDate: string;
  valianNote?: string;
  timelineProgress: number;
  localOffset: [number, number, number];
  monumentKind: MonumentKind;
  accentColor: string;
  location: string;
  factions: FactionId[];
  actors: string[];
  summary: string;
  loreDetail: string;
  quote?: {
    text: string;
    attribution: string;
  };
  causedBy?: string[];
  leadsTo?: string[];
  threadIds?: string[];
}

export interface FateThread {
  id: string;
  name: string;
  description: string;
  color: string;
  eventIds: string[];
}

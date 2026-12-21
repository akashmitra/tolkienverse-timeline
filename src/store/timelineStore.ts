import { create } from 'zustand';
import { AGE_BY_ID, getAgeForProgress } from '../data/ages';
import { EVENT_BY_ID, TIMELINE_EVENTS } from '../data/events';
import {
  CHRONICLE_SLIDES,
  COVER_SLIDE_ID,
  SLIDE_BY_ID,
  SLIDE_INDEX_BY_ID,
  ageSlideId,
  formatSlideIdToHash,
  parseHashToSlideId,
} from '../data/slides';
import type { TimelineScaleMode } from '../data/timelineScale';
import type { AgeId, FactionId, ThemeMode } from '../data/types';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getInitialTheme(): ThemeMode {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('arda-theme');
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  }
  return 'light'; // Red Book Illuminated Parchment welcomes first-time readers warmly!
}

const THEME_COLOR: Record<ThemeMode, string> = {
  light: '#f2e8d4',
  dark: '#0b0d14',
};

function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLOR[theme]);
    }
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('arda-theme', theme);
  }
}

function getInitialHintState(): boolean {
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem('arda-chronicle-hint-dismissed') !== '1';
  }
  return true;
}

function getInitialSlideId(): string {
  if (typeof window !== 'undefined' && window.location.hash) {
    const fromHash = parseHashToSlideId(window.location.hash);
    if (fromHash) return fromHash;
  }
  return COVER_SLIDE_ID;
}

function syncHash(slideId: string): void {
  if (typeof window === 'undefined') return;
  const targetHash = formatSlideIdToHash(slideId);
  if (window.location.hash !== targetHash) {
    window.history.replaceState(null, '', targetHash);
  }
}

function deriveStateForSlide(slideId: string): {
  activeSlideId: string;
  activeAgeId: AgeId;
  selectedEventId: string | null;
  timelineProgress: number;
} {
  const slide = SLIDE_BY_ID[slideId] ?? CHRONICLE_SLIDES[0];
  if (slide.kind === 'cover') {
    return {
      activeSlideId: COVER_SLIDE_ID,
      activeAgeId: 'timeless-halls',
      selectedEventId: null,
      timelineProgress: 0,
    };
  }
  if (slide.kind === 'age') {
    const firstEv = slide.events[0];
    return {
      activeSlideId: slide.id,
      activeAgeId: slide.ageId,
      selectedEventId: null,
      timelineProgress: firstEv ? firstEv.timelineProgress : slide.age.progressRange[0],
    };
  }
  return {
    activeSlideId: slide.id,
    activeAgeId: slide.ageId,
    selectedEventId: slide.event.id,
    timelineProgress: slide.event.timelineProgress,
  };
}

export interface TimelineState {
  activeSlideId: string;
  timelineProgress: number;
  activeAgeId: AgeId;
  selectedEventId: string | null;
  hoveredEventId: string | null;
  theme: ThemeMode;
  timelineScale: TimelineScaleMode;
  timeNavZoom: number;
  isTimeNavOpen: boolean;
  visibleThreads: string[];
  activeFactionFilter: FactionId | 'all';
  isSearchOpen: boolean;
  audioEnabled: boolean;
  audioVolume: number;
  showHint: boolean;

  goToSlide: (slideId: string) => void;
  stepSlide: (direction: -1 | 1) => void;
  goToCover: () => void;
  setProgress: (progress: number) => void;
  jumpToAge: (ageId: AgeId, openChapterSlide?: boolean) => void;
  selectEvent: (eventId: string | null) => void;
  stepEvent: (direction: -1 | 1) => void;
  setHoveredEvent: (eventId: string | null) => void;
  setTimelineScale: (mode: TimelineScaleMode) => void;
  toggleTimelineScale: () => void;
  setTimeNavZoom: (zoom: number) => void;
  adjustTimeNavZoom: (delta: number) => void;
  toggleTimeNav: () => void;
  setTimeNavOpen: (open: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleThread: (threadId: string) => void;
  setFactionFilter: (faction: FactionId | 'all') => void;
  clearFilters: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
  toggleAudio: () => void;
  setAudioVolume: (volume: number) => void;
  dismissHint: () => void;
  openHint: () => void;
}

const initialTheme = getInitialTheme();
applyThemeToDom(initialTheme);
const initialDerived = deriveStateForSlide(getInitialSlideId());

export const useTimelineStore = create<TimelineState>((set, get) => ({
  ...initialDerived,
  hoveredEventId: null,
  theme: initialTheme,
  timelineScale: 'grouped',
  timeNavZoom: 2.2,
  isTimeNavOpen: false,
  visibleThreads: ['silmarils', 'rings-of-power'],
  activeFactionFilter: 'all',
  isSearchOpen: false,
  audioEnabled: false,
  audioVolume: 0.45,
  showHint: getInitialHintState(),

  goToSlide: (slideId) => {
    if (!SLIDE_BY_ID[slideId]) return;
    const derived = deriveStateForSlide(slideId);
    syncHash(derived.activeSlideId);
    set(derived);
  },

  stepSlide: (direction) => {
    const currentIndex = SLIDE_INDEX_BY_ID[get().activeSlideId] ?? 0;
    const nextIndex = clamp(currentIndex + direction, 0, CHRONICLE_SLIDES.length - 1);
    const nextSlide = CHRONICLE_SLIDES[nextIndex];
    const derived = deriveStateForSlide(nextSlide.id);
    syncHash(derived.activeSlideId);
    set(derived);
  },

  goToCover: () => {
    const derived = deriveStateForSlide(COVER_SLIDE_ID);
    syncHash(COVER_SLIDE_ID);
    set(derived);
  },

  setProgress: (progress) => {
    const clamped = clamp(progress, 0, 1);
    const activeAge = getAgeForProgress(clamped);
    set({
      timelineProgress: clamped,
      activeAgeId: activeAge.id,
    });
  },

  jumpToAge: (ageId, openChapterSlide = true) => {
    const age = AGE_BY_ID[ageId];
    if (!age) return;
    if (openChapterSlide) {
      const derived = deriveStateForSlide(ageSlideId(ageId));
      syncHash(derived.activeSlideId);
      set(derived);
      return;
    }
    const firstEvent = TIMELINE_EVENTS.find((e) => e.ageId === ageId);
    if (firstEvent) {
      const derived = deriveStateForSlide(firstEvent.id);
      syncHash(derived.activeSlideId);
      set(derived);
    }
  },

  selectEvent: (eventId) => {
    if (!eventId) {
      set({ selectedEventId: null });
      return;
    }
    const ev = EVENT_BY_ID[eventId];
    if (!ev) return;
    const derived = deriveStateForSlide(ev.id);
    syncHash(derived.activeSlideId);
    set(derived);
  },

  stepEvent: (direction) => {
    const { selectedEventId, timelineProgress } = get();
    let currentIndex = selectedEventId
      ? TIMELINE_EVENTS.findIndex((e) => e.id === selectedEventId)
      : -1;

    if (currentIndex === -1) {
      let bestDist = Infinity;
      TIMELINE_EVENTS.forEach((ev, idx) => {
        const d = Math.abs(ev.timelineProgress - timelineProgress);
        if (d < bestDist) {
          bestDist = d;
          currentIndex = idx;
        }
      });
    }

    const nextIndex = clamp(currentIndex + direction, 0, TIMELINE_EVENTS.length - 1);
    const nextEvent = TIMELINE_EVENTS[nextIndex];
    const derived = deriveStateForSlide(nextEvent.id);
    syncHash(derived.activeSlideId);
    set(derived);
  },

  setHoveredEvent: (eventId) => set({ hoveredEventId: eventId }),

  setTimelineScale: (mode) => set({ timelineScale: mode }),

  toggleTimelineScale: () =>
    set({
      timelineScale: get().timelineScale === 'grouped' ? 'proportional' : 'grouped',
    }),

  setTimeNavZoom: (zoom) => set({ timeNavZoom: clamp(zoom, 1, 6) }),

  adjustTimeNavZoom: (delta) =>
    set({ timeNavZoom: clamp(Number((get().timeNavZoom + delta).toFixed(2)), 1, 6) }),

  toggleTimeNav: () => set({ isTimeNavOpen: !get().isTimeNavOpen }),

  setTimeNavOpen: (open) => set({ isTimeNavOpen: open }),

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDom(next);
    set({ theme: next });
  },

  setTheme: (theme) => {
    applyThemeToDom(theme);
    set({ theme });
  },

  toggleThread: (threadId) => {
    const current = get().visibleThreads;
    const exists = current.includes(threadId);
    set({
      visibleThreads: exists
        ? current.filter((id) => id !== threadId)
        : [...current, threadId],
    });
  },

  setFactionFilter: (faction) => set({ activeFactionFilter: faction }),

  clearFilters: () => set({ visibleThreads: [], activeFactionFilter: 'all' }),

  openSearch: () => set({ isSearchOpen: true }),

  closeSearch: () => set({ isSearchOpen: false }),

  toggleSearch: () => set({ isSearchOpen: !get().isSearchOpen }),

  toggleAudio: () => set({ audioEnabled: !get().audioEnabled }),

  setAudioVolume: (volume) => set({ audioVolume: clamp(volume, 0, 1) }),

  dismissHint: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('arda-chronicle-hint-dismissed', '1');
    }
    set({ showHint: false });
  },

  openHint: () => set({ showHint: true }),
}));

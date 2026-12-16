import { create } from 'zustand';
import { AGE_BY_ID, getAgeForProgress } from '../data/ages';
import { EVENT_BY_ID, TIMELINE_EVENTS } from '../data/events';
import type { AgeId, ThemeMode } from '../data/types';
import type { WorldStateMode } from '../data/worldState';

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
  return 'dark';
}

function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('arda-theme', theme);
  }
}

export interface TimelineState {
  timelineProgress: number;
  activeAgeId: AgeId;
  selectedEventId: string | null;
  hoveredEventId: string | null;
  theme: ThemeMode;
  worldStateMode: WorldStateMode;
  zoomLevel: number;
  orbitOffset: { yaw: number; pitch: number };

  setProgress: (progress: number) => void;
  nudgeProgress: (delta: number) => void;
  jumpToAge: (ageId: AgeId) => void;
  selectEvent: (eventId: string | null) => void;
  stepEvent: (direction: -1 | 1) => void;
  setHoveredEvent: (eventId: string | null) => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  toggleWorldStateMode: () => void;
  setWorldStateMode: (mode: WorldStateMode) => void;
  setZoomLevel: (zoom: number) => void;
  adjustZoom: (delta: number) => void;
  setOrbitOffset: (yaw: number, pitch: number) => void;
  resetCameraView: () => void;
}

const initialTheme = getInitialTheme();
applyThemeToDom(initialTheme);

export const useTimelineStore = create<TimelineState>((set, get) => ({
  timelineProgress: TIMELINE_EVENTS[0].timelineProgress,
  activeAgeId: TIMELINE_EVENTS[0].ageId,
  selectedEventId: TIMELINE_EVENTS[0].id,
  hoveredEventId: null,
  theme: initialTheme,
  worldStateMode: 'dynamic',
  zoomLevel: 26,
  orbitOffset: { yaw: 0, pitch: 0 },

  setProgress: (progress) => {
    const clamped = clamp(progress, 0, 1);
    const activeAge = getAgeForProgress(clamped);
    set({
      timelineProgress: clamped,
      activeAgeId: activeAge.id,
    });
  },

  nudgeProgress: (delta) => {
    const next = clamp(get().timelineProgress + delta, 0, 1);
    const activeAge = getAgeForProgress(next);
    set({
      timelineProgress: next,
      activeAgeId: activeAge.id,
    });
  },

  jumpToAge: (ageId) => {
    const age = AGE_BY_ID[ageId];
    if (!age) return;
    const firstEventInAge = TIMELINE_EVENTS.find((e) => e.ageId === ageId);
    const targetProgress = firstEventInAge
      ? firstEventInAge.timelineProgress
      : (age.progressRange[0] + age.progressRange[1]) / 2;
    set({
      timelineProgress: targetProgress,
      activeAgeId: ageId,
      selectedEventId: firstEventInAge ? firstEventInAge.id : null,
    });
  },

  selectEvent: (eventId) => {
    if (!eventId) {
      set({ selectedEventId: null });
      return;
    }
    const ev = EVENT_BY_ID[eventId];
    if (!ev) return;
    set({
      selectedEventId: ev.id,
      timelineProgress: ev.timelineProgress,
      activeAgeId: ev.ageId,
    });
  },

  stepEvent: (direction) => {
    const { selectedEventId, timelineProgress } = get();
    let currentIndex = selectedEventId
      ? TIMELINE_EVENTS.findIndex((e) => e.id === selectedEventId)
      : -1;

    if (currentIndex === -1) {
      // Pick closest event to current progress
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
    set({
      selectedEventId: nextEvent.id,
      timelineProgress: nextEvent.timelineProgress,
      activeAgeId: nextEvent.ageId,
    });
  },

  setHoveredEvent: (eventId) => set({ hoveredEventId: eventId }),

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeToDom(next);
    set({ theme: next });
  },

  setTheme: (theme) => {
    applyThemeToDom(theme);
    set({ theme });
  },

  toggleWorldStateMode: () => {
    const next: WorldStateMode =
      get().worldStateMode === 'dynamic' ? 'golden-age' : 'dynamic';
    set({ worldStateMode: next });
  },

  setWorldStateMode: (mode) => set({ worldStateMode: mode }),

  setZoomLevel: (zoom) => set({ zoomLevel: clamp(zoom, 15, 52) }),

  adjustZoom: (delta) => set({ zoomLevel: clamp(get().zoomLevel + delta, 15, 52) }),

  setOrbitOffset: (yaw, pitch) =>
    set({
      orbitOffset: {
        yaw: clamp(yaw, -0.55, 0.55),
        pitch: clamp(pitch, -0.25, 0.3),
      },
    }),

  resetCameraView: () =>
    set({
      zoomLevel: 26,
      orbitOffset: { yaw: 0, pitch: 0 },
    }),
}));

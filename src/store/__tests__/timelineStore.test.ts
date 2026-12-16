import { beforeEach, describe, expect, it } from 'vitest';
import { TIMELINE_EVENTS } from '../../data/events';
import { useTimelineStore } from '../timelineStore';

describe('Timeline Zustand Store', () => {
  beforeEach(() => {
    useTimelineStore.setState({
      timelineProgress: TIMELINE_EVENTS[0].timelineProgress,
      activeAgeId: TIMELINE_EVENTS[0].ageId,
      selectedEventId: TIMELINE_EVENTS[0].id,
      hoveredEventId: null,
      theme: 'dark',
      zoomLevel: 26,
      orbitOffset: { yaw: 0, pitch: 0 },
    });
  });

  it('clamps progress and updates activeAgeId automatically', () => {
    const store = useTimelineStore.getState();
    store.setProgress(1.5);
    expect(useTimelineStore.getState().timelineProgress).toBe(1);
    expect(useTimelineStore.getState().activeAgeId).toBe('fourth-age');

    store.setProgress(-0.2);
    expect(useTimelineStore.getState().timelineProgress).toBe(0);
    expect(useTimelineStore.getState().activeAgeId).toBe('timeless-halls');
  });

  it('jumps to an Age and selects its opening milestone', () => {
    useTimelineStore.getState().jumpToAge('second-age');
    const state = useTimelineStore.getState();
    expect(state.activeAgeId).toBe('second-age');
    expect(state.selectedEventId).toBe('founding-of-numenor');
  });

  it('steps forward and backward through milestones cleanly', () => {
    const store = useTimelineStore.getState();
    store.stepEvent(1);
    expect(useTimelineStore.getState().selectedEventId).toBe(TIMELINE_EVENTS[1].id);
    store.stepEvent(-1);
    expect(useTimelineStore.getState().selectedEventId).toBe(TIMELINE_EVENTS[0].id);
    // Clamps at start
    store.stepEvent(-1);
    expect(useTimelineStore.getState().selectedEventId).toBe(TIMELINE_EVENTS[0].id);
  });

  it('toggles between dark (Obsidian) and light (Parchment) themes', () => {
    expect(useTimelineStore.getState().theme).toBe('dark');
    useTimelineStore.getState().toggleTheme();
    expect(useTimelineStore.getState().theme).toBe('light');
    useTimelineStore.getState().toggleTheme();
    expect(useTimelineStore.getState().theme).toBe('dark');
  });

  it('toggles worldStateMode between dynamic and golden-age', () => {
    expect(useTimelineStore.getState().worldStateMode).toBe('dynamic');
    useTimelineStore.getState().toggleWorldStateMode();
    expect(useTimelineStore.getState().worldStateMode).toBe('golden-age');
    useTimelineStore.getState().toggleWorldStateMode();
    expect(useTimelineStore.getState().worldStateMode).toBe('dynamic');
  });

  it('manages Threads of Fate, faction filters, and search modal state', () => {
    const store = useTimelineStore.getState();
    store.clearFilters();
    expect(useTimelineStore.getState().visibleThreads).toEqual([]);
    expect(useTimelineStore.getState().activeFactionFilter).toBe('all');

    store.toggleThread('narsil-anduril');
    expect(useTimelineStore.getState().visibleThreads).toContain('narsil-anduril');
    store.toggleThread('narsil-anduril');
    expect(useTimelineStore.getState().visibleThreads).not.toContain('narsil-anduril');

    store.setFactionFilter('elves');
    expect(useTimelineStore.getState().activeFactionFilter).toBe('elves');

    store.openSearch();
    expect(useTimelineStore.getState().isSearchOpen).toBe(true);
    store.closeSearch();
    expect(useTimelineStore.getState().isSearchOpen).toBe(false);
  });

  it('manages audio toggle, clamped volume, and onboarding hint state', () => {
    const store = useTimelineStore.getState();
    expect(store.audioEnabled).toBe(false);
    store.toggleAudio();
    expect(useTimelineStore.getState().audioEnabled).toBe(true);

    store.setAudioVolume(1.8);
    expect(useTimelineStore.getState().audioVolume).toBe(1);
    store.setAudioVolume(-0.5);
    expect(useTimelineStore.getState().audioVolume).toBe(0);

    store.dismissHint();
    expect(useTimelineStore.getState().showHint).toBe(false);
    store.openHint();
    expect(useTimelineStore.getState().showHint).toBe(true);
  });
});

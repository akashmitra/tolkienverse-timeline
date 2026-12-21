import { beforeEach, describe, expect, it } from 'vitest';
import { TIMELINE_EVENTS } from '../../data/events';
import { CHRONICLE_SLIDES, COVER_SLIDE_ID, ageSlideId } from '../../data/slides';
import { useTimelineStore } from '../timelineStore';

describe('Timeline Zustand Store', () => {
  beforeEach(() => {
    useTimelineStore.setState({
      activeSlideId: COVER_SLIDE_ID,
      timelineProgress: 0,
      activeAgeId: 'timeless-halls',
      selectedEventId: null,
      hoveredEventId: null,
      theme: 'light',
      timelineScale: 'grouped',
      timeNavZoom: 2.2,
      isTimeNavOpen: false,
    });
  });

  it('steps forward and backward through the full 42-slide deck', () => {
    const store = useTimelineStore.getState();
    store.stepSlide(1);
    expect(useTimelineStore.getState().activeSlideId).toBe(ageSlideId('timeless-halls'));

    store.stepSlide(1);
    expect(useTimelineStore.getState().activeSlideId).toBe(TIMELINE_EVENTS[0].id);
    expect(useTimelineStore.getState().selectedEventId).toBe(TIMELINE_EVENTS[0].id);

    store.stepSlide(-1);
    store.stepSlide(-1);
    expect(useTimelineStore.getState().activeSlideId).toBe(COVER_SLIDE_ID);
    // Clamps at cover
    store.stepSlide(-1);
    expect(useTimelineStore.getState().activeSlideId).toBe(COVER_SLIDE_ID);

    // Jump to end and verify clamp
    store.goToSlide(CHRONICLE_SLIDES[CHRONICLE_SLIDES.length - 1].id);
    store.stepSlide(1);
    expect(useTimelineStore.getState().activeSlideId).toBe(
      CHRONICLE_SLIDES[CHRONICLE_SLIDES.length - 1].id,
    );
  });

  it('jumps to an Age chapter slide or its opening milestone', () => {
    useTimelineStore.getState().jumpToAge('second-age', true);
    expect(useTimelineStore.getState().activeSlideId).toBe(ageSlideId('second-age'));
    expect(useTimelineStore.getState().activeAgeId).toBe('second-age');
    expect(useTimelineStore.getState().selectedEventId).toBeNull();

    useTimelineStore.getState().jumpToAge('second-age', false);
    expect(useTimelineStore.getState().selectedEventId).toBe('founding-of-numenor');
    expect(useTimelineStore.getState().activeSlideId).toBe('founding-of-numenor');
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

  it('toggles between light (Parchment) and dark (Obsidian) themes', () => {
    expect(useTimelineStore.getState().theme).toBe('light');
    useTimelineStore.getState().toggleTheme();
    expect(useTimelineStore.getState().theme).toBe('dark');
    useTimelineStore.getState().toggleTheme();
    expect(useTimelineStore.getState().theme).toBe('light');
  });

  it('toggles timeline scale mode and clamps TimeNav zoom', () => {
    const store = useTimelineStore.getState();
    expect(store.timelineScale).toBe('grouped');
    store.toggleTimelineScale();
    expect(useTimelineStore.getState().timelineScale).toBe('proportional');
    store.setTimeNavZoom(12);
    expect(useTimelineStore.getState().timeNavZoom).toBe(6);
    store.adjustTimeNavZoom(-10);
    expect(useTimelineStore.getState().timeNavZoom).toBe(1);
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

  it('starts TimeNav collapsed and keeps open state when selecting events', () => {
    const store = useTimelineStore.getState();
    expect(store.isTimeNavOpen).toBe(false);

    store.toggleTimeNav();
    expect(useTimelineStore.getState().isTimeNavOpen).toBe(true);

    store.selectEvent('council-of-elrond');
    expect(useTimelineStore.getState().isTimeNavOpen).toBe(true);
    expect(useTimelineStore.getState().selectedEventId).toBe('council-of-elrond');

    store.setTimeNavOpen(false);
    expect(useTimelineStore.getState().isTimeNavOpen).toBe(false);
  });
});

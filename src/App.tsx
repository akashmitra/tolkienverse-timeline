import { useEffect } from 'react';
import { ambientEngine } from './audio/AmbientEngine';
import { ExplorationBar } from './components/ExplorationBar';
import { LoreDrawer } from './components/LoreDrawer';
import { OnboardingHint } from './components/OnboardingHint';
import { SearchModal } from './components/SearchModal';
import { TimelineScrubber } from './components/TimelineScrubber';
import { TopBar } from './components/TopBar';
import { WorldCanvas } from './scene/WorldCanvas';
import { useTimelineStore } from './store/timelineStore';
import './styles/themes.css';
import './styles/hud.css';

export function App() {
  const stepEvent = useTimelineStore((s) => s.stepEvent);
  const selectEvent = useTimelineStore((s) => s.selectEvent);
  const openSearch = useTimelineStore((s) => s.openSearch);
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const audioEnabled = useTimelineStore((s) => s.audioEnabled);
  const audioVolume = useTimelineStore((s) => s.audioVolume);

  useEffect(() => {
    ambientEngine.setEnabled(audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    ambientEngine.setVolume(audioVolume);
  }, [audioVolume]);

  useEffect(() => {
    ambientEngine.setAge(activeAgeId);
  }, [activeAgeId]);

  useEffect(() => {
    return () => {
      ambientEngine.dispose();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const inInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
        return;
      }

      if (inInput) return;

      if (e.key === '/') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepEvent(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEvent(-1);
      } else if (e.key === 'Escape') {
        const { isSearchOpen, closeSearch, showHint, dismissHint } =
          useTimelineStore.getState();
        if (isSearchOpen) closeSearch();
        else if (showHint) dismissHint();
        else selectEvent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stepEvent, selectEvent, openSearch]);

  return (
    <main className="hud-root">
      <WorldCanvas />
      <TopBar />
      <ExplorationBar />
      <LoreDrawer />
      <OnboardingHint />
      <TimelineScrubber />
      <SearchModal />
    </main>
  );
}

export default App;

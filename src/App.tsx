import { useEffect } from 'react';
import { ambientEngine } from './audio/AmbientEngine';
import { ChronicleStage } from './components/ChronicleStage';
import { OnboardingHint } from './components/OnboardingHint';
import { SearchModal } from './components/SearchModal';
import { TimeNav } from './components/TimeNav';
import { TopBar } from './components/TopBar';
import { parseHashToSlideId } from './data/slides';
import { useTimelineStore } from './store/timelineStore';
import './styles/themes.css';
import './styles/chronicle.css';

export function App() {
  const stepSlide = useTimelineStore((s) => s.stepSlide);
  const goToSlide = useTimelineStore((s) => s.goToSlide);
  const openSearch = useTimelineStore((s) => s.openSearch);
  const toggleTimeNav = useTimelineStore((s) => s.toggleTimeNav);
  const isTimeNavOpen = useTimelineStore((s) => s.isTimeNavOpen);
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
    const handleHashChange = () => {
      const target = parseHashToSlideId(window.location.hash);
      if (target) goToSlide(target);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [goToSlide]);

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
      } else if (
        e.key.toLowerCase() === 't' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        toggleTimeNav();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepSlide(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSlide(-1);
      } else if (e.key === 'Escape') {
        const { isSearchOpen, closeSearch, showHint, dismissHint } =
          useTimelineStore.getState();
        if (isSearchOpen) closeSearch();
        else if (showHint) dismissHint();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stepSlide, openSearch, toggleTimeNav]);

  return (
    <main
      className="chronicle-shell"
      data-timenav={isTimeNavOpen ? 'open' : 'closed'}
    >
      <TopBar />
      <OnboardingHint />
      <ChronicleStage />
      <TimeNav />
      <SearchModal />
    </main>
  );
}

export default App;

import { useEffect } from 'react';
import { LoreDrawer } from './components/LoreDrawer';
import { TimelineScrubber } from './components/TimelineScrubber';
import { TopBar } from './components/TopBar';
import { WorldCanvas } from './scene/WorldCanvas';
import { useTimelineStore } from './store/timelineStore';
import './styles/themes.css';
import './styles/hud.css';

export function App() {
  const stepEvent = useTimelineStore((s) => s.stepEvent);
  const selectEvent = useTimelineStore((s) => s.selectEvent);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepEvent(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepEvent(-1);
      } else if (e.key === 'Escape') {
        selectEvent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stepEvent, selectEvent]);

  return (
    <main className="hud-root">
      <WorldCanvas />
      <TopBar />
      <LoreDrawer />
      <TimelineScrubber />
    </main>
  );
}

export default App;

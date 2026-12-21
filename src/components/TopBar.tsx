import {
  Compass,
  HelpCircle,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AGES, AGE_BY_ID } from '../data/ages';
import { COVER_SLIDE_ID } from '../data/slides';
import { useTimelineStore } from '../store/timelineStore';

export function TopBar() {
  const activeSlideId = useTimelineStore((s) => s.activeSlideId);
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const theme = useTimelineStore((s) => s.theme);
  const audioEnabled = useTimelineStore((s) => s.audioEnabled);
  const audioVolume = useTimelineStore((s) => s.audioVolume);

  const goToCover = useTimelineStore((s) => s.goToCover);
  const jumpToAge = useTimelineStore((s) => s.jumpToAge);
  const toggleTheme = useTimelineStore((s) => s.toggleTheme);
  const openSearch = useTimelineStore((s) => s.openSearch);
  const toggleAudio = useTimelineStore((s) => s.toggleAudio);
  const setAudioVolume = useTimelineStore((s) => s.setAudioVolume);
  const openHint = useTimelineStore((s) => s.openHint);

  const activeAge = AGE_BY_ID[activeAgeId];
  const isCover = activeSlideId === COVER_SLIDE_ID;

  return (
    <header className="topbar" role="banner">
      <button
        type="button"
        className="brand-block brand-btn"
        onClick={goToCover}
        title="Return to Arda Chronicles Cover"
      >
        <h1 className="brand-title">
          <Compass size={15} className="brand-icon" />
          <span>Arda Chronicles</span>
        </h1>
        <div className="brand-subtitle">
          <span>{isCover ? 'Illustrated Chronicle' : activeAge.name}</span>
          <span>·</span>
          <span className="brand-span">{isCover ? 'Seven Ages' : activeAge.spanLabel}</span>
        </div>
      </button>

      <nav className="age-tabs" aria-label="Ages of Arda">
        {AGES.map((age) => {
          const isActive = !isCover && age.id === activeAgeId;
          return (
            <button
              key={age.id}
              type="button"
              className={`age-tab ${isActive ? 'active' : ''}`}
              onClick={() => jumpToAge(age.id, true)}
              title={`${age.name} (${age.spanLabel})`}
            >
              {age.shortName}
            </button>
          );
        })}
      </nav>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={openSearch}
          title="Search milestones, figures, and places (Ctrl+K or /)"
          aria-label="Open lore search"
        >
          <Search size={14} />
          <span className="btn-label-desktop">Search</span>
        </button>

        <div className="audio-control">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleAudio}
            title={audioEnabled ? 'Mute ambient soundscape' : 'Enable procedural Age soundscape'}
            aria-label={audioEnabled ? 'Mute ambient soundscape' : 'Enable ambient soundscape'}
            style={{
              borderColor: audioEnabled ? 'var(--border-strong)' : undefined,
              color: audioEnabled ? 'var(--accent-primary)' : undefined,
            }}
          >
            {audioEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
          {audioEnabled && (
            <div className="audio-popover">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioVolume}
                onChange={(e) => setAudioVolume(Number.parseFloat(e.target.value))}
                className="audio-slider"
                aria-label="Ambient volume"
                title={`Ambient volume: ${Math.round(audioVolume * 100)}%`}
              />
              <span className="audio-pct">{Math.round(audioVolume * 100)}%</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={openHint}
          title="Navigation & artwork guide"
          aria-label="Open navigation guide"
        >
          <HelpCircle size={14} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={
            theme === 'dark'
              ? 'Switch to Red Book Parchment (Light Mode)'
              : 'Switch to Obsidian & Gold (Dark Mode)'
          }
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          <span className="btn-label-desktop">
            {theme === 'dark' ? 'Parchment' : 'Obsidian'}
          </span>
        </button>
      </div>
    </header>
  );
}

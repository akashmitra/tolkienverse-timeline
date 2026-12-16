import {
  Compass,
  Flame,
  HelpCircle,
  Moon,
  RotateCcw,
  Search,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AGES, AGE_BY_ID } from '../data/ages';
import { useTimelineStore } from '../store/timelineStore';

export function TopBar() {
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const theme = useTimelineStore((s) => s.theme);
  const worldStateMode = useTimelineStore((s) => s.worldStateMode);
  const audioEnabled = useTimelineStore((s) => s.audioEnabled);
  const audioVolume = useTimelineStore((s) => s.audioVolume);
  const jumpToAge = useTimelineStore((s) => s.jumpToAge);
  const toggleTheme = useTimelineStore((s) => s.toggleTheme);
  const toggleWorldStateMode = useTimelineStore((s) => s.toggleWorldStateMode);
  const openSearch = useTimelineStore((s) => s.openSearch);
  const toggleAudio = useTimelineStore((s) => s.toggleAudio);
  const setAudioVolume = useTimelineStore((s) => s.setAudioVolume);
  const openHint = useTimelineStore((s) => s.openHint);
  const adjustZoom = useTimelineStore((s) => s.adjustZoom);
  const resetCameraView = useTimelineStore((s) => s.resetCameraView);

  const activeAge = AGE_BY_ID[activeAgeId];

  return (
    <header className="topbar hud-panel">
      <div className="brand-block">
        <h1 className="brand-title">
          <Compass size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Arda Chronicles
        </h1>
        <div className="brand-subtitle">
          <span>{activeAge.name}</span>
          <span>·</span>
          <span style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>
            {activeAge.spanLabel}
          </span>
        </div>
      </div>

      <nav className="age-tabs" aria-label="Ages of Arda">
        {AGES.map((age) => (
          <button
            key={age.id}
            type="button"
            className={`age-tab ${age.id === activeAgeId ? 'active' : ''}`}
            onClick={() => jumpToAge(age.id)}
            title={`${age.name} (${age.spanLabel})`}
          >
            {age.shortName}
          </button>
        ))}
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
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleWorldStateMode}
          title={
            worldStateMode === 'dynamic'
              ? 'World State: Dynamic Cataclysms (click to view Unmarred Arda)'
              : 'World State: Unmarred Golden Age (click to restore Dynamic Cataclysms)'
          }
          aria-label="Toggle world state mode"
          style={{
            borderColor:
              worldStateMode === 'golden-age' ? 'var(--border-strong)' : undefined,
            color:
              worldStateMode === 'golden-age' ? 'var(--accent-primary)' : undefined,
          }}
        >
          {worldStateMode === 'dynamic' ? <Flame size={14} /> : <Sparkles size={14} />}
          <span>{worldStateMode === 'dynamic' ? 'Dynamic' : 'Unmarred'}</span>
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => adjustZoom(-4)}
          title="Zoom out"
          aria-label="Zoom out"
        >
          <ZoomOut size={14} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => adjustZoom(4)}
          title="Zoom in"
          aria-label="Zoom in"
        >
          <ZoomIn size={14} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={resetCameraView}
          title="Reset isometric angle (or double-click canvas)"
          aria-label="Reset camera angle"
        >
          <RotateCcw size={14} />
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
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', minWidth: 28 }}>
                {Math.round(audioVolume * 100)}%
              </span>
            </div>
          )}
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={openHint}
          title="Navigation & controls guide"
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
          <span>{theme === 'dark' ? 'Parchment' : 'Obsidian'}</span>
        </button>
      </div>
    </header>
  );
}

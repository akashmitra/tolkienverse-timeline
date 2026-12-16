import { Compass, Moon, RotateCcw, Sun, ZoomIn, ZoomOut } from 'lucide-react';
import { AGES, AGE_BY_ID } from '../data/ages';
import { useTimelineStore } from '../store/timelineStore';

export function TopBar() {
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const theme = useTimelineStore((s) => s.theme);
  const jumpToAge = useTimelineStore((s) => s.jumpToAge);
  const toggleTheme = useTimelineStore((s) => s.toggleTheme);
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

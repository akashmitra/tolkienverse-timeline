import { useState } from 'react';
import { ChevronDown, ChevronUp, GitBranch, Search, Shield, X } from 'lucide-react';
import { FATE_THREADS } from '../data/threads';
import type { FactionId } from '../data/types';
import { useTimelineStore } from '../store/timelineStore';

const FACTIONS: { id: FactionId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Peoples' },
  { id: 'valar', label: 'Valar' },
  { id: 'elves', label: 'Elves' },
  { id: 'men', label: 'Men' },
  { id: 'dwarves', label: 'Dwarves' },
  { id: 'hobbits', label: 'Hobbits' },
  { id: 'shadow', label: 'Shadow' },
];

export function ExplorationBar() {
  const [collapsed, setCollapsed] = useState(false);

  const visibleThreads = useTimelineStore((s) => s.visibleThreads);
  const activeFactionFilter = useTimelineStore((s) => s.activeFactionFilter);
  const toggleThread = useTimelineStore((s) => s.toggleThread);
  const setFactionFilter = useTimelineStore((s) => s.setFactionFilter);
  const clearFilters = useTimelineStore((s) => s.clearFilters);
  const openSearch = useTimelineStore((s) => s.openSearch);

  const hasActiveFilter = visibleThreads.length > 0 || activeFactionFilter !== 'all';

  return (
    <aside className="exploration-bar hud-panel" aria-label="Threads and Faction Filters">
      <div className="exploration-header">
        <button
          type="button"
          className="search-trigger-btn"
          onClick={openSearch}
          title="Search milestones, characters, and locations (Ctrl+K or /)"
        >
          <Search size={13} />
          <span>Search lore…</span>
          <kbd className="kbd-hint">Ctrl K</kbd>
        </button>

        <button
          type="button"
          className="icon-btn"
          style={{ height: 28, padding: '0 7px' }}
          onClick={() => setCollapsed((v) => !v)}
          title={collapsed ? 'Expand Threads & Factions' : 'Collapse panel'}
          aria-label={collapsed ? 'Expand Threads & Factions' : 'Collapse panel'}
        >
          {collapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
        </button>
      </div>

      {!collapsed && (
        <div className="exploration-body">
          <div className="exploration-group">
            <div className="exploration-label">
              <GitBranch size={11} />
              <span>Threads of Fate</span>
              {hasActiveFilter && (
                <button
                  type="button"
                  className="clear-link-btn"
                  onClick={clearFilters}
                  title="Clear threads & faction filters"
                >
                  <X size={10} />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <div className="pill-row">
              {FATE_THREADS.map((thread) => {
                const active = visibleThreads.includes(thread.id);
                return (
                  <button
                    key={thread.id}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    onClick={() => toggleThread(thread.id)}
                    title={thread.description}
                  >
                    <span
                      className="thread-dot"
                      style={{
                        backgroundColor: thread.color,
                        boxShadow: active ? `0 0 8px ${thread.color}` : 'none',
                      }}
                    />
                    <span>{thread.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="exploration-group">
            <div className="exploration-label">
              <Shield size={11} />
              <span>Peoples & Factions</span>
            </div>
            <div className="pill-row">
              {FACTIONS.map((f) => {
                const active = activeFactionFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    onClick={() => setFactionFilter(f.id)}
                  >
                    <span>{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

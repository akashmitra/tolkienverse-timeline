import { useEffect, useMemo, useRef, useState } from 'react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { searchTimelineEvents } from '../data/search';
import { useTimelineStore } from '../store/timelineStore';

export function SearchModal() {
  const isSearchOpen = useTimelineStore((s) => s.isSearchOpen);
  const closeSearch = useTimelineStore((s) => s.closeSearch);
  const selectEvent = useTimelineStore((s) => s.selectEvent);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchTimelineEvents(query, 12), [query]);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (activeIndex >= results.length) {
      setActiveIndex(Math.max(0, results.length - 1));
    }
  }, [results.length, activeIndex]);

  if (!isSearchOpen) return null;

  const commitSelection = (eventId: string) => {
    selectEvent(eventId);
    closeSearch();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => Math.min(results.length - 1, idx + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) => Math.max(0, idx - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      commitSelection(results[activeIndex].event.id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
    }
  };

  return (
    <div
      className="search-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Search Tolkien Lore"
      onClick={closeSearch}
    >
      <div
        className="search-modal hud-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-input-row">
          <Search size={16} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search events, figures (Fëanor, Aragorn, Sauron), or places..."
            aria-label="Search milestones, characters, or locations"
          />
          <button
            type="button"
            className="icon-btn"
            style={{ width: 28, height: 28, padding: 0 }}
            onClick={closeSearch}
            aria-label="Close search"
          >
            <X size={14} />
          </button>
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <div className="search-empty">
              No chronicle entries matched “{query}”.
            </div>
          ) : (
            results.map((item, idx) => (
              <button
                key={item.event.id}
                type="button"
                className={`search-result-row ${idx === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => commitSelection(item.event.id)}
              >
                <div className="search-result-main">
                  <div className="search-result-title">{item.event.title}</div>
                  <div className="search-result-meta">
                    <span>{item.ageName}</span>
                    <span>·</span>
                    <span>{item.event.displayDate}</span>
                    <span>·</span>
                    <span>{item.matchedIn}</span>
                  </div>
                </div>
                {idx === activeIndex && (
                  <CornerDownLeft size={13} style={{ color: 'var(--accent-primary)' }} />
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

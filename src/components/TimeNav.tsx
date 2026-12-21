import {
  ChevronDown,
  ChevronUp,
  GitBranch,
  Home,
  Image as ImageIcon,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Shield,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AGE_BY_ID } from '../data/ages';
import { getArtworkCounts, getEventArtwork } from '../data/artwork';
import { EVENT_BY_ID, TIMELINE_EVENTS } from '../data/events';
import { CHRONICLE_SLIDES, COVER_SLIDE_ID, SLIDE_INDEX_BY_ID, ageSlideId } from '../data/slides';
import { FATE_THREADS } from '../data/threads';
import { getAgeBandLayout, getEventPositionPct, getPositionedEvents } from '../data/timelineScale';
import type { FactionId } from '../data/types';
import { useTimelineStore } from '../store/timelineStore';
import { ChronicleEmblem } from './ChronicleEmblem';

const FACTIONS: { id: FactionId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Peoples' },
  { id: 'valar', label: 'Valar' },
  { id: 'elves', label: 'Elves' },
  { id: 'men', label: 'Men' },
  { id: 'dwarves', label: 'Dwarves' },
  { id: 'hobbits', label: 'Hobbits' },
  { id: 'shadow', label: 'Shadow' },
];

export function TimeNav() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeSlideId = useTimelineStore((s) => s.activeSlideId);
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const selectedEventId = useTimelineStore((s) => s.selectedEventId);
  const hoveredEventId = useTimelineStore((s) => s.hoveredEventId);
  const timelineScale = useTimelineStore((s) => s.timelineScale);
  const timeNavZoom = useTimelineStore((s) => s.timeNavZoom);
  const isTimeNavOpen = useTimelineStore((s) => s.isTimeNavOpen);
  const visibleThreads = useTimelineStore((s) => s.visibleThreads);
  const activeFactionFilter = useTimelineStore((s) => s.activeFactionFilter);

  const goToCover = useTimelineStore((s) => s.goToCover);
  const goToSlide = useTimelineStore((s) => s.goToSlide);
  const selectEvent = useTimelineStore((s) => s.selectEvent);
  const setHoveredEvent = useTimelineStore((s) => s.setHoveredEvent);
  const setTimelineScale = useTimelineStore((s) => s.setTimelineScale);
  const adjustTimeNavZoom = useTimelineStore((s) => s.adjustTimeNavZoom);
  const setTimeNavZoom = useTimelineStore((s) => s.setTimeNavZoom);
  const toggleTimeNav = useTimelineStore((s) => s.toggleTimeNav);
  const toggleThread = useTimelineStore((s) => s.toggleThread);
  const setFactionFilter = useTimelineStore((s) => s.setFactionFilter);
  const clearFilters = useTimelineStore((s) => s.clearFilters);

  const ageBands = useMemo(() => getAgeBandLayout(timelineScale), [timelineScale]);
  const positionedEvents = useMemo(
    () => getPositionedEvents(timelineScale),
    [timelineScale],
  );
  const positionById = useMemo(() => {
    const map = new Map<string, { pct: number; row: 0 | 1 | 2 }>();
    for (const item of positionedEvents) {
      map.set(item.eventId, { pct: item.pct, row: item.row });
    }
    return map;
  }, [positionedEvents]);

  const artworkCounts = useMemo(() => getArtworkCounts(), []);
  const slideIndex = SLIDE_INDEX_BY_ID[activeSlideId] ?? 0;

  // Determine playhead horizontal percent
  const playheadPct = useMemo(() => {
    if (selectedEventId) {
      return getEventPositionPct(selectedEventId, timelineScale);
    }
    if (activeSlideId === COVER_SLIDE_ID) return 0;
    const band = ageBands.find((b) => b.ageId === activeAgeId);
    return band ? band.leftPct : 0;
  }, [selectedEventId, activeSlideId, activeAgeId, ageBands, timelineScale]);

  // Smoothly auto-center the active milestone inside the scrollable TimeNav viewport
  useEffect(() => {
    if (!isTimeNavOpen) return;
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!scroller || !track) return;
    const targetX = (playheadPct / 100) * track.offsetWidth;
    const nextScrollLeft = targetX - scroller.clientWidth / 2;
    scroller.scrollTo({
      left: Math.max(0, nextScrollLeft),
      behavior: 'smooth',
    });
  }, [playheadPct, timeNavZoom, timelineScale, isTimeNavOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: scroller.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || !scrollerRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 4) dragState.current.moved = true;
    scrollerRef.current.scrollLeft = dragState.current.scrollLeft - dx;
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  const activeFilterCount =
    visibleThreads.length + (activeFactionFilter !== 'all' ? 1 : 0);
  const activeAgeAccent = AGE_BY_ID[activeAgeId].darkPalette.accentGlow;

  return (
    <section
      className={`timenav-dock ${isTimeNavOpen ? 'open' : 'collapsed'}`}
      aria-label="Chronology Time Navigator"
    >
      {/* Subtle 2px progress hairline keeping chronology orientation when collapsed */}
      <div
        className="timenav-progress-hairline"
        aria-hidden="true"
        style={{ ['--hairline-accent' as string]: activeAgeAccent }}
      >
        <span
          className="timenav-progress-fill"
          style={{ width: `${playheadPct}%` }}
        />
        <span
          className="timenav-progress-dot"
          style={{ left: `${playheadPct}%` }}
        />
      </div>

      <div className="timenav-toolbar">
        <div className="timenav-toolbar-left">
          <button
            type="button"
            className={`tn-btn tn-toggle-btn ${isTimeNavOpen ? 'active' : ''}`}
            onClick={toggleTimeNav}
            aria-expanded={isTimeNavOpen}
            aria-controls="timenav-panel"
            title={isTimeNavOpen ? 'Collapse timeline (T)' : 'Open timeline (T)'}
          >
            {isTimeNavOpen ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            <span className="tn-toggle-label">
              {isTimeNavOpen ? 'Hide Timeline' : 'Timeline'}
            </span>
          </button>

          <button
            type="button"
            className={`tn-btn ${activeSlideId === COVER_SLIDE_ID ? 'active' : ''}`}
            onClick={goToCover}
            title="Return to Cover Frontispiece"
          >
            <Home size={12} />
            <span>Cover</span>
          </button>

          {isTimeNavOpen && (
            <>
              <div className="tn-segmented" role="group" aria-label="Timeline scale">
                <button
                  type="button"
                  className={`tn-seg-btn ${timelineScale === 'grouped' ? 'active' : ''}`}
                  onClick={() => setTimelineScale('grouped')}
                  title="Evenly spaced milestones grouped by Age (easiest to read)"
                >
                  Grouped
                </button>
                <button
                  type="button"
                  className={`tn-seg-btn ${timelineScale === 'proportional' ? 'active' : ''}`}
                  onClick={() => setTimelineScale('proportional')}
                  title="Proportional Sun-Year duration scale (zoom in for Third Age climax)"
                >
                  Proportional
                </button>
              </div>

              <button
                type="button"
                className={`tn-btn ${filtersOpen ? 'active' : ''}`}
                onClick={() => setFiltersOpen((v) => !v)}
                title="Filter by Peoples & toggle Threads of Fate arcs"
              >
                <GitBranch size={12} />
                <span>Threads & Peoples</span>
                {activeFilterCount > 0 && (
                  <span className="tn-count-badge">{activeFilterCount}</span>
                )}
              </button>
            </>
          )}
        </div>

        <div className="timenav-toolbar-center">
          <span className="tn-slide-counter">
            {slideIndex + 1} / {CHRONICLE_SLIDES.length}
          </span>
          <span className="tn-divider">·</span>
          <span className="tn-active-readout">
            {hoveredEventId
              ? `${EVENT_BY_ID[hoveredEventId]?.displayDate} — ${EVENT_BY_ID[hoveredEventId]?.title}`
              : selectedEventId
                ? `${EVENT_BY_ID[selectedEventId]?.displayDate} — ${EVENT_BY_ID[selectedEventId]?.title}`
                : activeSlideId === COVER_SLIDE_ID
                  ? 'Arda Chronicles — Cover'
                  : AGE_BY_ID[activeAgeId].name}
          </span>
        </div>

        <div className="timenav-toolbar-right">
          <span
            className="tn-art-progress"
            title="Generated illustrations detected in src/assets/images/ (see docs/IMAGE_PROMPTS.md)"
          >
            <ImageIcon size={12} />
            <span>{artworkCounts.total} / 42</span>
          </span>

          {isTimeNavOpen && (
            <div className="tn-zoom-group" role="group" aria-label="TimeNav zoom">
              <button
                type="button"
                className="tn-icon-btn"
                onClick={() => adjustTimeNavZoom(-0.5)}
                title="Zoom out timeline track"
                aria-label="Zoom out timeline track"
              >
                <Minus size={13} />
              </button>
              <span className="tn-zoom-label">{timeNavZoom.toFixed(1)}×</span>
              <button
                type="button"
                className="tn-icon-btn"
                onClick={() => adjustTimeNavZoom(0.5)}
                title="Zoom in timeline track"
                aria-label="Zoom in timeline track"
              >
                <Plus size={13} />
              </button>
              <button
                type="button"
                className="tn-icon-btn"
                onClick={() => setTimeNavZoom(1)}
                title="Fit entire chronicle width"
                aria-label="Fit entire chronicle width"
              >
                <RotateCcw size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {isTimeNavOpen && filtersOpen && (
        <div className="timenav-filter-popover">
          <div className="filter-pop-group">
            <span className="filter-pop-label">
              <GitBranch size={11} />
              Threads of Fate
            </span>
            <div className="chip-group">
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

          <div className="filter-pop-group">
            <span className="filter-pop-label">
              <Shield size={11} />
              Peoples & Factions
            </span>
            <div className="chip-group">
              {FACTIONS.map((fac) => (
                <button
                  key={fac.id}
                  type="button"
                  className={`filter-pill ${activeFactionFilter === fac.id ? 'active' : ''}`}
                  onClick={() => setFactionFilter(fac.id)}
                >
                  <span>{fac.label}</span>
                </button>
              ))}
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  className="clear-link-btn"
                  onClick={clearFilters}
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div
        id="timenav-panel"
        className={`timenav-panel ${isTimeNavOpen ? 'open' : ''}`}
        aria-hidden={!isTimeNavOpen}
      >
      <div
        ref={scrollerRef}
        className="timenav-scroller"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div
          ref={trackRef}
          className="timenav-track"
          style={{ width: `${Math.max(100, timeNavZoom * 100)}%` }}
        >
          {/* SVG Fate Thread arcs across the upper band */}
          <svg
            className="timenav-threads-svg"
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {FATE_THREADS.filter((t) => visibleThreads.includes(t.id)).map(
              (thread, tIdx) => {
                const points = thread.eventIds
                  .map((id) => positionById.get(id))
                  .filter((p): p is { pct: number; row: 0 | 1 | 2 } => Boolean(p));
                if (points.length < 2) return null;
                return points.slice(0, -1).map((from, i) => {
                  const to = points[i + 1];
                  const x1 = from.pct * 10;
                  const x2 = to.pct * 10;
                  const midX = (x1 + x2) / 2;
                  const arcLift = Math.min(72, Math.max(18, Math.abs(x2 - x1) * 0.28 + tIdx * 10));
                  const baseY = 92;
                  const d = `M ${x1} ${baseY} Q ${midX} ${baseY - arcLift} ${x2} ${baseY}`;
                  return (
                    <path
                      key={`${thread.id}-${i}`}
                      d={d}
                      fill="none"
                      stroke={thread.color}
                      strokeWidth="1.6"
                      strokeOpacity="0.7"
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                });
              },
            )}
          </svg>

          {/* 3 Staggered milestone flag lanes */}
          <div className="timenav-flags-layer">
            {TIMELINE_EVENTS.map((ev) => {
              const pos = positionById.get(ev.id) ?? { pct: ev.timelineProgress * 100, row: 0 };
              const isSelected = ev.id === selectedEventId;
              const isHovered = ev.id === hoveredEventId;
              const matchesFaction =
                activeFactionFilter === 'all' || ev.factions.includes(activeFactionFilter);
              const onThread = (ev.threadIds ?? []).some((tid) => visibleThreads.includes(tid));
              const art = getEventArtwork(ev.id);

              return (
                <button
                  key={ev.id}
                  type="button"
                  className={`tn-flag lane-${pos.row} ${isSelected ? 'selected' : ''} ${
                    isHovered ? 'hovered' : ''
                  } ${onThread ? 'on-thread' : ''}`}
                  style={{
                    left: `${pos.pct}%`,
                    opacity: matchesFaction || isSelected || isHovered ? 1 : 0.26,
                    ['--flag-accent' as string]: ev.accentColor,
                  }}
                  onClick={() => selectEvent(ev.id)}
                  onMouseEnter={() => setHoveredEvent(ev.id)}
                  onMouseLeave={() => {
                    if (hoveredEventId === ev.id) setHoveredEvent(null);
                  }}
                  title={`${ev.displayDate} — ${ev.title}`}
                >
                  <span className="tn-flag-stem" aria-hidden="true" />
                  <span className="tn-flag-card">
                    <span className="tn-flag-thumb">
                      {art.url ? (
                        <img src={art.url} alt="" />
                      ) : (
                        <ChronicleEmblem kind={ev.monumentKind} color={ev.accentColor} size={14} />
                      )}
                    </span>
                    <span className="tn-flag-text">
                      <span className="tn-flag-title">{ev.title}</span>
                      <span className="tn-flag-date">{ev.displayDate}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active vertical playhead */}
          <div
            className="timenav-playhead"
            style={{ left: `${playheadPct}%` }}
            aria-hidden="true"
          />

          {/* 7 Color-coded Age Bands along the bottom ruler (Knight Lab eras) */}
          <div className="timenav-axis">
            {ageBands.map((band, idx) => {
              const age = AGE_BY_ID[band.ageId];
              const isCurrent = band.ageId === activeAgeId && activeSlideId !== COVER_SLIDE_ID;
              return (
                <button
                  key={band.ageId}
                  type="button"
                  className={`tn-age-band band-tone-${idx % 2} ${isCurrent ? 'active' : ''}`}
                  style={{
                    left: `${band.leftPct}%`,
                    width: `${Math.max(band.widthPct, 0.4)}%`,
                    ['--band-accent' as string]: age.darkPalette.accentGlow,
                  }}
                  onClick={() => goToSlide(ageSlideId(age.id))}
                  title={`${age.name} (${age.spanLabel}) — click to open chapter`}
                >
                  <Layers size={10} className="tn-band-icon" />
                  <span className="tn-band-name">{age.shortName}</span>
                  <span className="tn-band-span">{age.spanLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

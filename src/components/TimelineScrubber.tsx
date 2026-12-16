import { useRef } from 'react';
import { AGES, AGE_BY_ID } from '../data/ages';
import { EVENT_BY_ID, TIMELINE_EVENTS } from '../data/events';
import { computeCataclysmFactors } from '../data/worldState';
import { useTimelineStore } from '../store/timelineStore';

function getActiveWorldStatus(progress: number, mode: 'dynamic' | 'golden-age'): string | null {
  if (mode === 'golden-age') return 'Unmarred Golden Age Preview';
  const cat = computeCataclysmFactors(progress, mode);
  if (cat.baradDurFallen > 0.5) return 'Barad-dûr Fallen';
  if (cat.numenorSubmerged > 0.5) return 'Númenor Submerged';
  if (cat.beleriandSunk > 0.5) return 'Beleriand Sunken';
  if (cat.treesDarkened > 0.5) return 'Two Trees Darkened';
  if (cat.lampsShattered > 0.5) return 'Twin Lamps Shattered';
  return null;
}

export function TimelineScrubber() {
  const trackRef = useRef<HTMLDivElement>(null);

  const timelineProgress = useTimelineStore((s) => s.timelineProgress);
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const selectedEventId = useTimelineStore((s) => s.selectedEventId);
  const hoveredEventId = useTimelineStore((s) => s.hoveredEventId);
  const worldStateMode = useTimelineStore((s) => s.worldStateMode);
  const activeFactionFilter = useTimelineStore((s) => s.activeFactionFilter);
  const visibleThreads = useTimelineStore((s) => s.visibleThreads);
  const setProgress = useTimelineStore((s) => s.setProgress);
  const selectEvent = useTimelineStore((s) => s.selectEvent);
  const setHoveredEvent = useTimelineStore((s) => s.setHoveredEvent);

  const activeAge = AGE_BY_ID[activeAgeId];
  const activeEvent = selectedEventId ? EVENT_BY_ID[selectedEventId] : null;
  const hoveredEvent = hoveredEventId ? EVENT_BY_ID[hoveredEventId] : null;
  const worldStatus = getActiveWorldStatus(timelineProgress, worldStateMode);

  const updateFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = (clientX - rect.left) / rect.width;
    setProgress(ratio);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1) return;
    updateFromPointer(e.clientX);
  };

  return (
    <section className="scrubber-bar hud-panel" aria-label="Chronology Scrubber">
      <div className="scrubber-header">
        <div className="scrubber-active-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span>
            {hoveredEvent
              ? `${hoveredEvent.displayDate} — ${hoveredEvent.title}`
              : activeEvent
                ? `${activeEvent.displayDate} — ${activeEvent.title}`
                : `${activeAge.name} (${activeAge.spanLabel})`}
          </span>
          {worldStatus && (
            <span
              className="lore-chip"
              style={{
                fontSize: 10.5,
                padding: '1px 8px',
                color: 'var(--accent-primary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {worldStatus}
            </span>
          )}
        </div>
        <div className="scrubber-hint">
          Scroll to travel · Drag canvas to tilt · ← / → to step milestones
        </div>
      </div>

      <div
        ref={trackRef}
        className="scrubber-track"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <div
          className="scrubber-fill"
          style={{ width: `${Math.round(timelineProgress * 1000) / 10}%` }}
        />

        {AGES.slice(1).map((age) => (
          <div
            key={age.id}
            className="scrubber-age-divider"
            style={{ left: `${age.progressRange[0] * 100}%` }}
          />
        ))}

        {TIMELINE_EVENTS.map((ev) => {
          const isActive = ev.id === selectedEventId || ev.id === hoveredEventId;
          const matchesFaction =
            activeFactionFilter === 'all' || ev.factions.includes(activeFactionFilter);
          const onThread = (ev.threadIds ?? []).some((tid) => visibleThreads.includes(tid));
          return (
            <button
              key={ev.id}
              type="button"
              className={`scrubber-pip ${isActive ? 'active' : ''} ${onThread ? 'on-thread' : ''}`}
              style={{
                left: `${ev.timelineProgress * 100}%`,
                opacity: matchesFaction || isActive ? 1 : 0.25,
              }}
              title={`${ev.displayDate}: ${ev.title}`}
              aria-label={`${ev.displayDate}: ${ev.title}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                selectEvent(ev.id);
              }}
              onMouseEnter={() => setHoveredEvent(ev.id)}
              onMouseLeave={() => {
                if (hoveredEventId === ev.id) setHoveredEvent(null);
              }}
            />
          );
        })}

        <div
          className="scrubber-playhead"
          style={{ left: `${timelineProgress * 100}%` }}
        />
      </div>
    </section>
  );
}

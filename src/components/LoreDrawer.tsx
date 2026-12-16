import { ArrowLeft, ArrowRight, Calendar, ChevronDown, ChevronUp, GitBranch, MapPin, Sparkles, Users, X } from 'lucide-react';
import { useState } from 'react';
import { AGE_BY_ID } from '../data/ages';
import { parseNumericValianYear } from '../data/calendar';
import { EVENT_BY_ID, TIMELINE_EVENTS } from '../data/events';
import { FATE_THREADS } from '../data/threads';
import { useTimelineStore } from '../store/timelineStore';
import { CalendarConverter } from './CalendarConverter';

const FACTION_LABELS: Record<string, string> = {
  valar: 'Valar & Ainur',
  elves: 'Elves',
  men: 'Men',
  dwarves: 'Dwarves',
  hobbits: 'Hobbits',
  shadow: 'Shadow',
};

export function LoreDrawer() {
  const [showConverter, setShowConverter] = useState(false);

  const selectedEventId = useTimelineStore((s) => s.selectedEventId);
  const visibleThreads = useTimelineStore((s) => s.visibleThreads);
  const selectEvent = useTimelineStore((s) => s.selectEvent);
  const toggleThread = useTimelineStore((s) => s.toggleThread);
  const stepEvent = useTimelineStore((s) => s.stepEvent);

  if (!selectedEventId) return null;
  const event = EVENT_BY_ID[selectedEventId];
  if (!event) return null;

  const age = AGE_BY_ID[event.ageId];
  const eventIndex = TIMELINE_EVENTS.findIndex((e) => e.id === event.id);
  const isValianEra =
    event.ageId === 'years-of-lamps' || event.ageId === 'years-of-trees' || Boolean(event.valianNote);
  const parsedValian = parseNumericValianYear(event.displayDate);

  return (
    <aside className="lore-drawer hud-panel" aria-label="Milestone Lore Chronicle">
      <div className="lore-drawer-header">
        <div>
          <div className="lore-era-badge">
            <Sparkles size={12} />
            <span>{age.name}</span>
          </div>
          <h2 className="lore-title">{event.title}</h2>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => selectEvent(null)}
          aria-label="Close lore drawer"
          style={{ flexShrink: 0, width: 30, height: 30, padding: 0 }}
        >
          <X size={15} />
        </button>
      </div>

      <div className="lore-body">
        <div className="lore-meta-row">
          <span className="lore-chip" title={event.valianNote ?? age.calendarNote}>
            <Calendar size={12} />
            <strong>{event.displayDate}</strong>
          </span>
          <span className="lore-chip">
            <MapPin size={12} />
            <span>{event.location}</span>
          </span>
        </div>

        {event.valianNote && (
          <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: -6 }}>
            {event.valianNote}
          </div>
        )}

        {isValianEra && (
          <div>
            <button
              type="button"
              className="causal-btn"
              onClick={() => setShowConverter((v) => !v)}
              style={{ fontSize: 11.5 }}
            >
              <Calendar size={11} />
              <span>Valian ↔ Sun Year Converter</span>
              {showConverter ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
            {showConverter && (
              <CalendarConverter initialValianYear={parsedValian} />
            )}
          </div>
        )}

        <p className="lore-summary">{event.summary}</p>
        <p className="lore-detail">{event.loreDetail}</p>

        {event.quote && (
          <blockquote className="lore-quote">
            “{event.quote.text}”
            <cite>— {event.quote.attribution}</cite>
          </blockquote>
        )}

        <div>
          <div className="lore-section-label">
            <Users size={11} style={{ verticalAlign: '-1px', marginRight: 5 }} />
            Key Figures & Peoples
          </div>
          <div className="causal-links">
            {event.factions.map((fac) => (
              <span
                key={fac}
                className="lore-chip"
                style={{ color: 'var(--accent-primary)', borderColor: 'var(--border-subtle)' }}
              >
                {FACTION_LABELS[fac] ?? fac}
              </span>
            ))}
            {event.actors.map((actor) => (
              <span key={actor} className="lore-chip">
                {actor}
              </span>
            ))}
          </div>
        </div>

        {event.threadIds && event.threadIds.length > 0 && (
          <div>
            <div className="lore-section-label">
              <GitBranch size={11} style={{ verticalAlign: '-1px', marginRight: 5 }} />
              Threads of Fate
            </div>
            <div className="causal-links">
              {event.threadIds.map((tid) => {
                const thread = FATE_THREADS.find((t) => t.id === tid);
                if (!thread) return null;
                const active = visibleThreads.includes(tid);
                return (
                  <button
                    key={tid}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    onClick={() => toggleThread(tid)}
                    title="Toggle 3D trajectory ribbon"
                  >
                    <span
                      className="thread-dot"
                      style={{ backgroundColor: thread.color }}
                    />
                    <span>{thread.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {event.causedBy && event.causedBy.length > 0 && (
          <div>
            <div className="lore-section-label">Caused By</div>
            <div className="causal-links">
              {event.causedBy.map((id) => {
                const target = EVENT_BY_ID[id];
                if (!target) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    className="causal-btn"
                    onClick={() => selectEvent(id)}
                  >
                    <ArrowLeft size={12} />
                    <span>{target.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {event.leadsTo && event.leadsTo.length > 0 && (
          <div>
            <div className="lore-section-label">Led To</div>
            <div className="causal-links">
              {event.leadsTo.map((id) => {
                const target = EVENT_BY_ID[id];
                if (!target) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    className="causal-btn"
                    onClick={() => selectEvent(id)}
                  >
                    <span>{target.title}</span>
                    <ArrowRight size={12} />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="lore-drawer-footer">
        <button
          type="button"
          className="icon-btn"
          disabled={eventIndex <= 0}
          onClick={() => stepEvent(-1)}
          style={{ opacity: eventIndex <= 0 ? 0.45 : 1 }}
        >
          <ArrowLeft size={13} />
          <span>Previous</span>
        </button>

        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
          {eventIndex + 1} / {TIMELINE_EVENTS.length}
        </span>

        <button
          type="button"
          className="icon-btn"
          disabled={eventIndex >= TIMELINE_EVENTS.length - 1}
          onClick={() => stepEvent(1)}
          style={{ opacity: eventIndex >= TIMELINE_EVENTS.length - 1 ? 0.45 : 1 }}
        >
          <span>Next</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </aside>
  );
}

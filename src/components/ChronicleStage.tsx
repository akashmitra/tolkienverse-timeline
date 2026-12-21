import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  GitBranch,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AGES } from '../data/ages';
import { getAgeArtwork, getCoverArtwork, getEventArtwork } from '../data/artwork';
import { parseNumericValianYear } from '../data/calendar';
import { EVENT_BY_ID, TIMELINE_EVENTS } from '../data/events';
import {
  CHRONICLE_SLIDES,
  SLIDE_INDEX_BY_ID,
  ageSlideId,
  type ChronicleSlide,
} from '../data/slides';
import { FATE_THREADS } from '../data/threads';
import { useTimelineStore } from '../store/timelineStore';
import { CalendarConverter } from './CalendarConverter';
import { FramedArtwork } from './FramedArtwork';

const FACTION_LABELS: Record<string, string> = {
  valar: 'Valar & Ainur',
  elves: 'Elves',
  men: 'Men',
  dwarves: 'Dwarves',
  hobbits: 'Hobbits',
  shadow: 'Shadow',
};

export function ChronicleStage() {
  const activeSlideId = useTimelineStore((s) => s.activeSlideId);
  const visibleThreads = useTimelineStore((s) => s.visibleThreads);
  const theme = useTimelineStore((s) => s.theme);
  const stepSlide = useTimelineStore((s) => s.stepSlide);
  const goToSlide = useTimelineStore((s) => s.goToSlide);
  const jumpToAge = useTimelineStore((s) => s.jumpToAge);
  const selectEvent = useTimelineStore((s) => s.selectEvent);
  const toggleThread = useTimelineStore((s) => s.toggleThread);

  const [showConverter, setShowConverter] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slideIndex = SLIDE_INDEX_BY_ID[activeSlideId] ?? 0;
  const slide: ChronicleSlide = CHRONICLE_SLIDES[slideIndex] ?? CHRONICLE_SLIDES[0];

  const canPrev = slideIndex > 0;
  const canNext = slideIndex < CHRONICLE_SLIDES.length - 1;

  // Reset converter collapse when moving between events
  useEffect(() => {
    setShowConverter(false);
  }, [activeSlideId]);

  const activeAgePalette =
    slide.kind === 'cover'
      ? theme === 'dark'
        ? AGES[0].darkPalette
        : AGES[0].lightPalette
      : theme === 'dark'
        ? slide.age.darkPalette
        : slide.age.lightPalette;

  const ambientAccent =
    slide.kind === 'event' ? slide.event.accentColor : activeAgePalette.accentGlow;

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 65) {
      stepSlide(delta < 0 ? 1 : -1);
    }
  };

  const renderCoverSlide = (coverSlide: Extract<ChronicleSlide, { kind: 'cover' }>) => {
    const art = getCoverArtwork();
    return (
      <article key={coverSlide.id} className="slide-card slide-cover">
        <div className="cover-art-col">
          <FramedArtwork
            url={art.url}
            expectedPath={art.expectedPath}
            alt="Arda Chronicles cover panorama"
            title="Arda Chronicles"
            aspect="16:9"
            emblemKind="compass"
            accentColor={ambientAccent}
            plateLabel="Frontispiece"
          />
        </div>

        <div className="cover-copy-col">
          <div className="era-eyebrow">
            <Sparkles size={12} />
            <span>The Red Book of Westmarch · Illustrated Chronicle</span>
          </div>
          <h2 className="cover-title">{coverSlide.title}</h2>
          <p className="cover-subtitle">{coverSlide.subtitle}</p>
          <div className="cover-byline" aria-label="Created by Ony and Bawja">
            <span className="cover-byline-star" aria-hidden="true">✦</span>
            <span className="cover-byline-prefix">Created by</span>
            <span className="cover-byline-names">Ony and Bawja</span>
            <span className="cover-byline-rule" aria-hidden="true" />
          </div>
          <p className="cover-desc">{coverSlide.description}</p>

          <div className="cover-actions">
            <button
              type="button"
              className="primary-chronicle-btn"
              onClick={() => jumpToAge(AGES[0].id, true)}
            >
              <BookOpen size={15} />
              <span>Begin the Chronicle</span>
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              className="ghost-chronicle-btn"
              onClick={() => selectEvent('council-of-elrond')}
            >
              <span>Skip to the Third Age</span>
            </button>
          </div>

          <div className="cover-era-strip" aria-label="Ages overview">
            {AGES.map((age) => (
              <button
                key={age.id}
                type="button"
                className="cover-era-chip"
                onClick={() => goToSlide(ageSlideId(age.id))}
                title={`${age.name} (${age.spanLabel})`}
              >
                <span className="cover-era-name">{age.shortName}</span>
                <span className="cover-era-span">{age.spanLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </article>
    );
  };

  const renderAgeSlide = (ageSlide: Extract<ChronicleSlide, { kind: 'age' }>) => {
    const art = getAgeArtwork(ageSlide.ageId);
    return (
      <article key={ageSlide.id} className="slide-card slide-age">
        <div className="age-banner-col">
          <FramedArtwork
            url={art.url}
            expectedPath={art.expectedPath}
            alt={ageSlide.age.name}
            title={ageSlide.age.name}
            caption={ageSlide.age.calendarNote}
            aspect="16:9"
            emblemKind={ageSlide.ageId}
            accentColor={ambientAccent}
            plateLabel={`Age ${ageSlide.romanNumeral}`}
          />
        </div>

        <div className="age-copy-col">
          <div className="era-eyebrow">
            <Sparkles size={12} />
            <span>
              Chapter {ageSlide.romanNumeral} · {ageSlide.age.spanLabel}
            </span>
          </div>
          <h2 className="age-title">{ageSlide.age.name}</h2>
          <p className="age-description">{ageSlide.age.description}</p>

          <div className="age-events-list">
            <div className="lore-section-label">
              Chronicle Entries ({ageSlide.events.length})
            </div>
            <div className="age-entry-grid">
              {ageSlide.events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className="age-entry-btn"
                  onClick={() => selectEvent(ev.id)}
                >
                  <span className="age-entry-date">{ev.displayDate}</span>
                  <span className="age-entry-title">{ev.title}</span>
                  <ArrowRight size={12} className="age-entry-arrow" />
                </button>
              ))}
            </div>
          </div>

          <div className="cover-actions" style={{ marginTop: 8 }}>
            {ageSlide.events[0] && (
              <button
                type="button"
                className="primary-chronicle-btn"
                onClick={() => selectEvent(ageSlide.events[0].id)}
              >
                <span>Open First Entry</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  const renderEventSlide = (eventSlide: Extract<ChronicleSlide, { kind: 'event' }>) => {
    const { event, age, eventNumber } = eventSlide;
    const art = getEventArtwork(event.id);
    const isValianEra =
      event.ageId === 'years-of-lamps' ||
      event.ageId === 'years-of-trees' ||
      Boolean(event.valianNote);
    const parsedValian = parseNumericValianYear(event.displayDate);

    const dropCapChar = event.loreDetail.charAt(0);
    const dropCapRest = event.loreDetail.slice(1);

    return (
      <article key={eventSlide.id} className="slide-card slide-event">
        <div className="event-art-col">
          <FramedArtwork
            url={art.url}
            expectedPath={art.expectedPath}
            alt={`${event.title} — ${event.location}`}
            title={event.title}
            caption={`${event.location} · ${event.displayDate}`}
            aspect="4:3"
            emblemKind={event.monumentKind}
            accentColor={event.accentColor}
            plateLabel={`Plate ${eventNumber} / ${TIMELINE_EVENTS.length}`}
          />
        </div>

        <div className="event-copy-col">
          <div className="event-header-meta">
            <button
              type="button"
              className="era-eyebrow era-eyebrow-btn"
              onClick={() => goToSlide(ageSlideId(age.id))}
              title={`Return to ${age.name} chapter banner`}
            >
              <Sparkles size={11} />
              <span>{age.name}</span>
            </button>

            <div className="event-date-headline">{event.displayDate}</div>
            {event.valianNote && (
              <div className="event-valian-note">{event.valianNote}</div>
            )}
          </div>

          <h2 className="event-title">{event.title}</h2>

          <p className="event-summary">{event.summary}</p>

          <p className="event-detail">
            <span className="illuminated-dropcap" aria-hidden="true">
              {dropCapChar}
            </span>
            <span className="sr-only">{dropCapChar}</span>
            {dropCapRest}
          </p>

          {event.quote && (
            <blockquote className="lore-quote">
              “{event.quote.text}”
              <cite>— {event.quote.attribution}</cite>
            </blockquote>
          )}

          <div className="event-meta-row">
            <span className="lore-chip">
              <MapPin size={12} />
              <span>{event.location}</span>
            </span>
            {isValianEra && (
              <button
                type="button"
                className="causal-btn"
                onClick={() => setShowConverter((v) => !v)}
              >
                <Calendar size={11} />
                <span>Valian ↔ Sun Years</span>
                {showConverter ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            )}
          </div>

          {isValianEra && showConverter && (
            <CalendarConverter initialValianYear={parsedValian} />
          )}

          <div className="event-section">
            <div className="lore-section-label">
              <Users size={11} />
              <span>Key Figures & Peoples</span>
            </div>
            <div className="chip-group">
              {event.factions.map((fac) => (
                <span key={fac} className="lore-chip faction-chip">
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
            <div className="event-section">
              <div className="lore-section-label">
                <GitBranch size={11} />
                <span>Threads of Fate</span>
              </div>
              <div className="chip-group">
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
                      title="Toggle Thread arc on timeline below"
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

          {((event.causedBy && event.causedBy.length > 0) ||
            (event.leadsTo && event.leadsTo.length > 0)) && (
            <div className="event-causal-grid">
              {event.causedBy && event.causedBy.length > 0 && (
                <div className="event-section">
                  <div className="lore-section-label">Caused By</div>
                  <div className="chip-group">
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
                <div className="event-section">
                  <div className="lore-section-label">Led To</div>
                  <div className="chip-group">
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
          )}
        </div>
      </article>
    );
  };

  return (
    <section
      className="chronicle-stage"
      aria-label="Chronicle Story Stage"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        ['--stage-accent' as string]: ambientAccent,
        ['--stage-sky-tint' as string]: activeAgePalette.skyHorizon,
      }}
    >
      {/* Subtle Age-tinted ambient glow and archival compass filigree */}
      <div className="stage-atmosphere" aria-hidden="true" />
      <svg
        className="stage-watermark"
        viewBox="0 0 400 400"
        aria-hidden="true"
      >
        <circle cx="200" cy="200" r="180" />
        <circle cx="200" cy="200" r="138" strokeDasharray="4 8" />
        <circle cx="200" cy="200" r="78" />
        <path d="M200 10 L214 186 L390 200 L214 214 L200 390 L186 214 L10 200 L186 186 Z" />
        <path d="M72 72 L200 184 L328 72 L216 200 L328 328 L200 216 L72 328 L184 200 Z" opacity="0.55" />
      </svg>

      <button
        type="button"
        className="stage-nav-btn prev"
        onClick={() => stepSlide(-1)}
        disabled={!canPrev}
        aria-label="Previous chronicle slide"
        title="Previous (←)"
      >
        <ChevronLeft size={24} />
        {canPrev && (
          <span className="nav-peek">
            {(() => {
              const p = CHRONICLE_SLIDES[slideIndex - 1];
              return p.kind === 'cover'
                ? 'Cover'
                : p.kind === 'age'
                  ? p.age.shortName
                  : p.event.title;
            })()}
          </span>
        )}
      </button>

      <div className="stage-viewport">
        {slide.kind === 'cover'
          ? renderCoverSlide(slide)
          : slide.kind === 'age'
            ? renderAgeSlide(slide)
            : renderEventSlide(slide)}
      </div>

      <button
        type="button"
        className="stage-nav-btn next"
        onClick={() => stepSlide(1)}
        disabled={!canNext}
        aria-label="Next chronicle slide"
        title="Next (→)"
      >
        <ChevronRight size={24} />
        {canNext && (
          <span className="nav-peek">
            {(() => {
              const n = CHRONICLE_SLIDES[slideIndex + 1];
              return n.kind === 'cover'
                ? 'Cover'
                : n.kind === 'age'
                  ? n.age.shortName
                  : n.event.title;
            })()}
          </span>
        )}
      </button>
    </section>
  );
}

import { AGE_BY_ID } from './ages';
import { TIMELINE_EVENTS } from './events';
import type { TimelineEvent } from './types';

export interface SearchResult {
  event: TimelineEvent;
  ageName: string;
  matchedIn: string;
  score: number;
}

export function searchTimelineEvents(query: string, limit = 14): SearchResult[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return TIMELINE_EVENTS.slice(0, limit).map((event) => ({
      event,
      ageName: AGE_BY_ID[event.ageId].shortName,
      matchedIn: event.displayDate,
      score: 1,
    }));
  }

  const results: SearchResult[] = [];
  for (const event of TIMELINE_EVENTS) {
    const age = AGE_BY_ID[event.ageId];
    const titleLower = event.title.toLowerCase();
    const locationLower = event.location.toLowerCase();
    const dateLower = event.displayDate.toLowerCase();
    const actorsMatch = event.actors.find((a) => a.toLowerCase().includes(trimmed));
    const factionMatch = event.factions.find((f) => f.toLowerCase().includes(trimmed));
    const summaryLower = event.summary.toLowerCase();

    let score = 0;
    let matchedIn = '';

    if (titleLower.startsWith(trimmed)) {
      score = 100;
      matchedIn = 'Title';
    } else if (titleLower.includes(trimmed)) {
      score = 80;
      matchedIn = 'Title';
    } else if (actorsMatch) {
      score = 70;
      matchedIn = `Figure: ${actorsMatch}`;
    } else if (locationLower.includes(trimmed)) {
      score = 60;
      matchedIn = `Place: ${event.location}`;
    } else if (dateLower.includes(trimmed) || age.name.toLowerCase().includes(trimmed)) {
      score = 50;
      matchedIn = `${age.shortName} · ${event.displayDate}`;
    } else if (factionMatch) {
      score = 45;
      matchedIn = `Faction: ${factionMatch}`;
    } else if (summaryLower.includes(trimmed) || event.loreDetail.toLowerCase().includes(trimmed)) {
      score = 30;
      matchedIn = 'Chronicle text';
    }

    if (score > 0) {
      results.push({
        event,
        ageName: age.shortName,
        matchedIn,
        score,
      });
    }
  }

  results.sort((a, b) => b.score - a.score || a.event.timelineProgress - b.event.timelineProgress);
  return results.slice(0, limit);
}

import * as THREE from 'three';
import { AGE_BY_ID } from '../data/ages';
import { TIMELINE_EVENTS } from '../data/events';
import type { TimelineEvent } from '../data/types';

export const TERRACE_TOP_Y = 0.65;

export function getEventWorldPosition(event: TimelineEvent): THREE.Vector3 {
  const age = AGE_BY_ID[event.ageId];
  return new THREE.Vector3(
    age.terraceCenter[0] + event.localOffset[0],
    age.terraceCenter[1] + TERRACE_TOP_Y + event.localOffset[1],
    age.terraceCenter[2] + event.localOffset[2],
  );
}

interface SplineNode {
  progress: number;
  position: THREE.Vector3;
  curveU: number;
}

const orderedEvents = [...TIMELINE_EVENTS].sort(
  (a, b) => a.timelineProgress - b.timelineProgress,
);

const controlPoints = orderedEvents.map((ev) => getEventWorldPosition(ev));
export const WORLD_TIMELINE_CURVE = new THREE.CatmullRomCurve3(
  controlPoints,
  false,
  'catmullrom',
  0.35,
);

const splineNodes: SplineNode[] = orderedEvents.map((ev, index) => ({
  progress: ev.timelineProgress,
  position: controlPoints[index],
  curveU: orderedEvents.length > 1 ? index / (orderedEvents.length - 1) : 0,
}));

/**
 * Maps a normalized timelineProgress [0..1] to an exact position along the 3D
 * Catmull-Rom curve so that landing on any event's timelineProgress places the
 * camera focal target dead-center on that event's monument.
 */
export function sampleTimelinePosition(
  progress: number,
  target: THREE.Vector3 = new THREE.Vector3(),
): THREE.Vector3 {
  const clamped = Math.max(0, Math.min(1, progress));
  if (splineNodes.length === 0) return target.set(0, 0, 0);
  if (clamped <= splineNodes[0].progress) {
    return WORLD_TIMELINE_CURVE.getPointAt(0, target);
  }
  const last = splineNodes[splineNodes.length - 1];
  if (clamped >= last.progress) {
    return WORLD_TIMELINE_CURVE.getPointAt(1, target);
  }

  for (let i = 0; i < splineNodes.length - 1; i++) {
    const curr = splineNodes[i];
    const next = splineNodes[i + 1];
    if (clamped >= curr.progress && clamped <= next.progress) {
      const span = Math.max(1e-6, next.progress - curr.progress);
      const localT = (clamped - curr.progress) / span;
      const u = THREE.MathUtils.lerp(curr.curveU, next.curveU, localT);
      return WORLD_TIMELINE_CURVE.getPoint(u, target);
    }
  }

  return WORLD_TIMELINE_CURVE.getPointAt(clamped, target);
}

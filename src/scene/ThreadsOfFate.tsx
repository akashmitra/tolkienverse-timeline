import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EVENT_BY_ID } from '../data/events';
import { FATE_THREADS } from '../data/threads';
import type { FateThread } from '../data/types';
import { useTimelineStore } from '../store/timelineStore';
import { getEventWorldPosition } from './timelineSpline';

interface ThreadGeometryData {
  thread: FateThread;
  curve: THREE.CatmullRomCurve3;
  tubeGeo: THREE.TubeGeometry;
}

function buildThreadArcCurve(eventIds: string[]): THREE.CatmullRomCurve3 | null {
  const anchors: THREE.Vector3[] = [];
  for (const id of eventIds) {
    const ev = EVENT_BY_ID[id];
    if (!ev) continue;
    const p = getEventWorldPosition(ev);
    p.y += 1.45;
    anchors.push(p);
  }
  if (anchors.length < 2) return null;

  const arcPoints: THREE.Vector3[] = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    const dist = a.distanceTo(b);
    const lift = Math.min(8.5, Math.max(2.2, dist * 0.24));
    const mid = new THREE.Vector3().lerpVectors(a, b, 0.5);
    mid.y += lift;

    if (i === 0) arcPoints.push(a);
    arcPoints.push(mid);
    arcPoints.push(b);
  }

  return new THREE.CatmullRomCurve3(arcPoints, false, 'catmullrom', 0.45);
}

const SCRATCH_POS = new THREE.Vector3();

function ThreadRibbon({ data, index }: { data: ThreadGeometryData; index: number }) {
  const theme = useTimelineStore((s) => s.theme);
  const pulseBeadA = useRef<THREE.Mesh>(null);
  const pulseBeadB = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const speed = 0.085;
    const uA = (clock.elapsedTime * speed + index * 0.31) % 1;
    const uB = (uA + 0.5) % 1;

    if (pulseBeadA.current) {
      data.curve.getPointAt(uA, SCRATCH_POS);
      pulseBeadA.current.position.copy(SCRATCH_POS);
    }
    if (pulseBeadB.current) {
      data.curve.getPointAt(uB, SCRATCH_POS);
      pulseBeadB.current.position.copy(SCRATCH_POS);
    }
  });

  const emissiveIntensity = theme === 'dark' ? 1.15 : 0.65;

  return (
    <group>
      <mesh geometry={data.tubeGeo}>
        <meshStandardMaterial
          color={data.thread.color}
          emissive={data.thread.color}
          emissiveIntensity={emissiveIntensity}
          transparent
          opacity={theme === 'dark' ? 0.78 : 0.82}
          roughness={0.25}
        />
      </mesh>
      <mesh ref={pulseBeadA}>
        <sphereGeometry args={[0.24, 12, 12]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={data.thread.color}
          emissiveIntensity={1.6}
        />
      </mesh>
      <mesh ref={pulseBeadB}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={data.thread.color}
          emissiveIntensity={1.4}
        />
      </mesh>
    </group>
  );
}

export function ThreadsOfFate() {
  const visibleThreads = useTimelineStore((s) => s.visibleThreads);

  const threadGeometries = useMemo<ThreadGeometryData[]>(() => {
    const built: ThreadGeometryData[] = [];
    for (const thread of FATE_THREADS) {
      const curve = buildThreadArcCurve(thread.eventIds);
      if (!curve) continue;
      const tubeGeo = new THREE.TubeGeometry(curve, 120, 0.075, 8, false);
      built.push({ thread, curve, tubeGeo });
    }
    return built;
  }, []);

  return (
    <group>
      {threadGeometries.map((item, idx) =>
        visibleThreads.includes(item.thread.id) ? (
          <ThreadRibbon key={item.thread.id} data={item} index={idx} />
        ) : null,
      )}
    </group>
  );
}

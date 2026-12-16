import { useMemo, useRef } from 'react';
import { Html, Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TIMELINE_EVENTS } from '../data/events';
import type { MonumentKind, TimelineEvent } from '../data/types';
import { useTimelineStore } from '../store/timelineStore';
import { getEventWorldPosition, WORLD_TIMELINE_CURVE } from './timelineSpline';

function MonumentMesh({
  kind,
  accent,
  active,
  hovered,
  dimmed,
}: {
  kind: MonumentKind;
  accent: string;
  active: boolean;
  hovered: boolean;
  dimmed: boolean;
}) {
  const emissiveIntensity = dimmed
    ? 0.04
    : active
      ? 0.9
      : hovered
        ? 0.55
        : 0.22;

  switch (kind) {
    case 'harmonic-rings':
      return (
        <group position={[0, 1.1, 0]}>
          <mesh rotation={[0.6, 0.2, 0]}>
            <torusGeometry args={[0.7, 0.07, 10, 28]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={emissiveIntensity} />
          </mesh>
          <mesh rotation={[-0.6, 0.8, 0.4]}>
            <torusGeometry args={[0.48, 0.06, 10, 24]} />
            <meshStandardMaterial color="#a6c4ff" emissive="#6d95ff" emissiveIntensity={emissiveIntensity} />
          </mesh>
        </group>
      );

    case 'flame-imperishable':
    case 'silmaril-gem':
    case 'sun-orb':
      return (
        <mesh position={[0, 1.15, 0]} castShadow>
          <octahedronGeometry args={[0.55, kind === 'sun-orb' ? 1 : 0]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={emissiveIntensity + 0.35}
            roughness={0.18}
            metalness={0.3}
          />
        </mesh>
      );

    case 'twin-lamps':
      return (
        <group>
          {[-0.38, 0.38].map((x, idx) => (
            <group key={idx} position={[x, 0, 0]}>
              <mesh position={[0, 0.85, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.18, 1.5, 6]} />
                <meshStandardMaterial color="#d8d2c5" roughness={0.6} />
              </mesh>
              <mesh position={[0, 1.72, 0]}>
                <octahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={emissiveIntensity + 0.3} />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'two-trees':
    case 'blighted-tree':
    case 'white-tree': {
      const isBlighted = kind === 'blighted-tree';
      const isWhite = kind === 'white-tree';
      return (
        <group>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.16, 1.0, 6]} />
            <meshStandardMaterial color={isBlighted ? '#2c2233' : isWhite ? '#e8e2d5' : '#8a6f47'} />
          </mesh>
          {kind === 'two-trees' ? (
            <>
              <mesh position={[-0.28, 1.25, 0]} castShadow>
                <dodecahedronGeometry args={[0.42, 0]} />
                <meshStandardMaterial color="#e8f0ff" emissive="#9fc5ff" emissiveIntensity={emissiveIntensity + 0.25} flatShading />
              </mesh>
              <mesh position={[0.28, 1.32, 0]} castShadow>
                <dodecahedronGeometry args={[0.45, 0]} />
                <meshStandardMaterial color="#ffe075" emissive="#ffbf36" emissiveIntensity={emissiveIntensity + 0.25} flatShading />
              </mesh>
            </>
          ) : (
            <mesh position={[0, 1.3, 0]} castShadow>
              <dodecahedronGeometry args={[0.52, 0]} />
              <meshStandardMaterial
                color={isBlighted ? '#4b365f' : '#f7f3eb'}
                emissive={accent}
                emissiveIntensity={emissiveIntensity}
                flatShading
              />
            </mesh>
          )}
        </group>
      );
    }

    case 'golden-ring':
    case 'forge-ring':
    case 'council-ring':
      return (
        <mesh position={[0, 1.05, 0]} rotation={[0.4, 0.3, 0]} castShadow>
          <torusGeometry args={[0.48, 0.13, 12, 28]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={emissiveIntensity + 0.25}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      );

    case 'volcano-peak':
    case 'iron-citadel':
    case 'sinking-spire':
      return (
        <group>
          <mesh position={[0, 0.9, 0]} castShadow>
            <coneGeometry args={[0.72, 1.8, 6]} />
            <meshStandardMaterial
              color={kind === 'sinking-spire' ? '#5e7682' : '#3a2c2b'}
              emissive={accent}
              emissiveIntensity={emissiveIntensity * 0.7}
              flatShading
            />
          </mesh>
          {kind === 'volcano-peak' && (
            <mesh position={[0, 1.82, 0]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial color="#ff551a" emissive="#ff4500" emissiveIntensity={1.2} />
            </mesh>
          )}
        </group>
      );

    case 'hidden-tower':
    case 'white-tower':
    case 'dark-spire':
    case 'valar-spire':
    case 'shattered-pillar':
      return (
        <group>
          <mesh
            position={[0, kind === 'shattered-pillar' ? 0.68 : 1.05, 0]}
            rotation={kind === 'shattered-pillar' ? [0.18, 0, 0.25] : [0, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.24, 0.42, kind === 'shattered-pillar' ? 1.2 : 1.9, 6]} />
            <meshStandardMaterial
              color={kind === 'dark-spire' ? '#2c272c' : '#d6cfc2'}
              emissive={accent}
              emissiveIntensity={emissiveIntensity * 0.45}
              flatShading
            />
          </mesh>
          {kind !== 'shattered-pillar' && (
            <mesh position={[0, 2.15, 0]} castShadow>
              <coneGeometry args={[0.28, 0.55, 6]} />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={emissiveIntensity}
                flatShading
              />
            </mesh>
          )}
        </group>
      );

    case 'white-ship':
      return (
        <group position={[0, 0.72, 0]} rotation={[0, -0.5, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.26, 1.15]} />
            <meshStandardMaterial color="#f2ede2" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.55, 0]} castShadow>
            <coneGeometry args={[0.38, 0.88, 3]} />
            <meshStandardMaterial color="#ffffff" emissive={accent} emissiveIntensity={emissiveIntensity * 0.5} />
          </mesh>
        </group>
      );

    case 'red-book':
      return (
        <mesh position={[0, 0.75, 0]} rotation={[-0.35, 0.3, 0]} castShadow>
          <boxGeometry args={[0.72, 0.18, 0.92]} />
          <meshStandardMaterial
            color="#9e2a2b"
            emissive={accent}
            emissiveIntensity={emissiveIntensity * 0.4}
            roughness={0.5}
          />
        </mesh>
      );

    default:
      return (
        <group>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.36, 1.45, 6]} />
            <meshStandardMaterial
              color="#c8bfa8"
              emissive={accent}
              emissiveIntensity={emissiveIntensity * 0.45}
              flatShading
            />
          </mesh>
          <mesh position={[0, 1.72, 0]}>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={emissiveIntensity + 0.25} />
          </mesh>
        </group>
      );
  }
}

function MonumentItem({ event }: { event: TimelineEvent }) {
  const selectedEventId = useTimelineStore((s) => s.selectedEventId);
  const hoveredEventId = useTimelineStore((s) => s.hoveredEventId);
  const activeFactionFilter = useTimelineStore((s) => s.activeFactionFilter);
  const visibleThreads = useTimelineStore((s) => s.visibleThreads);
  const selectEvent = useTimelineStore((s) => s.selectEvent);
  const setHoveredEvent = useTimelineStore((s) => s.setHoveredEvent);

  const isSelected = selectedEventId === event.id;
  const isHovered = hoveredEventId === event.id;
  const matchesFaction =
    activeFactionFilter === 'all' || event.factions.includes(activeFactionFilter);
  const inActiveThread = (event.threadIds ?? []).some((tid) =>
    visibleThreads.includes(tid),
  );
  const isDimmed = activeFactionFilter !== 'all' && !matchesFaction && !isSelected;

  const worldPos = useMemo(() => getEventWorldPosition(event), [event]);
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const targetScale = isSelected
      ? 1.24
      : isHovered
        ? 1.14
        : isDimmed
          ? 0.78
          : activeFactionFilter !== 'all' && matchesFaction
            ? 1.12
            : 1.0;
    const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 1 - Math.exp(-delta * 10));
    groupRef.current.scale.setScalar(s);

    const floatOffset = isSelected
      ? 0.18 + Math.sin(clock.elapsedTime * 2.4) * 0.06
      : isHovered
        ? 0.12
        : 0;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      worldPos.y + floatOffset,
      1 - Math.exp(-delta * 10),
    );
  });

  return (
    <group
      ref={groupRef}
      position={[worldPos.x, worldPos.y, worldPos.z]}
      onClick={(e) => {
        e.stopPropagation();
        selectEvent(event.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHoveredEvent(event.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        if (hoveredEventId === event.id) {
          setHoveredEvent(null);
        }
      }}
    >
      {/* Stone plinth */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.76, 0.24, 6]} />
        <meshStandardMaterial color="#46423d" roughness={0.85} flatShading />
      </mesh>

      {/* Halo ring */}
      <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.64, isSelected || inActiveThread ? 0.88 : 0.75, 24]} />
        <meshBasicMaterial
          color={event.accentColor}
          transparent
          opacity={
            isDimmed
              ? 0.08
              : isSelected
                ? 0.92
                : isHovered || inActiveThread
                  ? 0.72
                  : 0.28
          }
        />
      </mesh>

      {/* Vertical light beam when selected */}
      {isSelected && (
        <mesh position={[0, 3.2, 0]}>
          <cylinderGeometry args={[0.04, 0.22, 6.0, 12, 1, true]} />
          <meshBasicMaterial
            color={event.accentColor}
            transparent
            opacity={0.22}
            depthWrite={false}
          />
        </mesh>
      )}

      <MonumentMesh
        kind={event.monumentKind}
        accent={event.accentColor}
        active={isSelected}
        hovered={isHovered}
        dimmed={isDimmed}
      />

      {/* Tooltip label on hover or selection */}
      {(isHovered || isSelected) && (
        <Html position={[0, 2.7, 0]} center zIndexRange={[20, 0]}>
          <div
            style={{
              pointerEvents: 'none',
              background: 'var(--bg-panel-elevated)',
              border: '1px solid var(--border-strong)',
              backdropFilter: 'var(--backdrop-blur)',
              color: 'var(--text-primary)',
              padding: '5px 10px',
              borderRadius: '8px',
              whiteSpace: 'nowrap',
              boxShadow: 'var(--shadow-panel)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--accent-primary)',
              }}
            >
              {event.displayDate}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 500 }}>{event.title}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

export function EventMonuments() {
  const theme = useTimelineStore((s) => s.theme);
  const pathPoints = useMemo(() => WORLD_TIMELINE_CURVE.getPoints(180), []);

  return (
    <group>
      {/* Subtle luminous Chronicle Thread connecting all milestones across terraces */}
      <Line
        points={pathPoints}
        color={theme === 'dark' ? '#e0b853' : '#9e2a2b'}
        lineWidth={1.6}
        transparent
        opacity={theme === 'dark' ? 0.36 : 0.42}
        dashed
        dashSize={0.5}
        gapSize={0.3}
      />

      {TIMELINE_EVENTS.map((ev) => (
        <MonumentItem key={ev.id} event={ev} />
      ))}
    </group>
  );
}

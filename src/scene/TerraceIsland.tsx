import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import type { AgeDefinition } from '../data/types';
import { useTimelineStore } from '../store/timelineStore';
import { AgeLandmarks } from './AgeLandmarks';
import { getPainterlyGradientMap, getPainterlyGrainTexture } from './shaders/painterlyShaders';
import { TERRACE_TOP_Y } from './timelineSpline';

interface TerraceIslandProps {
  age: AgeDefinition;
}

const TERRACE_SURFACE_COLORS: Record<
  AgeDefinition['terraceStyle'],
  { top: string; rim: string; under: string }
> = {
  celestial: {
    top: '#282352',
    rim: '#9a7e3a',
    under: '#171433',
  },
  lamps: {
    top: '#4e7556',
    rim: '#6f8266',
    under: '#33423b',
  },
  trees: {
    top: '#5e7a52',
    rim: '#cfa957',
    under: '#3b4238',
  },
  beleriand: {
    top: '#635c47',
    rim: '#4a3d33',
    under: '#2d2320',
  },
  numenor: {
    top: '#4b745c',
    rim: '#b09a6c',
    under: '#2c3d47',
  },
  'middle-earth': {
    top: '#587049',
    rim: '#6e5c45',
    under: '#322b25',
  },
  havens: {
    top: '#6b8563',
    rim: '#c8bc9d',
    under: '#45484f',
  },
};

export function TerraceIsland({ age }: TerraceIslandProps) {
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const jumpToAge = useTimelineStore((s) => s.jumpToAge);
  const theme = useTimelineStore((s) => s.theme);

  const isActive = activeAgeId === age.id;
  const [w, d] = age.terraceSize;
  const radius = Math.max(w, d) * 0.56;
  const colors = TERRACE_SURFACE_COLORS[age.terraceStyle];

  const toonMap = useMemo(() => getPainterlyGradientMap(), []);
  const grainTex = useMemo(() => getPainterlyGrainTexture(), []);

  return (
    <group position={age.terraceCenter}>
      {/* Sculpted stepped underside floating mass */}
      <mesh position={[0, -1.65, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.92, radius * 0.34, 3.2, 8]} />
        <meshToonMaterial color={colors.under} gradientMap={toonMap} />
      </mesh>

      {/* Outer rim slab */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.95, 0.72, 8]} />
        <meshToonMaterial color={colors.rim} gradientMap={toonMap} />
      </mesh>

      {/* Main walkable painterly terrace plateau */}
      <mesh position={[0, TERRACE_TOP_Y - 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[radius * 0.93, radius * 0.94, 0.28, 8]} />
        <meshToonMaterial
          color={colors.top}
          gradientMap={toonMap}
          bumpMap={grainTex}
          bumpScale={0.04}
        />
      </mesh>

      {/* Active terrace subtle highlight ring */}
      {isActive && (
        <mesh position={[0, TERRACE_TOP_Y + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 0.92, radius * 0.97, 8]} />
          <meshBasicMaterial
            color={theme === 'dark' ? '#e5bd5a' : '#9e2a2b'}
            transparent
            opacity={0.55}
          />
        </mesh>
      )}

      {/* Sculpted Age landmarks + dynamic cataclysm morphs */}
      <AgeLandmarks age={age} topY={TERRACE_TOP_Y} />

      {/* Floating Terrace Plaque */}
      <Html position={[0, TERRACE_TOP_Y + 0.35, radius + 1.1]} center zIndexRange={[10, 0]}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            jumpToAge(age.id);
          }}
          style={{
            pointerEvents: 'auto',
            cursor: 'pointer',
            border: isActive
              ? '1px solid var(--border-strong)'
              : '1px solid var(--border-subtle)',
            background: 'var(--bg-panel)',
            backdropFilter: 'var(--backdrop-blur)',
            color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-display)',
            fontSize: '11px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            padding: '4px 10px',
            borderRadius: '999px',
            whiteSpace: 'nowrap',
            boxShadow: 'var(--shadow-panel)',
            transition: 'all 200ms ease',
          }}
        >
          {age.shortName} · {age.spanLabel}
        </button>
      </Html>
    </group>
  );
}

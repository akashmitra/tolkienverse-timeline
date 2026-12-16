import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { AgeDefinition } from '../data/types';
import { useTimelineStore } from '../store/timelineStore';
import { TERRACE_TOP_Y } from './timelineSpline';

interface TerraceIslandProps {
  age: AgeDefinition;
}

const TERRACE_SURFACE_COLORS: Record<
  AgeDefinition['terraceStyle'],
  { top: string; rim: string; under: string; sea?: string }
> = {
  celestial: {
    top: '#25214a',
    rim: '#8d7536',
    under: '#161330',
  },
  lamps: {
    top: '#4e7356',
    rim: '#6b7e63',
    under: '#33423b',
    sea: '#2a5d73',
  },
  trees: {
    top: '#5e7852',
    rim: '#c7a455',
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
    sea: '#1e5875',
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
    sea: '#266680',
  },
};

function createStarShape(outerR: number, innerR: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function TerraceIsland({ age }: TerraceIslandProps) {
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const jumpToAge = useTimelineStore((s) => s.jumpToAge);
  const theme = useTimelineStore((s) => s.theme);

  const isActive = activeAgeId === age.id;
  const [w, d] = age.terraceSize;
  const radius = Math.max(w, d) * 0.56;
  const colors = TERRACE_SURFACE_COLORS[age.terraceStyle];

  const starGeo = useMemo(() => {
    if (age.terraceStyle !== 'numenor') return null;
    const shape = createStarShape(5.2, 2.5, 5);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.7,
      bevelEnabled: true,
      bevelSize: 0.15,
      bevelThickness: 0.15,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [age.terraceStyle]);

  return (
    <group position={age.terraceCenter}>
      {/* Sculpted stepped underside floating mass */}
      <mesh position={[0, -1.65, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.92, radius * 0.34, 3.2, 8]} />
        <meshStandardMaterial
          color={colors.under}
          roughness={0.88}
          metalness={0.08}
          flatShading
        />
      </mesh>

      {/* Outer rim slab */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.95, 0.72, 8]} />
        <meshStandardMaterial
          color={colors.rim}
          roughness={0.78}
          metalness={age.terraceStyle === 'celestial' ? 0.35 : 0.1}
          flatShading
        />
      </mesh>

      {/* Main walkable terrace plateau */}
      <mesh position={[0, TERRACE_TOP_Y - 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[radius * 0.93, radius * 0.94, 0.28, 8]} />
        <meshStandardMaterial
          color={colors.top}
          roughness={0.82}
          metalness={age.terraceStyle === 'celestial' ? 0.25 : 0.05}
          flatShading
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

      {/* ── AGE-SPECIFIC SCENIC LANDMARKS ───────────────────────── */}
      {age.terraceStyle === 'celestial' && (
        <group position={[0, TERRACE_TOP_Y, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
            <ringGeometry args={[4.4, 4.75, 48]} />
            <meshStandardMaterial
              color="#f5c451"
              emissive="#f5c451"
              emissiveIntensity={0.65}
            />
          </mesh>
          <mesh rotation={[0.45, 0.3, 0]} position={[0, 2.8, 0]}>
            <torusGeometry args={[5.5, 0.07, 12, 48]} />
            <meshStandardMaterial
              color="#8fa8ff"
              emissive="#5878e0"
              emissiveIntensity={0.7}
            />
          </mesh>
        </group>
      )}

      {age.terraceStyle === 'lamps' && (
        <group position={[0, TERRACE_TOP_Y, 0]}>
          {/* Great Lake of Almaren */}
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.4, 24]} />
            <meshStandardMaterial color={colors.sea} roughness={0.25} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <cylinderGeometry args={[1.3, 1.5, 0.22, 8]} />
            <meshStandardMaterial color="#679663" flatShading />
          </mesh>
        </group>
      )}

      {age.terraceStyle === 'trees' && (
        <group position={[0, TERRACE_TOP_Y, 0]}>
          {/* Ezellohar green mound */}
          <mesh position={[-2.2, 0.35, -1.2]} receiveShadow>
            <coneGeometry args={[2.3, 0.85, 8]} />
            <meshStandardMaterial color="#6e8c58" flatShading />
          </mesh>
          {/* Pelóri mountains rim */}
          {[-4.2, -1.8, 1.2].map((zPos, i) => (
            <mesh key={i} position={[5.6, 1.05, zPos - 1.5]} castShadow>
              <coneGeometry args={[1.4, 2.3 + (i % 2) * 0.7, 5]} />
              <meshStandardMaterial color="#878491" flatShading />
            </mesh>
          ))}
        </group>
      )}

      {age.terraceStyle === 'beleriand' && (
        <group position={[0, TERRACE_TOP_Y, 0]}>
          {/* Thangorodrim triple volcanic peaks */}
          {[-2.2, -0.5, 1.3].map((xOff, i) => (
            <mesh key={i} position={[xOff, 1.7 + (i === 1 ? 0.8 : 0), -6.2]} castShadow>
              <coneGeometry args={[1.6, 3.4 + (i === 1 ? 1.4 : 0), 5]} />
              <meshStandardMaterial
                color="#332c30"
                emissive={i === 1 ? '#5c180c' : '#000000'}
                emissiveIntensity={0.45}
                flatShading
              />
            </mesh>
          ))}
          {/* River Sirion ribbon */}
          <mesh position={[0.4, 0.03, 0.5]} rotation={[-Math.PI / 2, 0, 0.45]}>
            <planeGeometry args={[1.1, 13.5]} />
            <meshStandardMaterial color="#376985" roughness={0.2} metalness={0.2} />
          </mesh>
        </group>
      )}

      {age.terraceStyle === 'numenor' && starGeo && (
        <group position={[0, TERRACE_TOP_Y, 0]}>
          {/* Surrounding Sundering Sea disk */}
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[8.4, 32]} />
            <meshStandardMaterial color={colors.sea} roughness={0.22} metalness={0.35} />
          </mesh>
          {/* 5-pointed Star of Númenor */}
          <mesh geometry={starGeo} position={[-1.4, 0.04, 0.3]} castShadow receiveShadow>
            <meshStandardMaterial color="#70946a" roughness={0.78} flatShading />
          </mesh>
          {/* Meneltarma peak at center of star */}
          <mesh position={[-1.4, 1.45, 0.3]} castShadow>
            <coneGeometry args={[1.35, 2.2, 6]} />
            <meshStandardMaterial color="#8f897d" flatShading />
          </mesh>
        </group>
      )}

      {age.terraceStyle === 'middle-earth' && (
        <group position={[0, TERRACE_TOP_Y, 0]}>
          {/* Misty Mountains spine */}
          {[-4.2, -2.1, 0.2, 2.4].map((zOff, idx) => (
            <mesh key={idx} position={[-1.2 + idx * 0.3, 1.35, zOff]} castShadow>
              <coneGeometry args={[1.25, 2.5 + (idx % 2) * 0.6, 5]} />
              <meshStandardMaterial color="#7b8085" flatShading />
            </mesh>
          ))}
          {/* Gondor / Mordor ash ridge in east */}
          <mesh position={[6.5, 0.4, -0.5]} receiveShadow>
            <cylinderGeometry args={[3.2, 3.6, 0.7, 7]} />
            <meshStandardMaterial color="#3d3330" flatShading />
          </mesh>
        </group>
      )}

      {age.terraceStyle === 'havens' && (
        <group position={[0, TERRACE_TOP_Y, 0]}>
          {/* Western Sea opening to the Straight Road */}
          <mesh position={[-1.2, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[6.8, 28]} />
            <meshStandardMaterial color={colors.sea} roughness={0.2} metalness={0.35} />
          </mesh>
          {/* White marble pier */}
          <mesh position={[1.4, 0.2, 0.4]} castShadow receiveShadow>
            <boxGeometry args={[5.2, 0.32, 1.4]} />
            <meshStandardMaterial color="#ebe2cf" roughness={0.65} />
          </mesh>
        </group>
      )}

      {/* Floating Terrace Plaque */}
      <Html
        position={[0, TERRACE_TOP_Y + 0.35, radius + 1.1]}
        center
        zIndexRange={[10, 0]}
      >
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

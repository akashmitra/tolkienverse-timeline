import { useMemo } from 'react';
import * as THREE from 'three';
import { AGES } from '../data/ages';
import { TERRACE_TOP_Y } from './timelineSpline';

interface BridgeSpec {
  id: string;
  start: THREE.Vector3;
  end: THREE.Vector3;
  color: string;
  emissive: string;
  style: 'light' | 'rift' | 'ice' | 'sunken' | 'stone' | 'harbor';
}

const BRIDGE_STYLES: BridgeSpec['style'][] = [
  'light',
  'rift',
  'ice',
  'sunken',
  'stone',
  'harbor',
];

const BRIDGE_COLORS: Record<BridgeSpec['style'], { color: string; emissive: string }> = {
  light: { color: '#f5d278', emissive: '#a6741e' },
  rift: { color: '#4d3a42', emissive: '#6e2318' },
  ice: { color: '#9ee2ff', emissive: '#2c688a' },
  sunken: { color: '#4e6f78', emissive: '#173847' },
  stone: { color: '#8f8b80', emissive: '#26231d' },
  harbor: { color: '#e6dcc8', emissive: '#594e3c' },
};

export function BridgeConnector() {
  const bridges = useMemo<BridgeSpec[]>(() => {
    const result: BridgeSpec[] = [];
    for (let i = 0; i < AGES.length - 1; i++) {
      const from = AGES[i];
      const to = AGES[i + 1];
      const style = BRIDGE_STYLES[i] ?? 'stone';
      const palette = BRIDGE_COLORS[style];

      const p1 = new THREE.Vector3(
        from.terraceCenter[0] + from.terraceSize[0] * 0.36,
        from.terraceCenter[1] + TERRACE_TOP_Y - 0.12,
        from.terraceCenter[2] + from.terraceSize[1] * 0.25,
      );
      const p2 = new THREE.Vector3(
        to.terraceCenter[0] - to.terraceSize[0] * 0.36,
        to.terraceCenter[1] + TERRACE_TOP_Y - 0.12,
        to.terraceCenter[2] - to.terraceSize[1] * 0.25,
      );

      result.push({
        id: `${from.id}-to-${to.id}`,
        start: p1,
        end: p2,
        color: palette.color,
        emissive: palette.emissive,
        style,
      });
    }
    return result;
  }, []);

  return (
    <group>
      {bridges.map((bridge) => {
        const steps = 9;
        const nodes = [];
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const pos = new THREE.Vector3().lerpVectors(bridge.start, bridge.end, t);
          // Graceful downward or upward arch depending on style
          const arch =
            bridge.style === 'light'
              ? Math.sin(t * Math.PI) * 1.4
              : bridge.style === 'sunken'
                ? -Math.sin(t * Math.PI) * 0.9
                : Math.sin(t * Math.PI) * 0.45;
          pos.y += arch;

          const dir = new THREE.Vector3().subVectors(bridge.end, bridge.start);
          const angleY = Math.atan2(dir.x, dir.z);

          nodes.push(
            <mesh
              key={s}
              position={[pos.x, pos.y, pos.z]}
              rotation={[0, angleY, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry
                args={[
                  bridge.style === 'ice' ? 1.5 : 1.35,
                  bridge.style === 'light' ? 0.18 : 0.32,
                  1.15,
                ]}
              />
              <meshStandardMaterial
                color={bridge.color}
                emissive={bridge.emissive}
                emissiveIntensity={bridge.style === 'light' ? 0.65 : 0.25}
                roughness={bridge.style === 'ice' ? 0.25 : 0.72}
                metalness={bridge.style === 'light' ? 0.3 : 0.1}
                transparent={bridge.style === 'light' || bridge.style === 'ice'}
                opacity={bridge.style === 'light' ? 0.88 : bridge.style === 'ice' ? 0.9 : 1}
              />
            </mesh>,
          );
        }
        return <group key={bridge.id}>{nodes}</group>;
      })}
    </group>
  );
}

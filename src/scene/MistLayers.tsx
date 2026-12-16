import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AGE_BY_ID, AGES } from '../data/ages';
import { useTimelineStore } from '../store/timelineStore';
import { createMistMaterial } from './shaders/painterlyShaders';

const DARK_MIST_TINT = new THREE.Color('#c8d4f0');
const LIGHT_MIST_TINT = new THREE.Color('#fff9ed');

interface MistBand {
  id: string;
  position: [number, number, number];
  scale: [number, number];
  seed: number;
  baseOpacity: number;
}

export function MistLayers() {
  const bands = useMemo<MistBand[]>(() => {
    const result: MistBand[] = [];
    for (let i = 0; i < AGES.length; i++) {
      const a = AGES[i];
      result.push({
        id: `mist-under-${a.id}`,
        position: [
          a.terraceCenter[0] + 1.5,
          a.terraceCenter[1] - 2.4,
          a.terraceCenter[2] + 1.5,
        ],
        scale: [a.terraceSize[0] * 1.75, a.terraceSize[1] * 1.75],
        seed: i * 3.7,
        baseOpacity: 0.24,
      });

      if (i < AGES.length - 1) {
        const b = AGES[i + 1];
        result.push({
          id: `mist-gap-${i}`,
          position: [
            (a.terraceCenter[0] + b.terraceCenter[0]) * 0.5,
            (a.terraceCenter[1] + b.terraceCenter[1]) * 0.5 - 0.8,
            (a.terraceCenter[2] + b.terraceCenter[2]) * 0.5,
          ],
          scale: [22, 18],
          seed: i * 5.3 + 1.2,
          baseOpacity: 0.18,
        });
      }
    }
    return result;
  }, []);

  const materials = useMemo(
    () => bands.map((b) => createMistMaterial(b.seed)),
    [bands],
  );

  const targetColor = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const { activeAgeId, theme } = useTimelineStore.getState();
    const palette =
      theme === 'dark' ? AGE_BY_ID[activeAgeId].darkPalette : AGE_BY_ID[activeAgeId].lightPalette;

    targetColor.set(palette.skyHorizon).lerp(
      theme === 'dark' ? DARK_MIST_TINT : LIGHT_MIST_TINT,
      theme === 'dark' ? 0.25 : 0.45,
    );

    const t = clock.elapsedTime;
    for (let i = 0; i < materials.length; i++) {
      const mat = materials[i];
      mat.uniforms.uTime.value = t;
      mat.uniforms.uColor.value.lerp(targetColor, 0.05);
      mat.uniforms.uOpacity.value = bands[i].baseOpacity * (theme === 'dark' ? 1.0 : 0.72);
    }
  });

  return (
    <group>
      {bands.map((band, idx) => (
        <mesh
          key={band.id}
          position={band.position}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials[idx]}
        >
          <planeGeometry args={band.scale} />
        </mesh>
      ))}
    </group>
  );
}

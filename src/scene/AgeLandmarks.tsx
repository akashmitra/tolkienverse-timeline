import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AgeDefinition } from '../data/types';
import { computeCataclysmFactors } from '../data/worldState';
import { useTimelineStore } from '../store/timelineStore';
import {
  createMagmaMaterial,
  createStylizedWaterMaterial,
  getPainterlyGradientMap,
} from './shaders/painterlyShaders';

interface AgeLandmarksProps {
  age: AgeDefinition;
  topY: number;
}

const SILVER_CANOPY = new THREE.Color('#d8e6ff');
const SILVER_EMISSIVE = new THREE.Color('#7eb3ff');
const GOLD_CANOPY = new THREE.Color('#ffe070');
const GOLD_EMISSIVE = new THREE.Color('#f5a623');
const BLIGHTED_CANOPY = new THREE.Color('#342840');
const BLIGHTED_EMISSIVE = new THREE.Color('#190d24');

const LAMP_LIT = new THREE.Color('#9ce8ff');
const LAMP_DEAD = new THREE.Color('#2c2529');
const EYE_ABLAZE = new THREE.Color('#ff5514');
const EYE_OUT = new THREE.Color('#1c1718');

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

export function AgeLandmarks({ age, topY }: AgeLandmarksProps) {
  const toonMap = useMemo(() => getPainterlyGradientMap(), []);

  // Materials updated inside useFrame for shaders & cataclysms
  const waterMat = useMemo(
    () =>
      createStylizedWaterMaterial({
        deepColor: age.terraceStyle === 'havens' ? '#1c536e' : '#15445e',
        shallowColor: age.terraceStyle === 'havens' ? '#368aa3' : '#2f7a96',
        waveAmp: age.terraceStyle === 'numenor' ? 0.06 : 0.035,
      }),
    [age.terraceStyle],
  );
  const magmaMat = useMemo(() => createMagmaMaterial(1.0), []);

  // Refs for animated/cataclysm-responsive meshes
  const celestialRingARef = useRef<THREE.Mesh>(null);
  const celestialRingBRef = useRef<THREE.Mesh>(null);
  const flameRef = useRef<THREE.Mesh>(null);

  const illuinTopRef = useRef<THREE.Group>(null);
  const ormalTopRef = useRef<THREE.Group>(null);
  const illuinGemMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ormalGemMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampFissureRef = useRef<THREE.Mesh>(null);

  const telperionMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const laurelinMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const westernBeleriandRef = useRef<THREE.Group>(null);
  const beleriandFloodRef = useRef<THREE.Mesh>(null);

  const numenorIslandRef = useRef<THREE.Group>(null);
  const numenorWaveRingRef = useRef<THREE.Mesh>(null);

  const baradDurSpireRef = useRef<THREE.Group>(null);
  const sauronEyeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const swanShipRef = useRef<THREE.Group>(null);

  const starGeo = useMemo(() => {
    if (age.terraceStyle !== 'numenor') return null;
    const shape = createStarShape(5.2, 2.5, 5);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelSize: 0.16,
      bevelThickness: 0.16,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, [age.terraceStyle]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const { timelineProgress, worldStateMode } = useTimelineStore.getState();
    const cat = computeCataclysmFactors(timelineProgress, worldStateMode);

    waterMat.uniforms.uTime.value = t;
    magmaMat.uniforms.uTime.value = t;

    switch (age.terraceStyle) {
      case 'celestial': {
        if (celestialRingARef.current) {
          celestialRingARef.current.rotation.z = t * 0.18;
        }
        if (celestialRingBRef.current) {
          celestialRingBRef.current.rotation.y = -t * 0.24;
        }
        if (flameRef.current) {
          flameRef.current.position.y = 2.4 + Math.sin(t * 2.1) * 0.18;
          flameRef.current.rotation.y = t * 0.5;
        }
        break;
      }

      case 'lamps': {
        const s = cat.lampsShattered;
        if (illuinTopRef.current) {
          illuinTopRef.current.rotation.z = THREE.MathUtils.lerp(0, 0.58, s);
          illuinTopRef.current.position.y = THREE.MathUtils.lerp(0, -0.85, s);
        }
        if (ormalTopRef.current) {
          ormalTopRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.52, s);
          ormalTopRef.current.position.y = THREE.MathUtils.lerp(0, -0.78, s);
        }
        if (illuinGemMatRef.current) {
          illuinGemMatRef.current.color.copy(LAMP_LIT).lerp(LAMP_DEAD, s);
          illuinGemMatRef.current.emissive.copy(LAMP_LIT).lerp(LAMP_DEAD, s);
          illuinGemMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(1.2, 0.05, s);
        }
        if (ormalGemMatRef.current) {
          ormalGemMatRef.current.color.copy(GOLD_CANOPY).lerp(LAMP_DEAD, s);
          ormalGemMatRef.current.emissive.copy(GOLD_EMISSIVE).lerp(LAMP_DEAD, s);
          ormalGemMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(1.2, 0.05, s);
        }
        if (lampFissureRef.current) {
          lampFissureRef.current.scale.setScalar(0.2 + s * 0.95);
          lampFissureRef.current.visible = s > 0.04;
        }
        magmaMat.uniforms.uIntensity.value = 0.4 + s * 0.9;
        break;
      }

      case 'trees': {
        const d = cat.treesDarkened;
        if (telperionMatRef.current) {
          telperionMatRef.current.color.copy(SILVER_CANOPY).lerp(BLIGHTED_CANOPY, d);
          telperionMatRef.current.emissive.copy(SILVER_EMISSIVE).lerp(BLIGHTED_EMISSIVE, d);
          telperionMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.85, 0.08, d);
        }
        if (laurelinMatRef.current) {
          laurelinMatRef.current.color.copy(GOLD_CANOPY).lerp(BLIGHTED_CANOPY, d);
          laurelinMatRef.current.emissive.copy(GOLD_EMISSIVE).lerp(BLIGHTED_EMISSIVE, d);
          laurelinMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.95, 0.08, d);
        }
        break;
      }

      case 'beleriand': {
        const sunk = cat.beleriandSunk;
        if (westernBeleriandRef.current) {
          westernBeleriandRef.current.position.y = THREE.MathUtils.lerp(0, -0.78, sunk);
          westernBeleriandRef.current.rotation.z = THREE.MathUtils.lerp(0, 0.06, sunk);
        }
        if (beleriandFloodRef.current) {
          beleriandFloodRef.current.position.y = THREE.MathUtils.lerp(-0.18, 0.22, sunk);
          beleriandFloodRef.current.visible = sunk > 0.03;
        }
        magmaMat.uniforms.uIntensity.value = 1.0 - sunk * 0.55;
        break;
      }

      case 'numenor': {
        const sub = cat.numenorSubmerged;
        waterMat.uniforms.uWaveAmp.value = 0.05 + sub * 0.14;
        if (numenorIslandRef.current) {
          numenorIslandRef.current.position.y = THREE.MathUtils.lerp(0.04, -1.05, sub);
        }
        if (numenorWaveRingRef.current) {
          const wavePulse = (t * 0.55) % 1;
          numenorWaveRingRef.current.visible = sub > 0.05;
          numenorWaveRingRef.current.scale.setScalar(1 + wavePulse * 1.15);
          const mat = numenorWaveRingRef.current.material as THREE.MeshBasicMaterial;
          mat.opacity = sub * (1 - wavePulse) * 0.65;
        }
        break;
      }

      case 'middle-earth': {
        const fallen = cat.baradDurFallen;
        if (baradDurSpireRef.current) {
          baradDurSpireRef.current.position.y = THREE.MathUtils.lerp(0, -1.35, fallen);
          baradDurSpireRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.45, fallen);
        }
        if (sauronEyeMatRef.current) {
          sauronEyeMatRef.current.color.copy(EYE_ABLAZE).lerp(EYE_OUT, fallen);
          sauronEyeMatRef.current.emissive.copy(EYE_ABLAZE).lerp(EYE_OUT, fallen);
          sauronEyeMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(1.45, 0, fallen);
        }
        magmaMat.uniforms.uIntensity.value = THREE.MathUtils.lerp(1.25, 0.25, fallen);
        break;
      }

      case 'havens': {
        if (swanShipRef.current) {
          swanShipRef.current.position.y = 0.18 + Math.sin(t * 1.6) * 0.05;
          swanShipRef.current.rotation.z = Math.sin(t * 1.3) * 0.04;
          swanShipRef.current.position.x = -2.4 + Math.sin(t * 0.35) * 0.25;
        }
        void delta;
        break;
      }
    }
  });

  return (
    <group position={[0, topY, 0]}>
      {age.terraceStyle === 'celestial' && (
        <group>
          <mesh ref={celestialRingARef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
            <ringGeometry args={[4.4, 4.78, 48]} />
            <meshStandardMaterial color="#f5c451" emissive="#f5c451" emissiveIntensity={0.85} />
          </mesh>
          <mesh ref={celestialRingBRef} rotation={[0.48, 0.3, 0]} position={[0, 2.7, 0]}>
            <torusGeometry args={[5.4, 0.08, 12, 48]} />
            <meshStandardMaterial color="#96b2ff" emissive="#5878e0" emissiveIntensity={0.85} />
          </mesh>
          <mesh ref={flameRef} position={[0, 2.4, 0]}>
            <octahedronGeometry args={[0.55, 0]} />
            <meshStandardMaterial color="#fff1b8" emissive="#ffcb47" emissiveIntensity={1.35} />
          </mesh>
        </group>
      )}

      {age.terraceStyle === 'lamps' && (
        <group>
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat}>
            <circleGeometry args={[3.7, 32]} />
          </mesh>
          <mesh ref={lampFissureRef} position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} material={magmaMat} visible={false}>
            <ringGeometry args={[1.3, 3.3, 18]} />
          </mesh>
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <cylinderGeometry args={[1.25, 1.48, 0.22, 8]} />
            <meshToonMaterial color="#689962" gradientMap={toonMap} />
          </mesh>

          {/* Illuin (North Pillar) */}
          <group position={[-2.2, 0, -4.4]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.25, 0.38, 1.3, 6]} />
              <meshToonMaterial color="#a8b4bd" gradientMap={toonMap} />
            </mesh>
            <group ref={illuinTopRef}>
              <mesh position={[0, 1.75, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.24, 1.0, 6]} />
                <meshToonMaterial color="#c9d3db" gradientMap={toonMap} />
              </mesh>
              <mesh position={[0, 2.45, 0]}>
                <octahedronGeometry args={[0.34, 0]} />
                <meshStandardMaterial
                  ref={illuinGemMatRef}
                  color="#9ce8ff"
                  emissive="#9ce8ff"
                  emissiveIntensity={1.2}
                />
              </mesh>
            </group>
          </group>

          {/* Ormal (South Pillar) */}
          <group position={[2.4, 0, 4.3]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.25, 0.38, 1.3, 6]} />
              <meshToonMaterial color="#b8b0a0" gradientMap={toonMap} />
            </mesh>
            <group ref={ormalTopRef}>
              <mesh position={[0, 1.75, 0]} castShadow>
                <cylinderGeometry args={[0.14, 0.24, 1.0, 6]} />
                <meshToonMaterial color="#d9cfbc" gradientMap={toonMap} />
              </mesh>
              <mesh position={[0, 2.45, 0]}>
                <octahedronGeometry args={[0.34, 0]} />
                <meshStandardMaterial
                  ref={ormalGemMatRef}
                  color="#ffe070"
                  emissive="#f5a623"
                  emissiveIntensity={1.2}
                />
              </mesh>
            </group>
          </group>
        </group>
      )}

      {age.terraceStyle === 'trees' && (
        <group>
          {/* Ezellohar Green Mound */}
          <mesh position={[-2.2, 0.35, -1.2]} receiveShadow>
            <coneGeometry args={[2.5, 0.85, 8]} />
            <meshToonMaterial color="#678a53" gradientMap={toonMap} />
          </mesh>
          {/* Telperion (Silver Tree) */}
          <group position={[-2.7, 0.65, -1.5]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.22, 1.35, 6]} />
              <meshToonMaterial color="#a6adb8" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 1.55, 0]} castShadow>
              <dodecahedronGeometry args={[0.72, 1]} />
              <meshStandardMaterial
                ref={telperionMatRef}
                color="#d8e6ff"
                emissive="#7eb3ff"
                emissiveIntensity={0.85}
                flatShading
              />
            </mesh>
          </group>
          {/* Laurelin (Gold Tree) */}
          <group position={[-1.6, 0.65, -0.9]}>
            <mesh position={[0, 0.7, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.22, 1.45, 6]} />
              <meshToonMaterial color="#8f7246" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 1.65, 0]} castShadow>
              <dodecahedronGeometry args={[0.76, 1]} />
              <meshStandardMaterial
                ref={laurelinMatRef}
                color="#ffe070"
                emissive="#f5a623"
                emissiveIntensity={0.95}
                flatShading
              />
            </mesh>
          </group>
          {/* Pelóri mountains rim */}
          {[-4.2, -1.8, 1.2].map((zPos, i) => (
            <mesh key={i} position={[5.6, 1.05, zPos - 1.5]} castShadow>
              <coneGeometry args={[1.45, 2.4 + (i % 2) * 0.75, 5]} />
              <meshToonMaterial color="#8c8896" gradientMap={toonMap} />
            </mesh>
          ))}
        </group>
      )}

      {age.terraceStyle === 'beleriand' && (
        <group>
          {/* Thangorodrim triple volcanic peaks */}
          {[-2.2, -0.5, 1.3].map((xOff, i) => (
            <group key={i} position={[xOff, 0, -6.2]}>
              <mesh position={[0, 1.7 + (i === 1 ? 0.85 : 0), 0]} castShadow>
                <coneGeometry args={[1.65, 3.4 + (i === 1 ? 1.5 : 0), 5]} />
                <meshToonMaterial color="#373034" gradientMap={toonMap} />
              </mesh>
              {i === 1 && (
                <mesh position={[0, 4.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={magmaMat}>
                  <circleGeometry args={[0.42, 12]} />
                </mesh>
              )}
            </group>
          ))}

          {/* Gondolin White Spires in Tumladen */}
          <group position={[4.5, 0.15, 2.6]}>
            <mesh position={[0, 0.55, 0]} castShadow>
              <cylinderGeometry args={[0.45, 0.62, 1.1, 6]} />
              <meshToonMaterial color="#e0dbd0" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 1.45, 0]} castShadow>
              <coneGeometry args={[0.32, 0.9, 6]} />
              <meshToonMaterial color="#f5efe4" gradientMap={toonMap} />
            </mesh>
          </group>

          {/* River Sirion animated water */}
          <mesh
            position={[0.4, 0.05, 0.5]}
            rotation={[-Math.PI / 2, 0, 0.45]}
            material={waterMat}
          >
            <planeGeometry args={[1.2, 13.5, 4, 16]} />
          </mesh>

          {/* Western Beleriand landmass that sinks during War of Wrath */}
          <group ref={westernBeleriandRef}>
            <mesh position={[-3.6, 0.08, 0.6]} receiveShadow castShadow>
              <cylinderGeometry args={[4.4, 4.2, 0.24, 6]} />
              <meshToonMaterial color="#586646" gradientMap={toonMap} />
            </mesh>
            <mesh position={[-4.5, 0.85, -1.2]} castShadow>
              <coneGeometry args={[1.1, 1.6, 5]} />
              <meshToonMaterial color="#70695d" gradientMap={toonMap} />
            </mesh>
          </group>

          {/* Rising Belegaer ocean sheet on Beleriand sinking */}
          <mesh
            ref={beleriandFloodRef}
            position={[-2.8, -0.18, 0.4]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={waterMat}
            visible={false}
          >
            <circleGeometry args={[6.4, 24]} />
          </mesh>
        </group>
      )}

      {age.terraceStyle === 'numenor' && starGeo && (
        <group>
          {/* Sundering Sea disk */}
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat}>
            <circleGeometry args={[8.5, 36]} />
          </mesh>

          {/* Expanding Downfall wave ring */}
          <mesh
            ref={numenorWaveRingRef}
            position={[-1.4, 0.14, 0.3]}
            rotation={[-Math.PI / 2, 0, 0]}
            visible={false}
          >
            <ringGeometry args={[2.2, 2.7, 32]} />
            <meshBasicMaterial color="#d8f2ff" transparent opacity={0.5} />
          </mesh>

          {/* 5-pointed Star of Númenor + Meneltarma (submerges during Akallabêth) */}
          <group ref={numenorIslandRef} position={[-1.4, 0.04, 0.3]}>
            <mesh geometry={starGeo} castShadow receiveShadow>
              <meshToonMaterial color="#678c62" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 1.4, 0]} castShadow>
              <coneGeometry args={[1.38, 2.3, 6]} />
              <meshToonMaterial color="#968f82" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 2.65, 0]}>
              <cylinderGeometry args={[0.14, 0.24, 0.45, 6]} />
              <meshStandardMaterial color="#f2ead9" />
            </mesh>
          </group>
        </group>
      )}

      {age.terraceStyle === 'middle-earth' && (
        <group>
          {/* Misty Mountains spine */}
          {[-4.2, -2.1, 0.2, 2.4].map((zOff, idx) => (
            <mesh key={idx} position={[-1.2 + idx * 0.3, 1.35, zOff]} castShadow>
              <coneGeometry args={[1.25, 2.6 + (idx % 2) * 0.65, 5]} />
              <meshToonMaterial color="#7d828a" gradientMap={toonMap} />
            </mesh>
          ))}

          {/* Orthanc 4-pronged Obsidian Pinnacle */}
          <group position={[-0.6, 0, 0.9]}>
            <mesh position={[0, 1.0, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.34, 2.0, 4]} />
              <meshToonMaterial color="#1f2128" gradientMap={toonMap} />
            </mesh>
          </group>

          {/* Minas Tirith Tiered White Citadel */}
          <group position={[2.2, 0, 1.1]}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.72, 0.88, 0.7, 7]} />
              <meshToonMaterial color="#e6dfd2" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 0.85, 0]} castShadow>
              <cylinderGeometry args={[0.45, 0.62, 0.55, 7]} />
              <meshToonMaterial color="#f2ece0" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 1.35, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.24, 0.65, 6]} />
              <meshToonMaterial color="#ffffff" gradientMap={toonMap} />
            </mesh>
          </group>

          {/* Mordor Ash Plateau */}
          <mesh position={[6.5, 0.35, -0.5]} receiveShadow>
            <cylinderGeometry args={[3.2, 3.6, 0.7, 7]} />
            <meshToonMaterial color="#3c3230" gradientMap={toonMap} />
          </mesh>

          {/* Barad-dûr + Eye of Sauron (collapses when Ring is destroyed) */}
          <group position={[5.6, 0.7, -2.0]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.35, 0.55, 1.3, 6]} />
              <meshToonMaterial color="#252024" gradientMap={toonMap} />
            </mesh>
            <group ref={baradDurSpireRef}>
              <mesh position={[0, 1.8, 0]} castShadow>
                <cylinderGeometry args={[0.18, 0.3, 1.2, 6]} />
                <meshToonMaterial color="#1b171b" gradientMap={toonMap} />
              </mesh>
              <mesh position={[0, 2.65, 0]}>
                <octahedronGeometry args={[0.26, 0]} />
                <meshStandardMaterial
                  ref={sauronEyeMatRef}
                  color="#ff5514"
                  emissive="#ff5514"
                  emissiveIntensity={1.45}
                />
              </mesh>
            </group>
          </group>

          {/* Mount Doom (Orodruin) with animated magma crater */}
          <group position={[7.4, 0.7, 0.4]}>
            <mesh position={[0, 1.05, 0]} castShadow>
              <coneGeometry args={[1.3, 2.1, 7]} />
              <meshToonMaterial color="#2f2524" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 1.98, 0]} rotation={[-Math.PI / 2, 0, 0]} material={magmaMat}>
              <circleGeometry args={[0.45, 14]} />
            </mesh>
          </group>
        </group>
      )}

      {age.terraceStyle === 'havens' && (
        <group>
          <mesh position={[-1.2, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat}>
            <circleGeometry args={[6.9, 32]} />
          </mesh>
          <mesh position={[1.4, 0.2, 0.4]} castShadow receiveShadow>
            <boxGeometry args={[5.2, 0.32, 1.4]} />
            <meshToonMaterial color="#ebe2cf" gradientMap={toonMap} />
          </mesh>
          {/* White Swan-Ship gliding westward */}
          <group ref={swanShipRef} position={[-2.4, 0.18, 0.4]} rotation={[0, -0.5, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.52, 0.28, 1.45]} />
              <meshToonMaterial color="#f5f0e6" gradientMap={toonMap} />
            </mesh>
            <mesh position={[0, 0.65, 0]} castShadow>
              <coneGeometry args={[0.48, 1.1, 3]} />
              <meshStandardMaterial color="#ffffff" emissive="#d9ecff" emissiveIntensity={0.45} />
            </mesh>
          </group>
          {/* Subtle Straight Road golden shimmer arc */}
          <mesh position={[-4.5, 1.2, -1.2]} rotation={[0.2, 0.6, 0.15]}>
            <torusGeometry args={[2.6, 0.05, 8, 32, Math.PI * 0.65]} />
            <meshStandardMaterial color="#ffe5a3" emissive="#f5c451" emissiveIntensity={0.75} />
          </mesh>
        </group>
      )}
    </group>
  );
}

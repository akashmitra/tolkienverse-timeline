import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AGE_BY_ID } from '../data/ages';
import { useTimelineStore } from '../store/timelineStore';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  varying vec3 vWorldPosition;

  void main() {
    float h = normalize(vWorldPosition).y;
    float t = smoothstep(-0.25, 0.65, h);
    vec3 col = mix(uHorizonColor, uTopColor, t);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function AtmosphericSky() {
  const { scene } = useThree();
  const activeAgeId = useTimelineStore((s) => s.activeAgeId);
  const theme = useTimelineStore((s) => s.theme);

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const rimRef = useRef<THREE.DirectionalLight>(null);
  const starsRef = useRef<THREE.Points>(null);

  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTopColor: { value: new THREE.Color('#060714') },
          uHorizonColor: { value: new THREE.Color('#181436') },
        },
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
      }),
    [],
  );

  // Scratch colors to avoid per-frame allocations
  const targetTop = useRef(new THREE.Color());
  const targetHorizon = useRef(new THREE.Color());
  const targetFog = useRef(new THREE.Color());
  const targetAmbient = useRef(new THREE.Color());
  const targetSun = useRef(new THREE.Color());

  // Subtle starfield / parchment dust particles
  const starGeometry = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const seed = (i + 1) * 12.9898;
      const rx = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(seed * 1.7) * 23421.631) % 1 + 1) % 1;
      const rz = ((Math.sin(seed * 2.3) * 19283.412) % 1 + 1) % 1;
      positions[i * 3] = (rx - 0.5) * 180 + 5;
      positions[i * 3 + 1] = ry * 48 - 4;
      positions[i * 3 + 2] = (rz - 0.5) * 160;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((_, delta) => {
    const age = AGE_BY_ID[activeAgeId];
    const palette = theme === 'dark' ? age.darkPalette : age.lightPalette;
    const lerpAlpha = 1 - Math.exp(-delta * 3.5);

    targetTop.current.set(palette.skyTop);
    targetHorizon.current.set(palette.skyHorizon);
    targetFog.current.set(palette.fogColor);
    targetAmbient.current.set(palette.ambientColor);
    targetSun.current.set(palette.sunColor);

    skyMaterial.uniforms.uTopColor.value.lerp(targetTop.current, lerpAlpha);
    skyMaterial.uniforms.uHorizonColor.value.lerp(targetHorizon.current, lerpAlpha);

    if (scene.fog && scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(targetFog.current, lerpAlpha);
      scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, palette.fogNear, lerpAlpha);
      scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, palette.fogFar, lerpAlpha);
    }

    if (ambientRef.current) {
      ambientRef.current.color.lerp(targetAmbient.current, lerpAlpha);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        palette.ambientIntensity,
        lerpAlpha,
      );
    }

    if (sunRef.current) {
      sunRef.current.color.lerp(targetSun.current, lerpAlpha);
      sunRef.current.intensity = THREE.MathUtils.lerp(
        sunRef.current.intensity,
        palette.sunIntensity,
        lerpAlpha,
      );
    }

    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.004;
      const mat = starsRef.current.material as THREE.PointsMaterial;
      const targetOpacity = theme === 'dark' ? 0.65 : 0.25;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, lerpAlpha);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#121028', 45, 135]} />
      <mesh material={skyMaterial} scale={[220, 220, 220]}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      <ambientLight ref={ambientRef} intensity={0.75} color="#7a72c8" />
      <directionalLight
        ref={sunRef}
        position={[45, 65, 32]}
        intensity={1.6}
        color="#ffe3a3"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={5}
        shadow-camera-far={200}
        shadow-camera-left={-80}
        shadow-camera-right={80}
        shadow-camera-top={80}
        shadow-camera-bottom={-80}
        shadow-bias={-0.0005}
      />
      <directionalLight
        ref={rimRef}
        position={[-40, 25, -35]}
        intensity={theme === 'dark' ? 0.55 : 0.35}
        color={theme === 'dark' ? '#6c8cd5' : '#fff0cf'}
      />

      <points ref={starsRef} geometry={starGeometry}>
        <pointsMaterial
          size={theme === 'dark' ? 0.42 : 0.32}
          color={theme === 'dark' ? '#f7e7bd' : '#a8874e'}
          transparent
          opacity={0.65}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  );
}

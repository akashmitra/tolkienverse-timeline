import * as THREE from 'three';

let cachedToonGradient: THREE.DataTexture | null = null;
let cachedPainterlyBump: THREE.DataTexture | null = null;

/**
 * 5-stop painterly cel/gouache gradient map for MeshToonMaterial.
 * Smooth stepped transitions keep shadows soft while preserving stylized bands.
 */
export function getPainterlyGradientMap(): THREE.DataTexture {
  if (cachedToonGradient) return cachedToonGradient;
  const stops = new Uint8Array([82, 128, 178, 224, 255]);
  const tex = new THREE.DataTexture(stops, stops.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  cachedToonGradient = tex;
  return tex;
}

/**
 * Deterministic procedural brush-stroke / parchment-grain texture used as subtle
 * bump & roughness variation on isometric plateaus.
 */
export function getPainterlyGrainTexture(): THREE.DataTexture {
  if (cachedPainterlyBump) return cachedPainterlyBump;
  const size = 128;
  const data = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const stroke =
        Math.sin(x * 0.24 + Math.cos(y * 0.17) * 1.8) * 0.35 +
        Math.cos(y * 0.31 + Math.sin(x * 0.13) * 1.5) * 0.35;
      const hash = (((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) + 1) % 1;
      const val = Math.floor(THREE.MathUtils.clamp((0.5 + stroke * 0.28 + (hash - 0.5) * 0.22) * 255, 0, 255));
      data[idx] = val;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RedFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  cachedPainterlyBump = tex;
  return tex;
}

const WATER_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmp;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 1.35 + uTime * 1.8) * cos(pos.y * 1.2 + uTime * 1.4);
    pos.z += wave * uWaveAmp;
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uShallowColor;
  uniform vec3 uFoamColor;
  uniform float uFoamThreshold;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uvCentered = vUv * 2.0 - 1.0;
    float radial = length(uvCentered);

    float n1 = noise(vWorldPos.xz * 0.75 + vec2(uTime * 0.25, -uTime * 0.18));
    float n2 = noise(vWorldPos.xz * 1.6 - vec2(uTime * 0.35, uTime * 0.22));
    float caustic = n1 * 0.6 + n2 * 0.4;

    vec3 col = mix(uDeepColor, uShallowColor, smoothstep(0.25, 0.85, caustic));

    // Painterly stepped ripple bands & edge foam
    float rippleRing = sin(radial * 18.0 - uTime * 2.1 + caustic * 3.0);
    float foamMask = smoothstep(uFoamThreshold, 1.0, caustic) * 0.55 +
                     smoothstep(0.84, 0.98, radial) * 0.6 +
                     smoothstep(0.85, 0.98, rippleRing) * 0.18;
    col = mix(col, uFoamColor, clamp(foamMask, 0.0, 0.85));

    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createStylizedWaterMaterial(options?: {
  deepColor?: string;
  shallowColor?: string;
  foamColor?: string;
  waveAmp?: number;
  opacity?: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uWaveAmp: { value: options?.waveAmp ?? 0.045 },
      uDeepColor: { value: new THREE.Color(options?.deepColor ?? '#15445e') },
      uShallowColor: { value: new THREE.Color(options?.shallowColor ?? '#2f7a96') },
      uFoamColor: { value: new THREE.Color(options?.foamColor ?? '#d9f2fa') },
      uFoamThreshold: { value: 0.74 },
      uOpacity: { value: options?.opacity ?? 0.92 },
    },
    vertexShader: WATER_VERTEX,
    fragmentShader: WATER_FRAGMENT,
  });
}

const MAGMA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const MAGMA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(41.1, 289.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    float n = noise(vWorldPos.xz * 1.4 + vec2(0.0, -uTime * 0.45));
    float veins = smoothstep(0.42, 0.78, n);
    vec3 crust = vec3(0.18, 0.07, 0.06);
    vec3 ember = vec3(1.0, 0.36, 0.08);
    vec3 core = vec3(1.0, 0.85, 0.35);
    vec3 col = mix(crust, ember, veins * uIntensity);
    col = mix(col, core, smoothstep(0.76, 0.95, n) * uIntensity);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createMagmaMaterial(intensity = 1.0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: intensity },
    },
    vertexShader: MAGMA_VERTEX,
    fragmentShader: MAGMA_FRAGMENT,
  });
}

const MIST_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MIST_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSeed;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float edgeFade = 1.0 - smoothstep(0.35, 0.98, length(centered));
    float cloud = fbm(vUv * 3.4 + vec2(uTime * 0.03 + uSeed, uTime * 0.015));
    float alpha = smoothstep(0.38, 0.82, cloud) * edgeFade * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export function createMistMaterial(seed = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#8ea2c4') },
      uOpacity: { value: 0.22 },
      uSeed: { value: seed },
    },
    vertexShader: MIST_VERTEX,
    fragmentShader: MIST_FRAGMENT,
  });
}

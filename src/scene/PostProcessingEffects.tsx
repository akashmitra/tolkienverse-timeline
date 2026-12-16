import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useTimelineStore } from '../store/timelineStore';

export function PostProcessingEffects() {
  const theme = useTimelineStore((s) => s.theme);
  const isDark = theme === 'dark';

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={isDark ? 0.75 : 0.92}
        luminanceSmoothing={0.25}
        intensity={isDark ? 0.62 : 0.22}
      />
      <Vignette
        eskil={false}
        offset={isDark ? 0.22 : 0.3}
        darkness={isDark ? 0.45 : 0.14}
      />
    </EffectComposer>
  );
}

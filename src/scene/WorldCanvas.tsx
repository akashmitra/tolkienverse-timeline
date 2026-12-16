import { Canvas } from '@react-three/fiber';
import { AGES } from '../data/ages';
import { AtmosphericSky } from './AtmosphericSky';
import { BridgeConnector } from './BridgeConnector';
import { CameraRig } from './CameraRig';
import { EventMonuments } from './EventMonuments';
import { MistLayers } from './MistLayers';
import { PostProcessingEffects } from './PostProcessingEffects';
import { TerraceIsland } from './TerraceIsland';
import { ThreadsOfFate } from './ThreadsOfFate';

export function WorldCanvas() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        shadows
        orthographic
        camera={{
          zoom: 26,
          near: -250,
          far: 500,
          position: [-20.4, 44.05, -9.1],
        }}
        dpr={[1, 2]}
        gl={{ antialias: true }}
      >
        <CameraRig />
        <AtmosphericSky />
        <group>
          {AGES.map((age) => (
            <TerraceIsland key={age.id} age={age} />
          ))}
          <BridgeConnector />
          <MistLayers />
          <ThreadsOfFate />
          <EventMonuments />
        </group>
        <PostProcessingEffects />
      </Canvas>
      <div
        className="canvas-vignette"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      />
    </div>
  );
}

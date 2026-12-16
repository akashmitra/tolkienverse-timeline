import { Canvas } from '@react-three/fiber';
import { AGES } from '../data/ages';
import { AtmosphericSky } from './AtmosphericSky';
import { BridgeConnector } from './BridgeConnector';
import { CameraRig } from './CameraRig';
import { EventMonuments } from './EventMonuments';
import { TerraceIsland } from './TerraceIsland';

export function WorldCanvas() {
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
        <CameraRig />
        <AtmosphericSky />
        <group>
          {AGES.map((age) => (
            <TerraceIsland key={age.id} age={age} />
          ))}
          <BridgeConnector />
          <EventMonuments />
        </group>
      </Canvas>
      <div
        className="canvas-vignette"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      />
    </div>
  );
}

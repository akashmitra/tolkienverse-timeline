import { useEffect, useRef } from 'react';
import { OrthographicCamera } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimelineStore } from '../store/timelineStore';
import { sampleTimelinePosition } from './timelineSpline';

const BASE_DISTANCE = 44;
const BASE_YAW = Math.PI / 4; // 45° isometric azimuth
const BASE_PITCH = 0.6154797; // ~35.264° classic isometric elevation

export function CameraRig() {
  const cameraRef = useRef<THREE.OrthographicCamera>(null);
  const { gl } = useThree();

  const currentProgress = useRef(useTimelineStore.getState().timelineProgress);
  const currentZoom = useRef(useTimelineStore.getState().zoomLevel);
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);

  const focalPoint = useRef(new THREE.Vector3());
  const camOffset = useRef(new THREE.Vector3());

  // Pointer drag orbit + scroll timeline scrubbing
  useEffect(() => {
    const dom = gl.domElement;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const store = useTimelineStore.getState();
      if (e.ctrlKey || e.metaKey) {
        store.adjustZoom(-e.deltaY * 0.025);
      } else {
        const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
        store.nudgeProgress(delta * 0.00018);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const { orbitOffset, setOrbitOffset } = useTimelineStore.getState();
      setOrbitOffset(orbitOffset.yaw - dx * 0.004, orbitOffset.pitch + dy * 0.003);
    };

    const handlePointerUp = () => {
      dragging = false;
    };

    const handleDoubleClick = () => {
      useTimelineStore.getState().resetCameraView();
    };

    dom.addEventListener('wheel', handleWheel, { passive: false });
    dom.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    dom.addEventListener('dblclick', handleDoubleClick);

    return () => {
      dom.removeEventListener('wheel', handleWheel);
      dom.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      dom.removeEventListener('dblclick', handleDoubleClick);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const cam = cameraRef.current;
    if (!cam) return;

    const state = useTimelineStore.getState();
    const dampLambda = 6.5;

    currentProgress.current = THREE.MathUtils.damp(
      currentProgress.current,
      state.timelineProgress,
      dampLambda,
      delta,
    );
    currentZoom.current = THREE.MathUtils.damp(
      currentZoom.current,
      state.zoomLevel,
      8,
      delta,
    );
    currentYaw.current = THREE.MathUtils.damp(
      currentYaw.current,
      state.orbitOffset.yaw,
      8,
      delta,
    );
    currentPitch.current = THREE.MathUtils.damp(
      currentPitch.current,
      state.orbitOffset.pitch,
      8,
      delta,
    );

    sampleTimelinePosition(currentProgress.current, focalPoint.current);

    const yaw = BASE_YAW + currentYaw.current;
    const pitch = THREE.MathUtils.clamp(BASE_PITCH + currentPitch.current, 0.25, 1.15);

    const cosPitch = Math.cos(pitch);
    camOffset.current.set(
      Math.sin(yaw) * cosPitch * BASE_DISTANCE,
      Math.sin(pitch) * BASE_DISTANCE,
      Math.cos(yaw) * cosPitch * BASE_DISTANCE,
    );

    cam.position.copy(focalPoint.current).add(camOffset.current);
    cam.lookAt(focalPoint.current);

    if (Math.abs(cam.zoom - currentZoom.current) > 0.005) {
      cam.zoom = currentZoom.current;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <OrthographicCamera
      ref={cameraRef}
      makeDefault
      zoom={26}
      near={-250}
      far={500}
      position={[-14, 42, -4]}
    />
  );
}

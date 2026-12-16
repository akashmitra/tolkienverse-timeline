import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useTimelineStore } from '../store/timelineStore';
import { sampleTimelinePosition } from './timelineSpline';

const BASE_DISTANCE = 44;
const BASE_YAW = Math.PI / 4; // 45° isometric azimuth
const BASE_PITCH = 0.6154797; // ~35.264° classic isometric elevation
const WORLD_UP = new THREE.Vector3(0, 1, 0);

export function CameraRig() {
  const { gl, camera, size } = useThree();

  const currentProgress = useRef(useTimelineStore.getState().timelineProgress);
  const currentZoom = useRef(useTimelineStore.getState().zoomLevel);
  const currentYaw = useRef(0);
  const currentPitch = useRef(0);
  const currentDrawerShift = useRef(0);

  const focalPoint = useRef(new THREE.Vector3());
  const camOffset = useRef(new THREE.Vector3());
  const viewDir = useRef(new THREE.Vector3());
  const screenRight = useRef(new THREE.Vector3());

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
    const ortho = camera as THREE.OrthographicCamera;
    if (!ortho || !('isOrthographicCamera' in ortho)) return;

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

    // Shift focal point slightly right in screen space when LoreDrawer is open on wide screens
    const targetDrawerShift =
      state.selectedEventId && size.width >= 960 ? 3.8 : 0;
    currentDrawerShift.current = THREE.MathUtils.damp(
      currentDrawerShift.current,
      targetDrawerShift,
      6.5,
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

    if (currentDrawerShift.current > 0.01) {
      viewDir.current.copy(camOffset.current).negate().normalize();
      screenRight.current.crossVectors(viewDir.current, WORLD_UP).normalize();
      focalPoint.current.addScaledVector(screenRight.current, currentDrawerShift.current);
    }

    ortho.position.copy(focalPoint.current).add(camOffset.current);
    ortho.lookAt(focalPoint.current);

    if (Math.abs(ortho.zoom - currentZoom.current) > 0.005) {
      ortho.zoom = currentZoom.current;
      ortho.updateProjectionMatrix();
    }
  });

  return null;
}

"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

type CameraRigProps = {
  progress: number;
  reducedMotion: boolean;
  activeSection: number;
};

type Pose = {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  tilt: number;
};

const BEATS: Pose[] = [
  { x: 0.58, y: 0.24, z: 2.92, lookX: 0.02, lookY: 0.06, lookZ: 0, tilt: 0.015 }, // Hero close orbit
  { x: 0.2, y: 0.42, z: 3.95, lookX: 0.01, lookY: 0.11, lookZ: 0, tilt: 0.008 }, // About pullback
  { x: -0.48, y: 0.3, z: 3.85, lookX: -0.08, lookY: 0.08, lookZ: 0, tilt: -0.012 }, // Services lateral glide
  { x: -0.1, y: 0.18, z: 2.9, lookX: -0.02, lookY: 0.04, lookZ: 0, tilt: 0.012 }, // Gallery push in
  { x: 0.02, y: 0.15, z: 3.62, lookX: 0, lookY: 0.02, lookZ: 0, tilt: 0.001 }, // Booking calm
  { x: 0.08, y: 0.66, z: 4.32, lookX: 0, lookY: 0.25, lookZ: 0, tilt: 0.01 }, // Contact ascend
];

function interpolatePose(progress: number): Pose {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  const segmentCount = BEATS.length - 1;
  const scaled = clamped * segmentCount;
  const index = Math.min(Math.floor(scaled), segmentCount - 1);
  const localT = scaled - index;
  const a = BEATS[index];
  const b = BEATS[index + 1];
  const eased = THREE.MathUtils.smoothstep(localT, 0, 1);

  return {
    x: THREE.MathUtils.lerp(a.x, b.x, eased),
    y: THREE.MathUtils.lerp(a.y, b.y, eased),
    z: THREE.MathUtils.lerp(a.z, b.z, eased),
    lookX: THREE.MathUtils.lerp(a.lookX, b.lookX, eased),
    lookY: THREE.MathUtils.lerp(a.lookY, b.lookY, eased),
    lookZ: THREE.MathUtils.lerp(a.lookZ, b.lookZ, eased),
    tilt: THREE.MathUtils.lerp(a.tilt, b.tilt, eased),
  };
}

export function CameraRig({ progress, reducedMotion, activeSection }: CameraRigProps) {
  const lookAt = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const current = useMemo(() => new THREE.Vector3(0.45, 0.28, 3.3), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const lookCurrent = useMemo(() => new THREE.Vector3(0, 0.1, 0), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, clock }) => {
    const pose = interpolatePose(progress);
    const calmFactor = activeSection === 4 ? 0.28 : 1;
    const sectionPunch = activeSection === 0 ? 1.15 : activeSection === 2 ? 1.08 : 1;
    const breathX = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.24) * 0.025 * calmFactor;
    const breathY = reducedMotion ? 0 : Math.cos(clock.elapsedTime * 0.17) * 0.018 * calmFactor;
    const breathZ = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.11) * 0.03 * calmFactor;
    const orbit = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.21) * 0.03 * sectionPunch;

    target.set(pose.x + breathX + orbit, pose.y + breathY, pose.z + breathZ);
    lookTarget.set(pose.lookX, pose.lookY, pose.lookZ);

    current.lerp(target, activeSection === 4 ? 0.04 : 0.06);
    lookCurrent.lerp(lookTarget, 0.08);
    camera.position.copy(current);
    lookAt.copy(lookCurrent);
    camera.lookAt(lookAt);
    camera.rotation.z = pose.tilt;
  });

  return null;
}

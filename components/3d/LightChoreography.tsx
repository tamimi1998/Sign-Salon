"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type LightChoreographyProps = {
  progress: number;
  activeSection: number;
  reducedMotion: boolean;
  lowDetail: boolean;
};

export function LightChoreography({
  progress,
  activeSection,
  reducedMotion,
  lowDetail,
}: LightChoreographyProps) {
  const key = useRef<THREE.PointLight>(null);
  const fill = useRef<THREE.PointLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const motion = reducedMotion ? 0.2 : 1;
    const sectionEnergy =
      activeSection === 0 ? 1.2 : activeSection === 2 ? 1.16 : activeSection === 4 ? 0.55 : 0.9;

    if (key.current) {
      target.set(
        THREE.MathUtils.lerp(-0.35, 0.45, progress) + Math.sin(t * 0.33) * 0.28 * motion,
        1.25 + Math.cos(t * 0.28) * 0.2 * motion,
        1.3 + Math.sin(t * 0.21) * 0.2 * motion,
      );
      key.current.position.lerp(target, 0.08);
      key.current.intensity = THREE.MathUtils.lerp(
        key.current.intensity,
        (lowDetail ? 0.24 : 0.4) * sectionEnergy,
        delta * 4,
      );
    }

    if (fill.current) {
      fill.current.position.x = Math.cos(t * 0.2) * 1.35;
      fill.current.position.y = 0.35 + Math.sin(t * 0.17) * 0.18 * motion;
      fill.current.intensity = (lowDetail ? 0.12 : 0.2) * (sectionEnergy * 0.92);
    }

    if (rim.current) {
      rim.current.position.x = Math.sin(t * 0.22) * 0.9;
      rim.current.position.z = -1.8 + Math.cos(t * 0.19) * 0.28;
      rim.current.intensity = (lowDetail ? 0.16 : 0.3) * sectionEnergy;
    }
  });

  return (
    <>
      <pointLight ref={key} position={[0.1, 1.2, 1.25]} distance={5.8} intensity={0.38} color="#f4dfb2" />
      <pointLight ref={fill} position={[-1.2, 0.4, 1.1]} distance={4.9} intensity={0.18} color="#e9edf6" />
      <pointLight ref={rim} position={[0, 0.6, -1.8]} distance={5.2} intensity={0.26} color="#b79a5a" />
    </>
  );
}

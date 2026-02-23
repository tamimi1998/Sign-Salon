"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type AtmosphericVeilProps = {
  progress: number;
  activeSection: number;
  reducedMotion: boolean;
};

export function AtmosphericVeil({ progress, activeSection, reducedMotion }: AtmosphericVeilProps) {
  const nearVeil = useRef<THREE.Mesh>(null);
  const farVeil = useRef<THREE.Mesh>(null);
  const nearMat = useRef<THREE.MeshBasicMaterial>(null);
  const farMat = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const motion = reducedMotion ? 0.2 : 1;
    const heroGlow = activeSection === 0 ? 1 : 0.55;

    if (nearVeil.current) {
      nearVeil.current.position.x = THREE.MathUtils.lerp(-1.8, 1.6, progress);
      nearVeil.current.position.y = 0.2 + Math.sin(t * 0.18) * 0.16 * motion;
      nearVeil.current.rotation.z = Math.sin(t * 0.12) * 0.16 * motion;
    }

    if (farVeil.current) {
      farVeil.current.position.x = THREE.MathUtils.lerp(1.5, -1.2, progress);
      farVeil.current.position.y = -0.15 + Math.cos(t * 0.16) * 0.12 * motion;
      farVeil.current.rotation.z = -Math.cos(t * 0.1) * 0.1 * motion;
    }

    if (nearMat.current) {
      nearMat.current.opacity = 0.06 * heroGlow;
    }
    if (farMat.current) {
      farMat.current.opacity = 0.045 * (activeSection === 4 ? 0.65 : 1);
    }
  });

  return (
    <group>
      <mesh ref={nearVeil} position={[-1.5, 0.2, -2.8]}>
        <planeGeometry args={[3.5, 2.2]} />
        <meshBasicMaterial
          ref={nearMat}
          color="#c8ae72"
          transparent
          opacity={0.06}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={farVeil} position={[1.4, -0.1, -3.4]}>
        <planeGeometry args={[4.2, 2.4]} />
        <meshBasicMaterial
          ref={farMat}
          color="#efe6cf"
          transparent
          opacity={0.045}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

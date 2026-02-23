"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type FloatingDiamondsProps = {
  progress: number;
  activeSection: number;
  reducedMotion: boolean;
  lowDetail: boolean;
};

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export function FloatingDiamonds({
  progress,
  activeSection,
  reducedMotion,
  lowDetail,
}: FloatingDiamondsProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const holder = useRef<THREE.Group>(null);
  const count = lowDetail ? 9 : 16;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const base = i + 1;
        return {
          x: (pseudoRandom(base * 11) - 0.5) * 3.1,
          y: (pseudoRandom(base * 13) - 0.5) * 2.2,
          z: -1.95 + pseudoRandom(base * 17) * 2.5,
          scale: 0.05 + pseudoRandom(base * 19) * (lowDetail ? 0.08 : 0.13),
          speed: 0.35 + pseudoRandom(base * 23) * 0.5,
          phase: pseudoRandom(base * 29) * Math.PI * 2,
        };
      }),
    [count, lowDetail],
  );

  useFrame(({ clock }) => {
    if (!mesh.current || !holder.current) {
      return;
    }

    const t = clock.getElapsedTime();
    const motion = reducedMotion ? 0.25 : 1;
    const sectionEnergy =
      activeSection === 0 ? 1.2 : activeSection === 3 ? 1.12 : activeSection === 4 ? 0.5 : 0.86;

    holder.current.position.x = THREE.MathUtils.lerp(-0.25, 0.22, progress);
    holder.current.position.y = THREE.MathUtils.lerp(0.22, -0.08, progress);

    for (let i = 0; i < seeds.length; i += 1) {
      const s = seeds[i];
      dummy.position.set(
        s.x + Math.sin(t * s.speed + s.phase) * 0.22 * motion,
        s.y + Math.cos(t * (s.speed * 0.8) + s.phase) * 0.16 * motion,
        s.z + Math.sin(t * (s.speed * 0.45) + s.phase) * 0.12 * motion,
      );
      dummy.rotation.set(
        t * 0.24 * s.speed * sectionEnergy * motion,
        t * 0.38 * s.speed * sectionEnergy * motion,
        t * 0.2 * s.speed * motion,
      );
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }

    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={holder}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
        <octahedronGeometry args={[1, 0]} />
        <meshPhysicalMaterial
          color="#f4ecd7"
          roughness={0.1}
          metalness={0.04}
          transparent
          opacity={0.78}
          clearcoat={0.9}
          reflectivity={0.42}
        />
      </instancedMesh>
    </group>
  );
}

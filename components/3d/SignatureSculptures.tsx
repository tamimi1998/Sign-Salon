"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type SignatureSculpturesProps = {
  progress: number;
  activeSection: number;
  reducedMotion: boolean;
  lowDetail: boolean;
};

export function SignatureSculptures({
  progress,
  activeSection,
  reducedMotion,
  lowDetail,
}: SignatureSculpturesProps) {
  const group = useRef<THREE.Group>(null);
  const orbA = useRef<THREE.Mesh>(null);
  const orbB = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const accentLight = useRef<THREE.PointLight>(null);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    if (!group.current || !orbA.current || !orbB.current || !ring.current) {
      return;
    }

    const t = clock.getElapsedTime();
    const motion = reducedMotion ? 0.15 : 1;
    const sectionEnergy =
      activeSection === 0 ? 1.12 : activeSection === 2 ? 1.18 : activeSection === 4 ? 0.45 : 0.85;

    target.set(
      THREE.MathUtils.lerp(-0.45, 0.5, progress),
      THREE.MathUtils.lerp(0.2, -0.05, progress),
      THREE.MathUtils.lerp(-1.15, -0.25, progress),
    );
    group.current.position.lerp(target, 0.06);

    group.current.rotation.y += delta * 0.07 * motion;
    group.current.rotation.x = Math.sin(t * 0.18) * 0.04 * motion;

    orbA.current.position.y = Math.sin(t * 0.55) * 0.12 * motion;
    orbA.current.rotation.x += delta * 0.22 * sectionEnergy * motion;
    orbA.current.rotation.y += delta * 0.34 * sectionEnergy * motion;

    orbB.current.position.y = Math.cos(t * 0.48 + 0.8) * 0.09 * motion;
    orbB.current.rotation.y -= delta * 0.16 * sectionEnergy * motion;

    ring.current.rotation.z += delta * 0.24 * motion;
    ring.current.rotation.x = Math.sin(t * 0.28) * 0.14 * motion;

    if (accentLight.current) {
      accentLight.current.intensity = 0.24 + sectionEnergy * 0.24;
      accentLight.current.position.set(
        Math.sin(t * 0.4) * 0.8,
        0.5 + Math.cos(t * 0.3) * 0.25,
        0.2,
      );
    }
  });

  return (
    <group ref={group}>
      <pointLight ref={accentLight} color="#d0b97a" distance={2.8} intensity={0.4} />

      <mesh ref={orbA} position={[-0.9, 0.2, 0]} scale={lowDetail ? 0.62 : 0.8}>
        <icosahedronGeometry args={[0.38, lowDetail ? 1 : 2]} />
        <meshStandardMaterial
          color="#d7c18a"
          roughness={0.36}
          metalness={0.22}
          emissive="#6a5b31"
          emissiveIntensity={0.08}
        />
      </mesh>

      <mesh ref={orbB} position={[0.9, -0.05, -0.35]} scale={lowDetail ? 0.78 : 1}>
        <sphereGeometry args={[0.32, lowDetail ? 18 : 28, lowDetail ? 14 : 24]} />
        <meshPhysicalMaterial
          color="#f4efdd"
          roughness={0.12}
          metalness={0.02}
          transparent
          opacity={0.78}
          clearcoat={0.92}
          reflectivity={0.44}
        />
      </mesh>

      <mesh ref={ring} position={[0.1, 0, -0.52]} scale={lowDetail ? 0.85 : 1}>
        <torusGeometry args={[0.9, 0.03, lowDetail ? 10 : 16, lowDetail ? 44 : 72]} />
        <meshStandardMaterial
          color="#baa469"
          roughness={0.4}
          metalness={0.34}
          emissive="#66572D"
          emissiveIntensity={0.05}
        />
      </mesh>
    </group>
  );
}

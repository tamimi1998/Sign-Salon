"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type GlassPanelsProps = {
  progress: number;
  reducedMotion: boolean;
  activeSection: number;
};

export function GlassPanels({ progress, reducedMotion, activeSection }: GlassPanelsProps) {
  const group = useRef<THREE.Group>(null);
  const galleryGroup = useRef<THREE.Group>(null);
  const panelA = useRef<THREE.MeshPhysicalMaterial>(null);
  const panelB = useRef<THREE.MeshPhysicalMaterial>(null);
  const panelC = useRef<THREE.MeshPhysicalMaterial>(null);
  const panelD = useRef<THREE.MeshPhysicalMaterial>(null);
  const panelE = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame(({ clock }) => {
    if (!group.current) {
      return;
    }

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const sectionDrift =
      activeSection === 2 ? 0.12 : activeSection === 3 ? -0.08 : activeSection === 5 ? 0.06 : 0;
    group.current.rotation.y =
      THREE.MathUtils.lerp(-0.06, 0.08, progress) +
      Math.sin(t * 0.18) * 0.01 +
      sectionDrift * 0.08;
    group.current.position.y = THREE.MathUtils.lerp(-0.15, 0.18, progress) + sectionDrift * 0.1;
    group.current.position.x = Math.sin(t * 0.12) * 0.06;
    const visible = activeSection >= 2 ? 1 : 0;
    const opacityFactor = THREE.MathUtils.lerp(0.06, 1, visible);
    if (panelA.current) panelA.current.opacity = 0.24 * opacityFactor;
    if (panelB.current) panelB.current.opacity = 0.18 * opacityFactor;
    if (panelC.current) panelC.current.opacity = 0.12 * opacityFactor;
    if (panelD.current) panelD.current.opacity = 0.16 * (activeSection >= 3 ? 1 : 0.04);
    if (panelE.current) panelE.current.opacity = 0.1 * (activeSection >= 3 ? 1 : 0.04);

    if (galleryGroup.current) {
      galleryGroup.current.position.x = THREE.MathUtils.lerp(0.8, -0.25, progress);
      galleryGroup.current.position.y = Math.sin(t * 0.15) * 0.08;
      galleryGroup.current.rotation.y = Math.sin(t * 0.14) * 0.06;
    }
  });

  return (
    <group>
      <group ref={group}>
        <mesh position={[-1.65, 0.48, -0.95]} rotation={[0, 0.3, 0]}>
          <planeGeometry args={[1.1, 1.6]} />
          <meshPhysicalMaterial
            ref={panelA}
            color="#ffffff"
            roughness={0.08}
            metalness={0.05}
            transparent
            opacity={0.24}
            clearcoat={0.85}
            reflectivity={0.32}
          />
        </mesh>
        <mesh position={[1.7, -0.28, -1.35]} rotation={[0, -0.26, 0]}>
          <planeGeometry args={[1.15, 1.45]} />
          <meshPhysicalMaterial
            ref={panelB}
            color="#fffaf0"
            roughness={0.1}
            metalness={0.05}
            transparent
            opacity={0.18}
            clearcoat={0.8}
            reflectivity={0.3}
          />
        </mesh>
        <mesh position={[0.2, 0.15, -2.1]} rotation={[0, -0.08, 0]}>
          <planeGeometry args={[0.9, 1.1]} />
          <meshPhysicalMaterial
            ref={panelC}
            color="#fffcf3"
            roughness={0.11}
            metalness={0.04}
            transparent
            opacity={0.12}
            clearcoat={0.78}
            reflectivity={0.22}
          />
        </mesh>
      </group>
      <group ref={galleryGroup}>
        <mesh position={[1.32, 0.35, -1.42]} rotation={[0.02, -0.44, 0]}>
          <boxGeometry args={[0.98, 1.28, 0.02]} />
          <meshPhysicalMaterial
            ref={panelD}
            color="#fff7e8"
            roughness={0.12}
            metalness={0.08}
            transparent
            opacity={0.16}
            clearcoat={0.92}
            reflectivity={0.36}
          />
        </mesh>
        <mesh position={[-1.1, -0.42, -1.74]} rotation={[0.04, 0.4, 0]}>
          <boxGeometry args={[0.8, 1.05, 0.02]} />
          <meshPhysicalMaterial
            ref={panelE}
            color="#fff9eb"
            roughness={0.13}
            metalness={0.05}
            transparent
            opacity={0.1}
            clearcoat={0.88}
            reflectivity={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}

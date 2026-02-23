"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type ParticlesProps = {
  reducedMotion: boolean;
  count?: number;
  activeSection?: number;
};

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

function buildLayer(
  particleCount: number,
  seedOffset: number,
  zRange: [number, number],
  spread = 1,
) {
  const values = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const i3 = i * 3;
    values[i3] = (pseudoRandom(seedOffset + i + 1) - 0.5) * (8 * spread);
    values[i3 + 1] = (pseudoRandom(seedOffset + i + 2) - 0.5) * (5.6 * spread);
    values[i3 + 2] = zRange[0] + pseudoRandom(seedOffset + i + 3) * (zRange[1] - zRange[0]);
  }
  return values;
}

export function Particles({ reducedMotion, count, activeSection = 0 }: ParticlesProps) {
  const nearPoints = useRef<THREE.Points>(null);
  const midPoints = useRef<THREE.Points>(null);
  const farPoints = useRef<THREE.Points>(null);
  const particleCount = count ?? (reducedMotion ? 70 : 180);

  const nearLayer = useMemo(
    () => buildLayer(particleCount, 10, [-0.25, 1.8], 0.8),
    [particleCount],
  );
  const midLayer = useMemo(
    () => buildLayer(particleCount, 200, [-1.6, 0.4], 1),
    [particleCount],
  );
  const farLayer = useMemo(
    () => buildLayer(particleCount, 500, [-3.4, -1.8], 1.25),
    [particleCount],
  );

  useFrame(({ clock }) => {
    const beatCalm = activeSection === 4 ? 0.4 : 1;
    const beatEnergy = activeSection === 0 ? 1.22 : activeSection === 3 ? 1.18 : 1;
    const speed = reducedMotion ? 0 : 0.022 * beatCalm;
    const elapsed = clock.getElapsedTime();

    if (nearPoints.current && !reducedMotion) {
      nearPoints.current.rotation.y = elapsed * speed * 1.1 * beatEnergy;
      nearPoints.current.position.x = Math.sin(elapsed * 0.13) * 0.08;
    }
    if (midPoints.current && !reducedMotion) {
      midPoints.current.rotation.y = -elapsed * speed * 0.7;
      midPoints.current.position.y = Math.cos(elapsed * 0.11) * 0.05;
    }
    if (farPoints.current && !reducedMotion) {
      farPoints.current.rotation.y = elapsed * speed * 0.35 * beatEnergy;
    }
  });

  const sectionScale =
    activeSection === 0 ? 1.12 : activeSection === 2 ? 0.9 : activeSection === 3 ? 1.08 : 1;

  return (
    <group scale={sectionScale}>
      <points ref={nearPoints}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nearLayer, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#7b6840"
          size={0.038}
          transparent
          opacity={0.45}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      <points ref={midPoints}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[midLayer, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#7d6a42"
          size={0.028}
          transparent
          opacity={0.3}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      <points ref={farPoints}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[farLayer, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#8a7446"
          size={0.02}
          transparent
          opacity={0.17}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}


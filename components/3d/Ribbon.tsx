"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type RibbonProps = {
  progress: number;
  shimmerPulse: number;
  reducedMotion: boolean;
  lowDetail?: boolean;
  activeSection: number;
};

export function Ribbon({
  progress,
  shimmerPulse,
  reducedMotion,
  lowDetail = false,
  activeSection,
}: RibbonProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const accentLight = useRef<THREE.PointLight>(null);
  const pulseTime = useRef(0);
  const introTime = useRef(0);
  const lastPulse = useRef(shimmerPulse);

  const curve = useMemo(() => {
    const points = [
      new THREE.Vector3(-1.3, 0.4, 0.5),
      new THREE.Vector3(-0.6, 0.95, -0.3),
      new THREE.Vector3(0.2, 0.1, 0.2),
      new THREE.Vector3(0.8, -0.5, -0.1),
      new THREE.Vector3(1.3, 0.2, 0.4),
    ];
    return new THREE.CatmullRomCurve3(points);
  }, []);

  const silkBumpMap = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y += 4) {
      const wave = Math.sin(y * 0.22) * 9;
      const shade = Math.floor(126 + wave);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, canvas.width, 2);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 3);
    return texture;
  }, []);

  useFrame((state, delta) => {
    if (!mesh.current || !material.current) {
      return;
    }

    if (shimmerPulse !== lastPulse.current) {
      pulseTime.current = 0.001;
      lastPulse.current = shimmerPulse;
    }

    const clamped = THREE.MathUtils.clamp(progress, 0, 1);
    const sectionEnergy = activeSection === 0 ? 1.1 : activeSection === 3 ? 1.2 : activeSection === 4 ? 0.5 : 1;
    mesh.current.rotation.y = THREE.MathUtils.lerp(-0.15, 0.2, clamped);
    mesh.current.position.y = THREE.MathUtils.lerp(0.05, -0.2, clamped);
    mesh.current.rotation.x = THREE.MathUtils.lerp(0.08, -0.03, clamped);
    if (!reducedMotion) {
      mesh.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.35) * 0.035 * sectionEnergy;
    }

    if (!reducedMotion && introTime.current < 1) {
      introTime.current = Math.min(1, introTime.current + delta / 2.5);
      const ease = THREE.MathUtils.smoothstep(introTime.current, 0, 1);
      mesh.current.scale.setScalar(0.74 + ease * 0.26);
      mesh.current.position.x = THREE.MathUtils.lerp(-0.25, 0, ease);
    } else {
      mesh.current.scale.setScalar(1);
    }

    if (!reducedMotion && pulseTime.current > 0) {
      pulseTime.current += delta * 1.5;
      const shimmer = Math.max(0, 1 - pulseTime.current);
      material.current.emissiveIntensity = 0.08 + shimmer * 0.4;
      const t = THREE.MathUtils.clamp(pulseTime.current, 0, 1);
      const point = curve.getPointAt(t);
      if (accentLight.current) {
        accentLight.current.position.copy(point);
        accentLight.current.intensity = 0.2 + shimmer * 0.95;
      }
      if (pulseTime.current >= 1) {
        pulseTime.current = 0;
      }
    } else {
      material.current.emissiveIntensity = 0.08 + sectionEnergy * 0.03;
      if (accentLight.current) {
        accentLight.current.intensity = 0.08 + sectionEnergy * 0.12;
      }
    }
  });

  return (
    <mesh ref={mesh}>
      <pointLight ref={accentLight} color="#d8be7a" distance={1.2} intensity={0} />
      <tubeGeometry args={[curve, lowDetail ? 72 : 96, 0.1, lowDetail ? 12 : 16, false]} />
      <meshStandardMaterial
        ref={material}
        color="#d6c389"
        roughness={0.54}
        metalness={0.28}
        bumpMap={silkBumpMap ?? undefined}
        bumpScale={0.02}
        emissive="#66572D"
        emissiveIntensity={0.1}
      />
    </mesh>
  );
}

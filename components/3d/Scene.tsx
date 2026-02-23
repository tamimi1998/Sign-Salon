"use client";

import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { useEffect, useState } from "react";
import { CameraRig } from "@/components/3d/CameraRig";
import { AtmosphericVeil } from "@/components/3d/AtmosphericVeil";
import { GlassPanels } from "@/components/3d/GlassPanels";
import { LightChoreography } from "@/components/3d/LightChoreography";
import { Particles } from "@/components/3d/Particles";
import { Ribbon } from "@/components/3d/Ribbon";

type SceneProps = {
  progress: number;
  reducedMotion: boolean;
  shimmerPulse: number;
  activeSection: number;
};

export function Scene({ progress, reducedMotion, shimmerPulse, activeSection }: SceneProps) {
  const [dpr, setDpr] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const syncViewport = () => {
      setDpr(Math.min(window.devicePixelRatio || 1, 1.5));
      setIsMobile(window.innerWidth < 768);
    };

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPrefersReducedMotion(media.matches);

    syncViewport();
    syncMotion();
    window.addEventListener("resize", syncViewport);
    media.addEventListener("change", syncMotion);
    return () => {
      window.removeEventListener("resize", syncViewport);
      media.removeEventListener("change", syncMotion);
    };
  }, []);

  const effectiveReducedMotion = reducedMotion || prefersReducedMotion;

  return (
    <div className="scene-shell" aria-hidden>
      <Canvas
        shadows={false}
        camera={{ position: [0, 0.2, 4.5], fov: 42 }}
        dpr={effectiveReducedMotion ? 1 : dpr}
      >
        <color attach="background" args={["#F5F2E1"]} />
        <fog attach="fog" args={["#F4F0DF", 3, 9]} />
        <ambientLight intensity={0.5} color="#fff7e8" />
        <directionalLight position={[2.2, 2.8, 2]} intensity={isMobile ? 0.75 : 0.95} color="#fff2dd" />
        <directionalLight position={[-2, 1.5, 2]} intensity={0.22} color="#e8edf5" />
        <directionalLight position={[0, 1.2, -2.6]} intensity={0.28} color="#b79a5a" />
        <pointLight
          position={[0.2, 1.6, 1.2]}
          intensity={isMobile ? 0.16 : 0.25}
          color="#f3dfb3"
          distance={5}
        />
        <LightChoreography
          progress={effectiveReducedMotion ? 0 : progress}
          activeSection={activeSection}
          reducedMotion={effectiveReducedMotion}
          lowDetail={isMobile}
        />
        <AtmosphericVeil
          progress={effectiveReducedMotion ? 0 : progress}
          activeSection={activeSection}
          reducedMotion={effectiveReducedMotion}
        />
        <Ribbon
          progress={effectiveReducedMotion ? 0 : progress}
          reducedMotion={effectiveReducedMotion}
          shimmerPulse={shimmerPulse}
          lowDetail={isMobile}
          activeSection={activeSection}
        />
        <GlassPanels
          progress={effectiveReducedMotion ? 0 : progress}
          reducedMotion={effectiveReducedMotion}
          activeSection={activeSection}
        />
        <Particles
          reducedMotion={effectiveReducedMotion}
          count={isMobile ? 72 : 140}
          activeSection={activeSection}
        />
        <CameraRig
          progress={effectiveReducedMotion ? 0 : progress}
          reducedMotion={effectiveReducedMotion}
          activeSection={activeSection}
        />
        <Environment preset="studio" />
      </Canvas>
      <div className="scene-vignette" />
    </div>
  );
}

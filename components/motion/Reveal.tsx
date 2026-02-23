"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  blur?: number;
  duration?: number;
  staggerChildren?: boolean;
};

export function Reveal({
  children,
  className,
  delay = 0,
  y = 16,
  blur = 8,
  duration = 0.9,
  staggerChildren = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      gsap.set(element, { opacity: 1, y: 0, filter: "blur(0px)" });
      return;
    }

    const run = () => {
      if (staggerChildren) {
        const targets = Array.from(element.children);
        gsap.fromTo(
          targets,
          { opacity: 0, y, filter: `blur(${blur}px)` },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration,
            delay,
            ease: "power2.out",
            stagger: 0.09,
          },
        );
      } else {
        gsap.fromTo(
          element,
          { opacity: 0, y, filter: `blur(${blur}px)` },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration,
            delay,
            ease: "power2.out",
          },
        );
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            run();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [blur, delay, duration, staggerChildren, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

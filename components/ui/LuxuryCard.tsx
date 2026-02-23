"use client";

import type { ReactNode } from "react";

type LuxuryCardProps = {
  children: ReactNode;
  className?: string;
};

export function LuxuryCard({ children, className }: LuxuryCardProps) {
  return <div className={`luxury-card ${className ?? ""}`.trim()}>{children}</div>;
}

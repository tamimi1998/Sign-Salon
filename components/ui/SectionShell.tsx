"use client";

import type { ReactNode } from "react";

type SectionShellProps = {
  id: string;
  className?: string;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  titleShimmer?: boolean;
  children: ReactNode;
};

export function SectionShell({
  id,
  className,
  title,
  eyebrow,
  subtitle,
  titleShimmer = false,
  children,
}: SectionShellProps) {
  return (
    <section id={id} className={`section-shell ${className ?? ""}`.trim()}>
      <header className="section-shell-head">
        {eyebrow ? <p className="section-shell-eyebrow">{eyebrow}</p> : null}
        <h2 className={`section-shell-title shimmer-gold ${titleShimmer ? "shimmer-once" : ""}`}>
          {title}
        </h2>
        {subtitle ? <p className="section-shell-subtitle">{subtitle}</p> : null}
      </header>
      {children}
    </section>
  );
}

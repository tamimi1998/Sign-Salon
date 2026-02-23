"use client";

import type { RefObject } from "react";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import type { Locale, Messages } from "@/lib/i18n";

type HeroProps = {
  locale: Locale;
  messages: Messages;
  ctaRef: RefObject<HTMLAnchorElement | null>;
  onCtaHover: () => void;
  onCtaPress: () => void;
};

export function Hero({ locale, messages, ctaRef, onCtaHover, onCtaPress }: HeroProps) {
  return (
    <section id="hero" className="section-shell hero-shell">
      <LuxuryCard className="hero-card">
        <p className="section-shell-eyebrow hero-brand">{messages.brand}</p>
        <h1 className="hero-title hero-logo">{messages.brand}</h1>
        <p className="hero-tagline hero-tagline-reveal">{messages.tagline}</p>
        <div className="hero-actions hero-actions-reveal">
          <a
            ref={ctaRef}
            href="#booking"
            className="primary-button shimmer-gold hero-cta"
            onMouseEnter={onCtaHover}
            onFocus={onCtaHover}
            onMouseDown={onCtaPress}
          >
            {messages.hero.book}
          </a>
          <a href="https://wa.me/96550677112" className="secondary-button">
            {messages.hero.whatsapp}
          </a>
        </div>
      </LuxuryCard>
      <div className="locale-badge">{locale.toUpperCase()}</div>
    </section>
  );
}

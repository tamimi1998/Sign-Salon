"use client";

import Link from "next/link";
import { useState } from "react";
import { Booking } from "@/components/sections/Booking";
import { Contact } from "@/components/sections/Contact";
import { Services } from "@/components/sections/Services";
import { config } from "@/lib/config";
import type { Locale, Messages } from "@/lib/i18n";
import { SERVICES } from "@/lib/services";

type LiteExperienceProps = {
  locale: Locale;
  messages: Messages;
};

type BookingSeed = {
  serviceId: string;
  category: string;
  serviceName: string;
  price: number | string;
} | null;

export function LiteExperience({ locale, messages }: LiteExperienceProps) {
  const [seed, setSeed] = useState<BookingSeed>(null);

  return (
    <div className={`lite-page ${locale === "ar" ? "rtl" : ""}`}>
      <header className="top-nav glass-panel">
        <p>{messages.brand}</p>
        <div className="top-actions">
          <Link href={`/${locale === "en" ? "ar" : "en"}`}>
            {locale === "en" ? "AR" : "EN"}
          </Link>
          <Link
            href={`/${locale}`}
            onClick={() => window.localStorage.setItem("sign_lite_mode", "0")}
          >
            {messages.hero.full}
          </Link>
        </div>
      </header>

      <main>
        <section className="section lite-hero">
          <div className="glass-panel">
            <h1 className="hero-title">{messages.brand}</h1>
            <p className="hero-tagline">{messages.tagline}</p>
            <div className="hero-actions">
              <a href="#booking" className="btn btn-primary">
                {messages.hero.book}
              </a>
              <a href={config.contact.whatsappLink} className="btn btn-secondary">
                {messages.hero.whatsapp}
              </a>
            </div>
          </div>
          <div className="blowdry-scene" aria-hidden>
            <div className="hair" />
            <div className="head" />
            <div className="dryer" />
            <div className="air air-1" />
            <div className="air air-2" />
            <span className="gold-particle p1" />
            <span className="gold-particle p2" />
            <span className="gold-particle p3" />
          </div>
        </section>

        <Services
          messages={messages}
          categories={SERVICES}
          titleShimmer={false}
          onAddService={(input) => setSeed(input)}
        />
        <Booking
          locale={locale}
          messages={messages}
          categories={SERVICES}
          seed={seed}
          onSeedConsumed={() => setSeed(null)}
          titleShimmer={false}
        />
        <Contact messages={messages} titleShimmer={false} />
      </main>
    </div>
  );
}

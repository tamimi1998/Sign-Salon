"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Instagram, MapPin, MessageCircle, Music2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { LiteExperience } from "@/components/LiteExperience";
import { Scene } from "@/components/3d/Scene";
import { useShimmerPulse } from "@/components/3d/shimmer";
import { About } from "@/components/sections/About";
import { Booking } from "@/components/sections/Booking";
import { Contact } from "@/components/sections/Contact";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { IconButton } from "@/components/ui/IconButton";
import { config } from "@/lib/config";
import type { Locale, Messages } from "@/lib/i18n";
import { SERVICES } from "@/lib/services";

type SalonExperienceProps = {
  locale: Locale;
  messages: Messages;
};

type BookingSeed = {
  serviceId: string;
  category: string;
  serviceName: string;
  price: number | string;
} | null;

const LITE_MODE_KEY = "sign_lite_mode";

function detectWebGLSupport() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

async function sampleFps(maxFrames = 120, maxDurationMs = 2000): Promise<number> {
  return new Promise((resolve) => {
    let frames = 0;
    const start = performance.now();

    const tick = () => {
      frames += 1;
      const elapsed = performance.now() - start;
      if (frames >= maxFrames || elapsed >= maxDurationMs) {
        resolve((frames / elapsed) * 1000);
        return;
      }
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  });
}

export function SalonExperience({ locale, messages }: SalonExperienceProps) {
  const router = useRouter();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [seed, setSeed] = useState<BookingSeed>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [motionPreferenceReady, setMotionPreferenceReady] = useState(false);
  const [titleState, setTitleState] = useState<Record<string, boolean>>({});
  const [activeSection, setActiveSection] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [isLitePreferred, setIsLitePreferred] = useState(false);
  const [checkedLitePreference, setCheckedLitePreference] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const { pulse, trigger } = useShimmerPulse(reducedMotion);
  const lastSectionRef = useRef(-1);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(media.matches);
      setMotionPreferenceReady(true);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!motionPreferenceReady) {
      return;
    }

    if (reducedMotion) {
      return;
    }

    document.body.style.overflow = "hidden";
    const timeout = window.setTimeout(() => {
      setShowIntro(false);
      document.body.style.overflow = "";
    }, 1400);

    return () => {
      window.clearTimeout(timeout);
      document.body.style.overflow = "";
    };
  }, [motionPreferenceReady, reducedMotion]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const storedMode = window.localStorage.getItem(LITE_MODE_KEY);
      if (storedMode === "1") {
        setIsLitePreferred(true);
        setCheckedLitePreference(true);
        return;
      }

      setCheckedLitePreference(true);
      const supportsWebGL = detectWebGLSupport();
      if (!supportsWebGL) {
        window.localStorage.setItem(LITE_MODE_KEY, "1");
        setIsLitePreferred(true);
        router.push(`/lite?locale=${locale}`);
        return;
      }

      const fps = await sampleFps();
      if (mounted && fps < 35) {
        window.localStorage.setItem(LITE_MODE_KEY, "1");
        setIsLitePreferred(true);
        router.push(`/lite?locale=${locale}`);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [locale, router]);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }
    const timeout = window.setTimeout(() => {
      ctaRef.current?.classList.remove("shimmer-once");
      window.requestAnimationFrame(() => {
        ctaRef.current?.classList.add("shimmer-once");
      });
    }, 2100);
    return () => window.clearTimeout(timeout);
  }, [reducedMotion]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      setScrollProgress(progress);
      if (window.scrollY > 32) {
        setHasScrolled(true);
      }
      setNavScrolled(window.scrollY > 14);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionOrder = ["hero", "about", "services", "gallery", "booking", "contact"] as const;
    const observer = new IntersectionObserver(
      (entries) => {
        setTitleState((current) => {
          const updates = { ...current };
          for (const entry of entries) {
            const sectionId = entry.target.getAttribute("data-title-id");
            if (entry.isIntersecting && sectionId) {
              updates[sectionId] = true;
              const idx = sectionOrder.indexOf(sectionId as (typeof sectionOrder)[number]);
              if (idx >= 0) {
                setActiveSection(idx);
                if (!reducedMotion && lastSectionRef.current !== idx) {
                  trigger();
                }
                lastSectionRef.current = idx;
              }
            }
          }
          return updates;
        });
      },
      { threshold: 0.32 },
    );

    const elements = document.querySelectorAll("[data-title-id]");
    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [reducedMotion, trigger]);

  const navLinks = useMemo(
    () => [
      { href: "#about", label: messages.about.title },
      { href: "#services", label: messages.services.title },
      { href: "#booking", label: messages.booking.title },
      { href: "#contact", label: messages.contact.title },
    ],
    [messages],
  );

  const sectionLabels = useMemo(
    () => [
      messages.brand,
      messages.about.title,
      messages.services.title,
      messages.gallery.title,
      messages.booking.title,
      messages.contact.title,
    ],
    [messages],
  );

  if (checkedLitePreference && isLitePreferred) {
    return <LiteExperience locale={locale} messages={messages} />;
  }

  return (
    <div className={`experience ${locale === "ar" ? "rtl" : ""}`}>
      <Scene
        progress={scrollProgress}
        reducedMotion={reducedMotion}
        shimmerPulse={pulse}
        activeSection={activeSection}
      />
      <header className={`top-nav glass-panel ${navScrolled ? "scrolled" : ""}`}>
        <p>{messages.brand}</p>
        <nav>
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="top-actions">
          <Link href={`/${locale === "en" ? "ar" : "en"}`}>
            {locale === "en" ? "AR" : "EN"}
          </Link>
          <a href="#booking" className="nav-book">
            {messages.hero.book}
          </a>
          <button
            type="button"
            className="top-toggle"
            onClick={() => {
              window.localStorage.setItem(LITE_MODE_KEY, "1");
              setIsLitePreferred(true);
              router.push(`/lite?locale=${locale}`);
            }}
          >
            {isLitePreferred ? messages.hero.full : messages.hero.lite}
          </button>
        </div>
      </header>

      <main>
        <div data-title-id="hero">
          <Hero
            locale={locale}
            messages={messages}
            ctaRef={ctaRef}
            onCtaHover={() => {
              if (reducedMotion) {
                return;
              }
              trigger();
              ctaRef.current?.classList.remove("shimmer-once");
              window.requestAnimationFrame(() => {
                ctaRef.current?.classList.add("shimmer-once");
              });
            }}
            onCtaPress={() => {
              if (reducedMotion) {
                return;
              }
              trigger();
            }}
          />
        </div>

        <div data-title-id="about">
          <About messages={messages} titleShimmer={Boolean(titleState.about)} />
        </div>
        <div data-title-id="services">
          <Services
            messages={messages}
            categories={SERVICES}
            titleShimmer={Boolean(titleState.services)}
            onAddService={(input) => setSeed(input)}
          />
        </div>
        <div data-title-id="gallery">
          <Gallery messages={messages} titleShimmer={Boolean(titleState.gallery)} />
        </div>
        <div data-title-id="booking">
          <Booking
            locale={locale}
            messages={messages}
            categories={SERVICES}
            seed={seed}
            onSeedConsumed={() => setSeed(null)}
            titleShimmer={Boolean(titleState.booking)}
          />
        </div>
        <div data-title-id="contact">
          <Contact messages={messages} titleShimmer={Boolean(titleState.contact)} />
        </div>
      </main>

      <aside className="section-progress" aria-hidden>
        <span className="progress-line" />
        <span
          className="progress-dot"
          style={{ transform: `translateY(${activeSection * 26}px)` }}
        />
        <span className="progress-label">{sectionLabels[activeSection]}</span>
      </aside>

      <footer className="footer glass-panel">
        <p>
          {messages.brand} - {new Date().getFullYear()} - {messages.footer.rights}
        </p>
        <div className="footer-icons">
          <IconButton
            icon={Instagram}
            href={config.contact.instagram}
            label={messages.contact.instagram}
            title={messages.contact.instagram}
            iconOnly
          />
          <IconButton
            icon={Music2}
            href={config.contact.tiktok}
            label={messages.contact.tiktok}
            title={messages.contact.tiktok}
            iconOnly
          />
          <IconButton
            icon={MessageCircle}
            href={config.contact.whatsappLink}
            label={messages.contact.whatsapp}
            title={messages.contact.whatsapp}
            iconOnly
          />
          <IconButton
            icon={MapPin}
            href={config.contact.mapLink}
            label={messages.contact.maps}
            title={messages.contact.maps}
            iconOnly
          />
        </div>
      </footer>

      <div className={`scroll-hint ${hasScrolled ? "fade-out" : ""}`}>
        <span />
        <p>{locale === "ar" ? "مرري لاكتشاف المزيد" : "Scroll to explore"}</p>
      </div>

      {!reducedMotion && showIntro ? (
        <div className="intro-overlay" aria-hidden>
          <div className="intro-mark">
            <span className="intro-line" />
            <p>{messages.brand}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

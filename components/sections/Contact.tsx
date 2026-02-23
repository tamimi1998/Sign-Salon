import { config, getWorkingHours, type HourWindow } from "@/lib/config";
import {
  Clock3,
  Instagram,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { IconButton } from "@/components/ui/IconButton";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { SectionShell } from "@/components/ui/SectionShell";
import type { Messages } from "@/lib/i18n";

type ContactProps = {
  messages: Messages;
  titleShimmer: boolean;
};

function getMapEmbedSrc(mapLink: string) {
  const coordinateMatch = mapLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (coordinateMatch) {
    const lat = coordinateMatch[1];
    const lng = coordinateMatch[2];
    return `https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  }
  return "https://www.google.com/maps?q=Sign+Salon+Kuwait&output=embed";
}

export function Contact({ messages, titleShimmer }: ContactProps) {
  const activeHours = getWorkingHours(config.isRamadan);
  const mapEmbedSrc = getMapEmbedSrc(config.contact.mapLink);
  const hoursLabel = config.isRamadan
    ? messages.contact.hoursRamadan
    : messages.contact.hoursNormal;

  const formatWindow = (window: HourWindow) => {
    const formatTime = (time: string) => {
      const [hourRaw, minuteRaw] = time.split(":").map(Number);
      const period = hourRaw >= 12 ? "PM" : "AM";
      const hour = hourRaw % 12 || 12;
      const minute = minuteRaw.toString().padStart(2, "0");
      return `${hour}:${minute} ${period}`;
    };

    return `${formatTime(window.start)} – ${formatTime(window.end)}`;
  };

  return (
    <SectionShell
      id="contact"
      title={messages.contact.title}
      titleShimmer={titleShimmer}
      eyebrow={messages.brand}
      subtitle={messages.contact.subtitle}
    >
      <Reveal className="location-block" delay={0.05}>
        <LuxuryCard>
          <h3>{messages.contact.maps}</h3>
          <p>{messages.contact.addressLine}</p>
          <div className="map-embed-wrap">
            <iframe
              src={mapEmbedSrc}
              title={messages.contact.maps}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <div className="location-actions">
            <IconButton
              icon={MapPin}
              href={config.contact.mapLink}
              label={messages.contact.openMaps}
              title={messages.contact.openMaps}
              textLabel={messages.contact.openMaps}
            />
          </div>
        </LuxuryCard>
      </Reveal>
      <Reveal className="section-caption" delay={0.09}>
        <p>{messages.contact.hoursTitle}</p>
      </Reveal>
      <Reveal className="contact-grid" delay={0.12} staggerChildren>
        <LuxuryCard className="salon-hours-card">
          <h3>
            <Clock3 size={16} aria-hidden="true" />
            {hoursLabel}
          </h3>
          {config.isRamadan ? (
            <span className="ramadan-badge">{messages.contact.ramadanBadge}</span>
          ) : null}
          <ul className="hours-rows">
            {activeHours.map((window) => (
              <li key={`${window.start}-${window.end}`}>
                <span className="hours-dot" aria-hidden />
                <span>{formatWindow(window)}</span>
              </li>
            ))}
          </ul>
        </LuxuryCard>
      </Reveal>
      <Reveal className="contact-actions luxury-card" delay={0.16} staggerChildren>
        <IconButton
          icon={MapPin}
          href={config.contact.mapLink}
          label={messages.contact.maps}
          title={messages.contact.maps}
          textLabel={messages.contact.maps}
        />
        <IconButton
          icon={Phone}
          href={config.contact.telLink}
          external={false}
          label={messages.contact.call}
          title={messages.contact.call}
          textLabel={messages.contact.call}
        />
        <IconButton
          icon={MessageCircle}
          href={config.contact.whatsappLink}
          label={messages.contact.whatsapp}
          title={messages.contact.whatsapp}
          textLabel={messages.contact.whatsapp}
        />
        <IconButton
          icon={Instagram}
          href={config.contact.instagram}
          label={messages.contact.instagram}
          title={messages.contact.instagram}
          textLabel={messages.contact.instagram}
        />
        <IconButton
          icon={Music2}
          href={config.contact.tiktok}
          label={messages.contact.tiktok}
          title={messages.contact.tiktok}
          textLabel={messages.contact.tiktok}
        />
      </Reveal>
    </SectionShell>
  );
}

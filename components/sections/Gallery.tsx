import type { Messages } from "@/lib/i18n";
import { Reveal } from "@/components/motion/Reveal";
import { SectionShell } from "@/components/ui/SectionShell";

const placeholders = [1, 2, 3, 4, 5, 6];

type GalleryProps = {
  messages: Messages;
  titleShimmer: boolean;
};

export function Gallery({ messages, titleShimmer }: GalleryProps) {
  return (
    <SectionShell
      id="gallery"
      title={messages.gallery.title}
      titleShimmer={titleShimmer}
      eyebrow={messages.brand}
    >
      <Reveal className="section-caption reveal-text delay-1" delay={0.06}>
        <p>{messages.gallery.caption}</p>
      </Reveal>
      <Reveal className="gallery-grid reveal-text delay-2" delay={0.12} staggerChildren>
        {placeholders.map((value) => (
          <article key={value} className="gallery-card">
            <div className="gallery-image" />
            <p>SIGN {value}</p>
          </article>
        ))}
      </Reveal>
    </SectionShell>
  );
}

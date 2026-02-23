import type { Messages } from "@/lib/i18n";
import { Reveal } from "@/components/motion/Reveal";
import { LuxuryCard } from "@/components/ui/LuxuryCard";
import { SectionShell } from "@/components/ui/SectionShell";

type AboutProps = {
  messages: Messages;
  titleShimmer: boolean;
};

export function About({ messages, titleShimmer }: AboutProps) {
  return (
    <SectionShell id="about" title={messages.about.title} titleShimmer={titleShimmer} eyebrow={messages.brand}>
      <Reveal className="about-editorial" delay={0.08} staggerChildren>
        <LuxuryCard className="about-card">
          <p className="reveal-text delay-1">{messages.about.body1}</p>
          <p className="reveal-text delay-2">{messages.about.body2}</p>
          <p className="reveal-text delay-3">{messages.about.body3}</p>
        </LuxuryCard>
      </Reveal>
    </SectionShell>
  );
}

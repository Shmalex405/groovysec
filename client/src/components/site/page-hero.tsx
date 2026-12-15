// The page-top hero used across the Whiteout AI pages, matching the home hero:
// copy on the left, the orbital spinner (RadialOrbitalTimeline with the
// spinning Groovy mark at its centre) on the right, nodes chosen per page.
import type { ReactNode } from "react";
import RadialOrbitalTimeline, { type TimelineItem } from "@/components/ui/radial-orbital-timeline";
import { HeroLine, HeroTextReveal, ScrollReveal } from "@/components/motion";

export function PageHero({
  product = "Whiteout AI",
  badge,
  title,
  lead,
  actions,
  note,
  orbit,
  centerLabel = "Whiteout AI",
  variant = "blue",
}: {
  product?: string;
  badge: string;
  title: ReactNode;
  lead: ReactNode;
  actions?: ReactNode;
  note?: ReactNode;
  orbit: TimelineItem[];
  centerLabel?: string;
  variant?: "blue" | "orange";
}) {
  const accent = variant === "orange" ? "#A05F00" : "#1A5FB4";
  return (
    <section className="pt-32 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <HeroTextReveal>
              <HeroLine>
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-md text-sm mb-8" style={{ background: `${accent}1a`, border: `1px solid ${accent}40` }}>
                  <span className="font-semibold text-[#0F1B2D]">{product}</span>
                  <span className="w-px h-3.5" style={{ background: `${accent}4d` }} />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>{badge}</span>
                </div>
              </HeroLine>
              <HeroLine>
                <h1 className="text-5xl lg:text-6xl font-bold text-[#0F1B2D] mb-6 leading-tight tracking-tight">{title}</h1>
              </HeroLine>
              <HeroLine>
                <div className="text-lg text-[#51617A] mb-8 leading-relaxed max-w-lg">{lead}</div>
              </HeroLine>
            </HeroTextReveal>
            {actions || note ? (
              <ScrollReveal delay={0.5}>
                {actions ? <div className="flex flex-col sm:flex-row gap-4 mb-6">{actions}</div> : null}
                {note ? <div className="text-sm text-[#6E7B8C]">{note}</div> : null}
              </ScrollReveal>
            ) : null}
          </div>
          {/* isolate keeps the orbital nodes' z-index under the nav dropdowns */}
          <ScrollReveal direction="right" delay={0.3} className="relative isolate">
            <RadialOrbitalTimeline
              timelineData={orbit}
              centerMark
              centerMarkClass={variant === "orange" ? "grayscale" : undefined}
              centerLabel={centerLabel}
              variant={variant}
              className="scale-[0.85] lg:scale-100 -my-8"
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

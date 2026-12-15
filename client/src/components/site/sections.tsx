// Section building blocks for the Whiteout AI pages, in the site's light system
// (index.css: --ground, --ink, --line, .card-surface, flat .gradient-button-*):
// headings, the proof strip, the enablement comparison, split feature rows, the
// product "stage" and the closing CTA. Figures come from the platform's feature
// reference (ai-governance-platform/docs/feature-overview/FEATURES.md).
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, Check, X } from "lucide-react";
import { ScrollReveal } from "@/components/motion";
import { GradientButton } from "@/components/ui/gradient-button";
import { SpinningMark } from "@/components/ui/spinning-mark";
import { cn } from "@/lib/utils";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1A5FB4]", className)}>{children}</p>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = "center",
  className,
  accent,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  align?: "center" | "left";
  className?: string;
  /** Eyebrow colour; defaults to Whiteout blue (Maestro pages pass its orange). */
  accent?: string;
}) {
  return (
    <ScrollReveal>
      <div className={cn(align === "center" ? "text-center mx-auto max-w-3xl" : "max-w-2xl", "mb-12", className)}>
        {eyebrow ? <p className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-4" style={{ color: accent ?? "#1A5FB4" }}>{eyebrow}</p> : null}
        <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] tracking-tight text-balance">{title}</h2>
        {lead ? <p className="mt-5 text-lg text-[#51617A] leading-relaxed">{lead}</p> : null}
      </div>
    </ScrollReveal>
  );
}

/**
 * The stage product visuals sit on: a soft sky panel, so the white app windows
 * read as objects on the near-white page instead of melting into it.
 */
export function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("rounded-[28px] border border-[#0F1B2D]/[0.06] p-3 sm:p-5 lg:p-8", className)}
      style={{ background: "radial-gradient(90% 70% at 85% 0%, rgba(255,213,92,.16), rgba(255,213,92,0) 60%), linear-gradient(180deg, #e6f0fc 0%, #f1f6fc 100%)" }}
    >
      {children}
    </div>
  );
}

/** Four hard numbers under the hero. */
/** Big numbers, short labels: the numbers do the talking. */
export function ProofStrip({ items }: { items: { value: string; label: string }[] }) {
  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <dl className="card-surface grid grid-cols-2 lg:grid-cols-4 rounded-xl divide-x divide-y lg:divide-y-0 divide-[#0F1B2D]/10 overflow-hidden">
            {items.map((s) => (
              // label first in the markup (dt before dd), number first on screen
              <div key={s.label} className="px-6 py-7 flex flex-col-reverse gap-2">
                <dt className="microlabel-muted">{s.label}</dt>
                <dd className="text-4xl lg:text-5xl font-semibold text-[#0F1B2D] tracking-tight font-mono">{s.value}</dd>
              </div>
            ))}
          </dl>
        </ScrollReveal>
      </div>
    </section>
  );
}

/** The value case: enabling AI inside the tools versus blocking it at the network. */
export function EnablementCompare() {
  // Each point: a short lead that says it plainly, then one line of proof.
  // The network column describes inline proxies, SWGs, CASBs and firewalls
  // fairly: what they can't reach from the wire, not a caricature.
  const whiteout: [string, string][] = [
    ["Runs inside the tools.", "Browser, desktop apps, IDEs and servers. No proxy, no certificates, no rerouted traffic."],
    ["Sees what agents do.", "Tool calls, MCP connectors and shell commands are checked on the machine, before they run."],
    ["Understands meaning.", "A private compliance engine reads each prompt and file, and names the rule it hit. Nothing goes to a third-party AI to be judged."],
    ["Says yes to the tools people want.", "Approve the AI apps each team needs, with rules for each kind of data."],
    ["Always offers a way forward.", "Send a redacted version, override with a reason on record, or get an approval."],
  ];
  const network: [string, string][] = [
    ["Sits in the traffic path.", "Traffic must route through it, and TLS must be decrypted, before it can read a prompt."],
    ["Sees the wire, not the machine.", "An agent's local tool calls, shell commands and file edits never cross it."],
    ["Matches patterns.", "Mostly keyword and regex rules, which miss context and flag the harmless."],
    ["Bypasses what it can't decrypt.", "Apps that pin their certificates go on a bypass list, and go uninspected."],
    ["Stops at a block page.", "Block, or warn and ask for a reason. No redacted version to send instead."],
  ];
  return (
    <section className="py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Enablement, not a firewall"
          title="Built for the AI era, not bolted onto the network"
          lead="AI tools have become apps, agents and connectors that act on company data. Governing them means working where they work, and making the safe path the easy one."
        />
        <ScrollReveal>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="card-surface rounded-2xl p-8 lg:p-10" style={{ borderColor: "rgba(26,95,180,.35)", boxShadow: "0 1px 2px rgba(15,27,45,.05), 0 18px 44px -12px rgba(26,95,180,.22)" }}>
              <div className="flex items-center gap-3 mb-2">
                <SpinningMark className="w-8 h-8" />
                <p className="text-2xl lg:text-[28px] font-semibold tracking-tight text-[#0F1B2D]">Whiteout AI</p>
              </div>
              <p className="text-base lg:text-lg font-medium text-[#1A5FB4] mb-8">Governs AI where the work happens</p>
              <ul className="space-y-6">
                {whiteout.map(([lead, body]) => (
                  <li key={lead} className="flex gap-4">
                    <span className="mt-0.5 w-7 h-7 flex-none rounded-full bg-[#2E7D32]/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-[#2E7D32]" strokeWidth={3} />
                    </span>
                    <p className="text-[17px] lg:text-lg leading-snug text-[#51617A]">
                      <span className="block font-semibold text-[#0F1B2D] mb-1">{lead}</span>
                      {body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#0F1B2D]/10 bg-[#0F1B2D]/[0.025] p-8 lg:p-10">
              <p className="text-2xl lg:text-[28px] font-semibold tracking-tight text-[#51617A] mb-2">Network controls</p>
              <p className="text-base lg:text-lg font-medium text-[#6E7B8C] mb-8">Proxies, secure web gateways, CASBs and firewalls</p>
              <ul className="space-y-6">
                {network.map(([lead, body]) => (
                  <li key={lead} className="flex gap-4">
                    <span className="mt-0.5 w-7 h-7 flex-none rounded-full bg-[#B3261E]/[0.08] flex items-center justify-center">
                      <X className="w-4 h-4 text-[#B3261E]/80" strokeWidth={3} />
                    </span>
                    <p className="text-[17px] lg:text-lg leading-snug text-[#6E7B8C]">
                      <span className="block font-semibold text-[#0F1B2D]/85 mb-1">{lead}</span>
                      {body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/** Text on one side, a product visual on the other. */
export function FeatureSplit({
  eyebrow,
  title,
  body,
  points,
  link,
  visual,
  reverse = false,
}: {
  eyebrow: string;
  title: ReactNode;
  body: ReactNode;
  points?: string[];
  link?: { href: string; label: string };
  visual: ReactNode;
  reverse?: boolean;
}) {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn("grid lg:grid-cols-[0.8fr_1.5fr] gap-10 lg:gap-14 items-center", reverse && "lg:grid-cols-[1.5fr_0.8fr]")}>
          <ScrollReveal className={cn(reverse && "lg:order-2")}>
            <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
            <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] tracking-tight leading-tight">{title}</h2>
            <div className="mt-5 text-[16px] text-[#51617A] leading-relaxed">{body}</div>
            {points ? (
              <ul className="mt-6 space-y-3">
                {points.map((p) => (
                  <li key={p} className="flex gap-3 text-[15px] text-[#0F1B2D] leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#1A5FB4] flex-none" />
                    {p}
                  </li>
                ))}
              </ul>
            ) : null}
            {link ? (
              <Link href={link.href} className="mt-7 inline-flex items-center text-sm font-semibold text-[#1A5FB4] hover:text-[#164F96] transition-colors">
                {link.label} <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
            ) : null}
          </ScrollReveal>
          <div className={cn("min-w-0", reverse && "lg:order-1")}>
            <Stage className="p-3 sm:p-4 lg:p-5">{visual}</Stage>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A full-width product visual with a heading above it. */
export function Showcase({ eyebrow, title, lead, children, link, id }: { eyebrow?: string; title: ReactNode; lead?: ReactNode; children: ReactNode; link?: { href: string; label: string }; id?: string }) {
  return (
    <section id={id} className="py-20 scroll-mt-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow={eyebrow} title={title} lead={lead} className="mb-10" />
        <Stage>{children}</Stage>
        {link ? (
          <div className="mt-8 text-center">
            <Link href={link.href} className="inline-flex items-center text-sm font-semibold text-[#1A5FB4] hover:text-[#164F96] transition-colors">
              {link.label} <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function CtaBand({
  title = "See it on your own AI traffic",
  body = "A live walkthrough on the tools your teams already use, tailored to the frameworks you're audited against.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="py-24 border-t border-[#0F1B2D]/10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <ScrollReveal>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] mb-5 tracking-tight">{title}</h2>
          <p className="text-lg text-[#51617A] mb-10 max-w-xl mx-auto">{body}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo">
              <GradientButton variant="blue">
                Book a demo <ArrowRight className="w-4 h-4 ml-2" />
              </GradientButton>
            </Link>
            <Link href="/tour">
              <GradientButton variant="white">Take the product tour</GradientButton>
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/** Small pills listing what's covered. */
export function CoverageList({ groups }: { groups: { label: string; items: string[] }[] }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="microlabel-muted mb-3">{g.label}</p>
          <div className="flex flex-wrap gap-1.5">
            {g.items.map((i) => (
              <span key={i} className="px-2.5 py-1 rounded-md text-[13px] text-[#0F1B2D] bg-white border border-[#0F1B2D]/10">{i}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** A plain card for short feature notes. */
export function NoteCard({ title, children, icon, tag }: { title: string; children: ReactNode; icon?: ReactNode; tag?: string }) {
  return (
    <div className="card-surface h-full rounded-xl p-6">
      {icon || tag ? (
        <div className="flex items-center justify-between mb-4">
          {icon ?? <span />}
          {tag ? <span className="text-[10px] font-mono uppercase tracking-wider text-[#A05F00] border border-[#A05F00]/30 rounded px-1.5 py-0.5">{tag}</span> : null}
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">{title}</h3>
      <div className="text-sm text-[#51617A] leading-relaxed">{children}</div>
    </div>
  );
}

import { Link } from "wouter";
import { Navigation } from "@/components/navigation";
import { StickyJumpNav } from "@/components/sticky-jump-nav";
import { HeroSection } from "@/components/hero-section";
import { Footer } from "@/components/footer";
import { EnablementCompare, FeatureSplit, ProofStrip, SectionHeader, Showcase } from "@/components/site/sections";
import { FlowShowcase } from "@/components/product/surfaces/surface-tabs";
import { ApprovalsShowcase } from "@/components/product/surfaces/approvals-showcase";
import { LiveEvidenceCheckpointSequence } from "@/components/product/live-evidence/checkpoint-sequence";
import { DashboardLive } from "@/components/product/admin/dashboard-live";
import { GlassCard } from "@/components/ui/glass-card";
import { GradientButton } from "@/components/ui/gradient-button";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { ArrowRight, Building2, GraduationCap, BookOpen, Calendar, MapPin, Award } from "lucide-react";
import {
  PageTransition,
  ScrollReveal,
  StaggerChildren,
  StaggerItem,
  SplashIntro,
  shouldShowSplash,
} from "@/components/motion";
import { usePageMeta } from "@/lib/use-page-meta";
import { money, useCurrency } from "@/lib/currency";
import { useState } from "react";

const JUMP_ITEMS = [
  { id: "enablement", label: "Why Whiteout" },
  { id: "in-the-flow", label: "In the Flow" },
  { id: "agents", label: "Agents" },
  { id: "evidence", label: "Live Evidence" },
  { id: "platform", label: "Platform" },
];

const PILLARS = [
  { href: "/platform", kicker: "How it works", title: "Inside every AI tool", body: "Every prompt, file and verdict, shadow AI, infrastructure and the engine. One policy, one verdict, one audit trail." },
  { href: "/platform/agents", kicker: "Agents & connectors", title: "Agents that can act, safely", body: "Hold the purchase, the production change or the external send for a person. Connect assistants to company data with per-user permissions." },
  { href: "/live-evidence", kicker: "Live Evidence", title: "Proof that keeps itself current", body: "15 frameworks, from the EU AI Act to ISO/IEC 42001, mapped to evidence the platform already records. Receipts, not spreadsheets." },
  { href: "/tour", kicker: "Product tour", title: "Short sequences, real screens", body: "Redaction in ChatGPT, approvals on your desktop and phone, Live Evidence, shadow AI and the governed connector." },
];

export default function WhiteoutAI() {
  usePageMeta(
    "Whiteout AI: The AI Enablement Platform",
    "Govern AI use across browser, desktop, IDE, infrastructure, and cloud. A full LLM compliance engine that runs locally, with 54 policies across 8 domains, 96.8% corrected accuracy on a 100,000-prompt public benchmark, and a 99.9% pass rate on everyday prompts."
  );
  const currency = useCurrency();

  // First visit each session opens on the splash; the page mounts underneath
  // the moment Enter fires so its own entrance animations play during the
  // handoff, and the splash unmounts once the mark has docked into the nav.
  const [splash, setSplash] = useState<"active" | "entering" | "done">(() =>
    shouldShowSplash() ? "active" : "done"
  );

  return (
    <>
      {splash !== "done" && (
        <SplashIntro
          onEnterStart={() => setSplash("entering")}
          onDone={() => setSplash("done")}
        />
      )}
      {splash !== "active" && (
    <PageTransition>
      <AuroraBackground variant="bluegreen" className="min-h-screen">
        <Navigation />
        <StickyJumpNav items={JUMP_ITEMS} />
        <HeroSection />
        <ProofStrip
          items={[
            { value: "0", label: "Proxies or rerouted traffic" },
            { value: "7", label: "Surfaces, one policy" },
            { value: "99.9%", label: "Everyday prompts pass" },
            { value: "40+", label: "AI assistants governed" },
          ]}
        />

        <div id="enablement" className="scroll-mt-28">
          <EnablementCompare />
        </div>

        <Showcase
          id="in-the-flow"
          eyebrow="In the flow of work"
          title="A blocked prompt becomes a safe one, right where it was typed"
          lead="This is the browser extension, Desktop Guard and the admin console as they ship. Everyday prompts go straight through. Risky ones get a redacted version on the spot, so the work carries on, and every prompt is on record."
          link={{ href: "/tour", label: "See every sequence in the product tour" }}
        >
          <FlowShowcase />
        </Showcase>

        <Showcase
          id="agents"
          eyebrow="Agents, supervised"
          title="Let agents do real work. Keep a person on the actions that matter"
          lead="Claude Code, Codex and connected assistants keep working while Whiteout checks every action. A purchase, a production change or a message outside the company waits for the right approver, not the person whose agent asked: on their phone, on their computer mid-task, or in the console. Approve it, and it runs once, exactly as requested."
          link={{ href: "/platform/agents", label: "Agents and connectors" }}
        >
          <ApprovalsShowcase />
        </Showcase>

        <div id="evidence" className="scroll-mt-28">
          <FeatureSplit
            eyebrow="Live Evidence"
            title="From AI use to audit proof, without the spreadsheet"
            body="Live Evidence turns what Whiteout already records into plain-language proof for the frameworks you're audited against. The AI Compliance Checkpoint says whether anything needs you today. Receipts show the live numbers behind every step."
            points={[
              "EU AI Act, GDPR, ISO/IEC 42001, NIST AI RMF, DORA, SOC 2 and 9 more",
              "Every number traces to a live source, with an as-of time. Nothing is estimated",
              "Share a one-page summary, answer questionnaires, push to Vanta or Drata",
            ]}
            link={{ href: "/live-evidence", label: "Explore Live Evidence" }}
            visual={<LiveEvidenceCheckpointSequence />}
          />
        </div>

        <Showcase
          id="platform"
          eyebrow="One console"
          title="Every surface, one record"
          lead="Usage, outcomes and coverage across every AI tool your people use, live. The same record feeds your SIEM, your reports and Live Evidence."
        >
          <DashboardLive />
        </Showcase>

        {/* Where to go next */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader eyebrow="The platform" title="Go deeper" />
            <StaggerChildren className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {PILLARS.map((p) => (
                <StaggerItem key={p.href}>
                  <Link href={p.href} className="card-surface group block h-full rounded-xl p-6 hover:border-[#1A5FB4]/40 transition-colors">
                    <p className="microlabel-muted mb-3">{p.kicker}</p>
                    <h3 className="text-lg font-semibold text-[#0F1B2D] mb-2">{p.title}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed mb-5">{p.body}</p>
                    <span className="inline-flex items-center text-sm font-semibold text-[#1A5FB4]">
                      Learn more <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerChildren>
            <ScrollReveal>
              <Link href="/pricing" className="card-surface group mt-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8 rounded-xl px-6 py-5 hover:border-[#1A5FB4]/40 transition-colors">
                <p className="microlabel-muted">Pricing</p>
                <p className="text-[#0F1B2D] text-lg">
                  <span className="font-semibold">From {money(20, currency)} per user.</span>{" "}
                  <span className="text-[#51617A]">Over 200 people? A deployment of your own starts at {money(30000, currency, true)} a year.</span>
                </p>
                <span className="sm:ml-auto inline-flex items-center text-sm font-semibold text-[#1A5FB4]">
                  See pricing <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </ScrollReveal>
          </div>
        </section>

        {/* Learn More Links */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="text-center mb-12">
                <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] mb-4 tracking-tight">Learn More</h2>
                <p className="text-base text-[#51617A]">
                  Explore how Whiteout AI serves specific industries and use cases.
                </p>
              </div>
            </ScrollReveal>
            <StaggerChildren className="grid md:grid-cols-3 gap-4">
              {[
                {
                  href: "/whiteout-ai/government",
                  icon: Building2,
                  title: "Government & Public Sector",
                  description: "AI governance built for the compliance and transparency demands of the public sector.",
                  color: "blue" as const,
                },
                {
                  href: "/whiteout-ai/academic-integrity",
                  icon: GraduationCap,
                  title: "Academic Integrity",
                  description: "Uphold academic standards while enabling AI as a legitimate learning resource.",
                  color: "emerald" as const,
                },
                {
                  href: "/whiteout-ai/security-whitepaper",
                  icon: BookOpen,
                  title: "Security Whitepaper",
                  description: "A deep dive into Whiteout AI's architecture, compliance, and security design.",
                  color: "orange" as const,
                },
              ].map((item) => {
                const Icon = item.icon;
                const colorMap = {
                  blue: { icon: "text-[#1A5FB4]", bg: "bg-[#1A5FB4]/10", border: "border-[#1A5FB4]/20", link: "text-[#1A5FB4]" },
                  emerald: { icon: "text-[#2E7D32]", bg: "bg-[#2E7D32]/10", border: "border-[#2E7D32]/20", link: "text-[#2E7D32]" },
                  orange: { icon: "text-[#A05F00]", bg: "bg-[#A05F00]/10", border: "border-[#A05F00]/20", link: "text-[#A05F00]" },
                };
                const colors = colorMap[item.color];
                return (
                  <StaggerItem key={item.href}>
                    <Link href={item.href}>
                      <GlassCard className="p-6 cursor-pointer h-full">
                        <div className={`w-10 h-10 ${colors.bg} ${colors.border} border rounded-md flex items-center justify-center mb-4`}>
                          <Icon className={`w-5 h-5 ${colors.icon}`} />
                        </div>
                        <h3 className="text-base font-bold text-[#0F1B2D] mb-2">{item.title}</h3>
                        <p className="text-sm text-[#51617A] mb-4">{item.description}</p>
                        <span className={`${colors.link} font-medium text-sm flex items-center`}>
                          Read More <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </span>
                      </GlassCard>
                    </Link>
                  </StaggerItem>
                );
              })}
            </StaggerChildren>
          </div>
        </section>

        {/* Company trust strip: condensed; full story lives on /about */}
        <section className="py-20 border-t border-[#0F1B2D]/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="text-center mb-10">
                <h2 className="text-2xl lg:text-3xl font-bold text-[#0F1B2D] mb-3 tracking-tight">
                  Built by Security Professionals
                </h2>
                <p className="text-base text-[#51617A] max-w-2xl mx-auto">
                  Groovy Security was founded by cybersecurity professionals who saw the
                  critical gaps in AI governance firsthand, and built Whiteout AI to close them.
                </p>
              </div>
            </ScrollReveal>
            <StaggerChildren className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {[
                {
                  icon: Calendar,
                  title: "Founded 2025",
                  description: "Purpose-built from day one for AI-era security.",
                },
                {
                  icon: MapPin,
                  title: "US & EU Presence",
                  description: "With offices in Utah and Ireland.",
                },
                {
                  icon: Award,
                  title: "Enterprise-Grade",
                  description: "For organizations with the highest compliance standards.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.title}>
                    <GlassCard className="p-5 text-center h-full">
                      <div className="w-9 h-9 mx-auto bg-[#1A5FB4]/10 border border-[#1A5FB4]/20 rounded-md flex items-center justify-center mb-3">
                        <Icon className="w-4 h-4 text-[#1A5FB4]" />
                      </div>
                      <h3 className="text-base font-bold text-[#0F1B2D] mb-1">{item.title}</h3>
                      <p className="text-sm text-[#51617A]">{item.description}</p>
                    </GlassCard>
                  </StaggerItem>
                );
              })}
            </StaggerChildren>
            <ScrollReveal>
              <div className="text-center mt-8">
                <Link href="/about" className="text-[#1A5FB4] font-medium text-sm inline-flex items-center hover:text-[#164F96] transition-colors">
                  Learn more about Groovy Security <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-24">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <ScrollReveal>
              <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] mb-6 tracking-tight">
                Ready to See It Live?
              </h2>
              <p className="text-lg text-[#51617A] mb-10 max-w-xl mx-auto">
                See Whiteout AI intercept, evaluate, and govern real AI traffic in
                a live walkthrough tailored to your compliance requirements.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/demo">
                  <GradientButton variant="blue">
                    Schedule a Demo
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </GradientButton>
                </Link>
                <Link href="/whiteout-ai/security-whitepaper">
                  <GradientButton variant="white">
                    Read the Whitepaper
                  </GradientButton>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <Footer />
      </AuroraBackground>
    </PageTransition>
      )}
    </>
  );
}

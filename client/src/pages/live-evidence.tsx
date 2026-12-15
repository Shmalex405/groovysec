import { Link } from "wouter";
import { ArrowRight, CalendarCheck, ClipboardCheck, FileText, Gauge, Receipt as ReceiptIcon, Share2, ShieldCheck } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { GradientButton } from "@/components/ui/gradient-button";
import { PageTransition, ScrollReveal, StaggerChildren, StaggerItem } from "@/components/motion";
import { usePageMeta } from "@/lib/use-page-meta";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand, Eyebrow, FeatureSplit, SectionHeader, Stage } from "@/components/site/sections";
import { LiveEvidenceExplorer } from "@/components/product/live-evidence/explorer";
import { LiveEvidenceCheckpointSequence } from "@/components/product/live-evidence/checkpoint-sequence";
import { Receipt, SignalCard, STATE, type LeState } from "@/components/product/live-evidence/parts";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";

const ORBIT: TimelineItem[] = [
  { id: 1, icon: Gauge, title: "Today", content: "The AI Compliance Checkpoint: all clear, needs attention or action required, and the quick wins that change it.", category: "CHECKPOINT", relatedIds: [2, 5], status: "completed", energy: 95, tags: ["Quick wins", "Receipts"] },
  { id: 2, icon: CalendarCheck, title: "Journey", content: "Every framework you track, step by step, drawn as a bloom: one spoke per step, lit when it's done.", category: "FRAMEWORKS", relatedIds: [1, 3], status: "completed", energy: 90, tags: ["EU AI Act", "ISO 42001"] },
  { id: 3, icon: ClipboardCheck, title: "AI systems", content: "The AI register: every tool found on staff devices, rated in three questions, with its duties per use.", category: "REGISTER", relatedIds: [2, 4], status: "completed", energy: 88, tags: ["Rate it", "Duties"] },
  { id: 4, icon: ShieldCheck, title: "Kept safe", content: "What was caught on the way out, by data class, tool and surface. Counts only; prompt text stays in the console.", category: "ACTIVITY", relatedIds: [3, 5], status: "completed", energy: 85, tags: ["90 days", "Counts only"] },
  { id: 5, icon: Share2, title: "Share proof", content: "A one-page summary, questionnaire answers and evidence packs, written from the evidence on file.", category: "PROOF", relatedIds: [1, 4], status: "completed", energy: 92, tags: ["Vanta", "Drata"] },
];

const FRAMEWORKS = [
  "EU AI Act — deployer obligations",
  "GDPR (AI use)",
  "ISO/IEC 42001",
  "ISO/IEC 27001 — Annex A (AI-relevant)",
  "NIST AI RMF 1.0",
  "NIST AI 600-1 — Generative AI Profile",
  "NIST Cybersecurity Framework 2.0 (AI-relevant)",
  "NIST SP 800-53 Rev. 5 (AI-relevant)",
  "SOC 2 — AI-relevant criteria",
  "HIPAA Security and Privacy Rules (AI use)",
  "DORA — Digital Operational Resilience Act",
  "NYDFS Cybersecurity Regulation (23 NYCRR 500)",
  "Colorado AI Act — deployer duties",
  "Singapore Model AI Governance Framework for Generative AI",
  "OWASP Top 10 for LLM Applications",
];

const STATES: LeState[] = ["proven", "backed", "yours", "signoff", "in_progress", "todo", "missing"];

export default function LiveEvidencePage() {
  usePageMeta(
    "Live Evidence — Whiteout AI",
    "Live Evidence turns what Whiteout AI already records into plain-language compliance proof for 15 frameworks, from the EU AI Act to ISO/IEC 42001: a three-light AI Compliance Checkpoint, receipts and shareable proof.",
  );
  return (
    <PageTransition>
      <AuroraBackground variant="bluegreen" className="min-h-screen">
        <Navigation />
        <PageHero
          badge="Live Evidence"
          title={
            <>
              Proof of How Your Team Uses AI,
              <span className="block">
                <span className="text-[#1A5FB4]">Kept Up to Date.</span>
              </span>
            </>
          }
          lead={
            <>
              Pick the frameworks you're audited against. Live Evidence works out where you stand
              from what Whiteout already records, says in plain words what needs you, and keeps a
              receipt for every step.
            </>
          }
          actions={
            <>
              <Link href="/demo">
                <GradientButton variant="blue">
                  Book a demo <ArrowRight className="w-4 h-4 ml-2" />
                </GradientButton>
              </Link>
              <a href="#explore">
                <GradientButton variant="white">Click around the product</GradientButton>
              </a>
            </>
          }
          orbit={ORBIT}
          centerLabel="Live Evidence"
        />

        <FeatureSplit
          eyebrow="Quick wins"
          title="What needs you, how long it takes, and one button to start"
          body="Each item on Today is a short job with a clear finish: rate a tool nobody declared, sign off a step whose evidence is already on file, deploy what's missing to prove a control. Do it in place, and watch the light change."
          points={[
            "Sign-offs and ratings write through the same audited endpoints as the auditor view",
            "Read-only auditors see everything and change nothing",
            "Customer-owned steps stay on your Journey instead of turning the light red",
          ]}
          visual={<LiveEvidenceCheckpointSequence />}
        />

        {/* The checkpoint */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-[1fr_440px] gap-12 items-center">
              <ScrollReveal>
                <Eyebrow className="mb-4">The AI Compliance Checkpoint</Eyebrow>
                <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] tracking-tight leading-tight">
                  Three lights. One question answered: does anything need me today?
                </h2>
                <p className="mt-5 text-[16px] text-[#51617A] leading-relaxed">
                  Compliance owners told us they wanted less, not more. So the status is a traffic light, worked out
                  on the server from live data, and it changes the moment something needs you.
                </p>
                <dl className="mt-7 space-y-4">
                  {[
                    ["#1b8f42", "All clear", "Nothing needs you."],
                    ["#f5a000", "Needs attention", "One or two things to review, nothing urgent."],
                    ["#d92d20", "Action required", "Protection is off on a device, checks are failing open, a prohibited tool is in use, or more than two things are waiting."],
                  ].map(([c, t, d]) => (
                    <div key={t} className="flex gap-4">
                      <span className="mt-1 w-4 h-4 rounded-full flex-none" style={{ background: c, boxShadow: `0 0 0 4px ${c}33` }} />
                      <div>
                        <dt className="text-[#0F1B2D] font-semibold">{t}</dt>
                        <dd className="text-sm text-[#51617A] leading-relaxed">{d}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </ScrollReveal>
              <ScrollReveal direction="left">
                <div className="le-root rounded-[28px] p-6" style={{ height: "auto", background: "linear-gradient(180deg,#bfe1ff 0%,#dcefff 50%,#f2f8ff 100%)" }}>
                  <SignalCard light="amber" open={2} checkedAt="07:02" />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* The explorer */}
        <section id="explore" className="py-20 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="A platform inside the platform"
              title="Click around. This is Live Evidence"
              lead="Recreated from the shipping admin app: the masthead, the tabs and the screens are the real ones. Pick a framework to see its bloom, then try the other tabs."
              className="mb-10"
            />
            <Stage>
              <LiveEvidenceExplorer start="proof" />
            </Stage>
          </div>
        </section>

        {/* Receipts */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <ScrollReveal className="lg:order-2">
                <Eyebrow className="mb-4">Receipts, not screenshots</Eyebrow>
                <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] tracking-tight leading-tight">Every step shows the live numbers behind it</h2>
                <p className="mt-5 text-[16px] text-[#51617A] leading-relaxed">
                  A receipt is the evidence for one step, stamped with where it stands. Only steps the live
                  evidence fully covers are ever "proven automatically". The rest are backed by evidence and
                  confirmed by a person, or are yours to do. Live Evidence never says "compliant". It shows
                  evidence, proof and steps.
                </p>
                <div className="mt-6 grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                  {STATES.map((k) => (
                    <span key={k} className="flex items-center gap-2.5 text-sm text-[#0F1B2D]">
                      <span className="w-3.5 h-3.5 rounded-full flex-none" style={{ background: STATE[k].dot, border: `2px solid ${STATE[k].border}` }} />
                      {STATE[k].label}
                    </span>
                  ))}
                </div>
              </ScrollReveal>
              <ScrollReveal direction="right" className="lg:order-1">
                <div className="le-root rounded-[28px] p-8 grid gap-8" style={{ height: "auto", background: "linear-gradient(135deg,#dcefff 0%,#eef7ff 55%,#fff6dc 100%)" }}>
                  <Receipt index={0} refText="EU AI Act · Art. 26(5)" title="Monitor how your AI is used"
                    rows={[{ label: "Prompts and files checked", value: "18,412" }, { label: "Stopped or flagged", value: "233" }, { label: "Staff with a live client", value: "79 of 84" }]}
                    state="proven" stamp="on_file" when="refreshed 07:02" />
                  <Receipt index={1} refText="GDPR · Art. 28" title="Use AI vendors you have an agreement with"
                    rows={[{ label: "AI tools in the register", value: "5" }, { label: "Fully recorded", value: "3 of 5" }]}
                    state="signoff" stamp="sign_off" when="refreshed 07:02" />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Share proof */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Share proof"
              title="Show your work, without the homework"
              lead="When a board, a client or an insurer asks how you use AI, the answer is already written from the evidence on file."
            />
            <StaggerChildren className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: FileText, t: "One-page summary", d: "How we use AI, and how we keep it safe: sentences written from your live numbers. A sentence is left out when its number is missing." },
                { icon: ClipboardCheck, t: "Questionnaire answers", d: "The AI questions clients ask most, each answered from the same numbers, ready to paste." },
                { icon: ReceiptIcon, t: "Evidence packs", d: "Per-framework packs on demand or on a schedule, pushed to Vanta or Drata so your auditor sees them where they work." },
                { icon: ShieldCheck, t: "AI policy and procedure", d: "A suggested AI use policy template, and a procedure written from your current settings, to review, edit and adopt as your own." },
              ].map(({ icon: Icon, t, d }) => (
                <StaggerItem key={t}>
                  <div className="h-full card-surface rounded-xl p-6">
                    <Icon className="w-5 h-5 text-[#1A5FB4] mb-4" />
                    <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerChildren>
          </div>
        </section>

        {/* Frameworks */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="15 frameworks"
              title="Track exactly the frameworks you answer to"
              lead="Turn a framework on with its audit period and its steps, evidence and receipts appear. Turn it off and it's gone. Each mapping shows its review status until a specialist has checked it."
            />
            <ScrollReveal>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {FRAMEWORKS.map((f) => (
                  <div key={f} className="flex items-center gap-3 card-surface rounded-xl px-4 py-3 text-sm text-[#0F1B2D]">
                    <img src="/icononly_transparent_nobuffer.png" alt="" className="w-4 h-4 opacity-80" />
                    {f}
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Honest by design */}
        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="grid md:grid-cols-3 gap-6 card-surface rounded-xl p-8">
                {[
                  ["Nothing invented", "Every number traces to a live source and carries an as-of time. Where there is no source, the element is left out, never filled with an estimate."],
                  ["Same data, same answer", "A count in Live Evidence equals the same count in the Dashboard, AI Activity and Compliance Evidence for the same window."],
                  ["Counts, not content", "Live Evidence shows counts and settings only. Prompt text stays in your admin console, and override reasons are never shown."],
                ].map(([t, d]) => (
                  <div key={t}>
                    <h3 className="text-[#0F1B2D] font-semibold mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        <CtaBand title="See Live Evidence on your own data" body="We'll turn on the frameworks you're audited against and walk through your checkpoint, your Journey and your receipts." />
        <Footer />
      </AuroraBackground>
    </PageTransition>
  );
}

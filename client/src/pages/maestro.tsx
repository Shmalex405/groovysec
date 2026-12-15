// Maestro: free, open-core autonomous penetration testing, framed as AI put to
// work for an organization's own security. Facts come from the public repo
// (github.com/Shmalex405/maestro README: open core, licensing, trust layer,
// authorized use) and the release-generated counts in lib/maestro-release.
// The long-form page this replaced is in git history (pre 2026-12-15).
import { Link } from "wouter";
import {
  ArrowRight,
  BrainCircuit,
  Check,
  Cloud,
  FileCheck2,
  Github,
  Globe,
  KeyRound,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { GradientButton } from "@/components/ui/gradient-button";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { MaestroAssessmentDemo } from "@/components/maestro-assessment-demo";
import { PageTransition, ScrollReveal, StaggerChildren, StaggerItem } from "@/components/motion";
import { usePageMeta } from "@/lib/use-page-meta";
import { PageHero } from "@/components/site/page-hero";
import { SectionHeader } from "@/components/site/sections";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";
import {
  MAESTRO_AGENTS,
  MAESTRO_REPO,
  MAESTRO_TESTS,
  MAESTRO_TOOLS,
  MAESTRO_VERSION,
} from "@/lib/maestro-release";

const ORANGE = "#A05F00";

const SURFACES: TimelineItem[] = [
  { id: 1, icon: Globe, title: "Web, API & code", content: "Authorization boundaries, injection, SSRF, request smuggling, GraphQL and REST fuzzing, JWT attacks, IDOR, plus static analysis, secrets, dependencies and IaC.", category: "ALWAYS ON", relatedIds: [2, 5], status: "completed", energy: 95, tags: ["OWASP Top 10", "SAST"] },
  { id: 2, icon: Cloud, title: "Cloud", content: "AWS, Azure, GCP and Kubernetes enumeration, IAM privilege escalation, storage abuse, serverless and metadata endpoints.", category: "WHEN IN SCOPE", relatedIds: [1, 3], status: "completed", energy: 90, tags: ["AWS", "Azure", "GCP", "K8s"] },
  { id: 3, icon: KeyRound, title: "Identity", content: "Active Directory, Entra ID, M365, Okta, Google Workspace and Ping, with lockout-aware spraying, OAuth consent and SAML testing.", category: "WHEN IN SCOPE", relatedIds: [2, 4], status: "completed", energy: 88, tags: ["AD", "Entra", "Okta"] },
  { id: 4, icon: BrainCircuit, title: "AI & LLM", content: "OWASP LLM Top 10 and MITRE ATLAS: prompt injection, jailbreaks, system-prompt extraction, excessive agency, RAG isolation and MCP tool poisoning.", category: "WHEN IN SCOPE", relatedIds: [3, 5], status: "completed", energy: 92, tags: ["LLM Top 10", "ATLAS"] },
  { id: 5, icon: Layers, title: "Post-exploitation", content: "From a confirmed foothold: pivot, loot and escalate, the cross-surface continuation once anything yields access.", category: "FROM A FOOTHOLD", relatedIds: [4, 1], status: "completed", energy: 84, tags: ["Pivot", "Escalate"] },
];

export default function Maestro() {
  usePageMeta(
    "Maestro: Free, Open-Core Penetration Testing",
    `Maestro is free, open-core autonomous penetration testing: ${MAESTRO_AGENTS} specialized AI agents driving ${MAESTRO_TOOLS} security tools against systems you're authorized to test, with every exploitable finding re-proven under a deterministic oracle. Apache-2.0 core, runs on your machine.`,
  );

  return (
    <PageTransition>
      <AuroraBackground variant="orange" className="min-h-screen">
        <Navigation />

        <PageHero
          product="Maestro"
          badge="Open-core pentesting"
          variant="orange"
          centerLabel="Maestro"
          title={
            <>
              Find It First.
              <span className="block">Fix It Fast.</span>
              <span className="block" style={{ color: ORANGE }}>Free and Open Core.</span>
            </>
          }
          lead={
            <>
              Maestro puts AI to work for your security. An AI team lead directs {MAESTRO_AGENTS} specialist
              agents and {MAESTRO_TOOLS} security tools against the systems you're authorized to test, and every
              exploitable finding is re-proven before it reaches your report.
            </>
          }
          actions={
            <>
              <Link href="/maestro/install">
                <GradientButton variant="orange">
                  Get Maestro free <ArrowRight className="w-4 h-4 ml-2" />
                </GradientButton>
              </Link>
              <a href={MAESTRO_REPO} target="_blank" rel="noopener noreferrer" data-testid="link-github-source">
                <GradientButton variant="white">
                  <Github className="w-4 h-4 mr-2" /> Read the source
                </GradientButton>
              </a>
            </>
          }
          note={<span className="font-mono">Apache-2.0 core · v{MAESTRO_VERSION} · macOS, Windows, Linux · built on Kali Linux</span>}
          orbit={SURFACES}
        />

        {/* The assessment, running */}
        <section className="pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <MaestroAssessmentDemo />
              <p className="mt-5 text-sm text-[#6E7B8C] max-w-xl mx-auto text-center">
                Discover, exploit, verify, report: every one of the {MAESTRO_TESTS} tests in the matrix ends PASS,
                FAIL, N/A or BLOCKED. There is no "we didn't get to it".
              </p>
            </ScrollReveal>
          </div>
        </section>

        {/* Why it's free */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-[1fr_1.1fr] gap-12 items-center">
              <ScrollReveal>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-4" style={{ color: ORANGE }}>AI for good, aimed at your own systems</p>
                <h2 className="text-3xl lg:text-4xl font-bold text-[#0F1B2D] tracking-tight leading-tight">
                  Every organization deserves to find its weaknesses before an attacker does
                </h2>
                <p className="mt-5 text-[16px] text-[#51617A] leading-relaxed">
                  A serious penetration test costs five figures and takes weeks to schedule. That works for a bank.
                  It doesn't work for the clinic, the school district, the two-person startup holding real customer
                  data, or the non-profit running something critical on a volunteer budget. They aren't less exposed.
                </p>
                <p className="mt-4 text-[16px] text-[#51617A] leading-relaxed">
                  The scanners underneath have been free for decades. The hard part is the orchestration and the
                  judgement, so that's what Maestro does, and we don't put it behind an enterprise contract.
                </p>
              </ScrollReveal>
              <ScrollReveal direction="left">
                <div className="card-surface rounded-xl p-7">
                  <p className="microlabel-muted mb-5">What "free" means here</p>
                  <ul className="space-y-3.5">
                    {[
                      "The desktop app with every agent and every attack surface",
                      "No account, no licence key, no seat count, no sign-in",
                      "Runs on your machine: findings, targets and credentials stay there",
                      "Bring your own Claude or ChatGPT account; Maestro doesn't meter your usage",
                      "Signed builds for macOS, Windows and Linux, with a signed updater",
                    ].map((t) => (
                      <li key={t} className="flex gap-3 text-[15px] text-[#0F1B2D] leading-relaxed">
                        <Check className="w-4 h-4 mt-1 flex-none text-[#2E7D32]" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* Open core, plainly */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              accent={ORANGE}
              eyebrow="Open core, plainly"
              title="The tool is yours. What we sell is a signature and a service"
              lead="The source is public so you can read exactly what you're about to run before it sends a single payload. Here is how the licensing splits."
            />
            <StaggerChildren className="grid md:grid-cols-3 gap-4">
              <StaggerItem>
                <div className="card-surface h-full rounded-xl p-6">
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#2E7D32] mb-3">Apache-2.0</p>
                  <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">The open core</h3>
                  <p className="text-sm text-[#51617A] leading-relaxed">
                    The {MAESTRO_TOOLS} tool handlers, the Kali container, the backend, the app, the configuration and the
                    self-host deployment. Fork it, modify it, run it in production. Those rights are unconditional.
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="card-surface h-full rounded-xl p-6">
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-wider mb-3" style={{ color: ORANGE }}>Source-available</p>
                  <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">The assessment craft</h3>
                  <p className="text-sm text-[#51617A] leading-relaxed">
                    The agent playbooks, the orchestration skills and the oracle verification layer are in the repository,
                    readable and auditable, under a separate commercial licence. The free app includes them.
                  </p>
                </div>
              </StaggerItem>
              <StaggerItem>
                <div className="card-surface h-full rounded-xl p-6">
                  <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#1A5FB4] mb-3">Commercial</p>
                  <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">What we sell</h3>
                  <p className="text-sm text-[#51617A] leading-relaxed">
                    A human-signed attestation, because auditors want a named practitioner behind a report. And the team
                    backend with support, for several people working from the same findings in your own AWS account.
                  </p>
                </div>
              </StaggerItem>
            </StaggerChildren>
          </div>
        </section>

        {/* Trust */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              accent={ORANGE}
              eyebrow="Why you can trust the output"
              title="The model supplies the experiment, never the verdict"
              lead="Language models are agreeable: ask one whether an exploit worked and it may tell you what you want to hear. Maestro's answer is structural, enforced in code rather than in a prompt."
            />
            <StaggerChildren className="grid md:grid-cols-3 gap-4">
              {[
                { icon: ShieldCheck, t: "Oracle-verified findings", d: "Every exploitable finding is re-proven under one of six deterministic oracles, each with a mandatory control. The model cannot write “verified”: that's enforced in three places, including a database constraint." },
                { icon: FileCheck2, t: "No silent green checks", d: "If a test passed but the tool behind it was missing from the container or never exited cleanly, the result is forced to BLOCKED. A missing scanner can't look like clean coverage." },
                { icon: Layers, t: "Severity is earned", d: "Findings are re-rated from what exploitation actually achieved and whether it's reachable, not from a CVE's worst case. Reports show the original and the calibrated severity side by side." },
              ].map(({ icon: Icon, t, d }) => (
                <StaggerItem key={t}>
                  <div className="card-surface h-full rounded-xl p-6">
                    <Icon className="w-5 h-5 mb-4" style={{ color: ORANGE }} />
                    <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerChildren>
          </div>
        </section>

        {/* Get started */}
        <section className="py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader accent={ORANGE} eyebrow="Get started" title="Three steps to your first assessment" />
            <ScrollReveal>
              <ol className="grid md:grid-cols-3 gap-4">
                {[
                  ["Read, then install", "Vet the source, then install the signed build for macOS (Apple Silicon), Windows or Linux."],
                  ["Pull the toolkit", "Maestro runs its tools in a Kali Linux container. You need Docker and the toolkit image, about 15 GB."],
                  ["Connect your model", "Sign in with your own Claude or ChatGPT account, set your scope, and point it at a target you're authorized to test."],
                ].map(([t, d], i) => (
                  <li key={t} className="card-surface rounded-xl p-6">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full text-white text-sm font-semibold mb-4" style={{ background: ORANGE }}>{i + 1}</span>
                    <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </li>
                ))}
              </ol>
            </ScrollReveal>
            <ScrollReveal>
              <div className="mt-8 rounded-xl border border-[#A05F00]/25 bg-[#A05F00]/[0.05] px-6 py-5 text-sm text-[#0F1B2D] leading-relaxed">
                <b>Authorized use only.</b> Maestro performs real exploitation: it sends live payloads and reads data to
                prove impact. Every tool call is checked against your scope first, exclusions fail closed, and it's
                non-destructive by default. That's a guardrail, not permission. Only assess systems you own or are
                contracted to test.
              </div>
            </ScrollReveal>
            <ScrollReveal>
              <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/maestro/install">
                  <GradientButton variant="orange">
                    Get Maestro free <ArrowRight className="w-4 h-4 ml-2" />
                  </GradientButton>
                </Link>
                <Link href="/contact">
                  <GradientButton variant="white">Ask about attestation or the team backend</GradientButton>
                </Link>
              </div>
            </ScrollReveal>
          </div>
        </section>

        <Footer />
      </AuroraBackground>
    </PageTransition>
  );
}

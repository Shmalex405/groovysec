import { Link } from "wouter";
import { ArrowRight, Bot, Cloud, Code, Globe, Monitor, Plug, Smartphone } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { GradientButton } from "@/components/ui/gradient-button";
import { PageTransition, ScrollReveal, StaggerChildren, StaggerItem } from "@/components/motion";
import { usePageMeta } from "@/lib/use-page-meta";
import { PageHero } from "@/components/site/page-hero";
import { Architecture } from "@/components/site/architecture";
import { CoverageList, CtaBand, Eyebrow, FeatureSplit, SectionHeader } from "@/components/site/sections";
import { EnterpriseIdentity, FullLlmEngine } from "@/components/whiteout-differentiators";
import { HumanVisibilityAuditTrail, AiFootprintDiscovery, InfrastructureGovernance } from "@/components/whiteout-platform-capabilities";
import { SecurityCompliance } from "@/components/security-compliance";
import { PlatformIntegrations } from "@/components/platform-integrations";
import { Stage } from "@/components/site/sections";
import { ClaudeCodeBlock, OverrideCard, QuickSendCard, RedactCard } from "@/components/product/surfaces/block-cards";
import { FootprintSequence } from "@/components/product/admin/footprint-sequence";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";

const ORBIT: TimelineItem[] = [
  { id: 1, icon: Globe, title: "Browser", content: "Real-time checks inside AI web apps and inside Copilot and Gemini in Office and Workspace, including uploads, pastes and connector grants.", category: "ENFORCE", relatedIds: [2, 6], status: "completed", energy: 95, tags: ["Chrome", "Edge", "Firefox", "Safari"] },
  { id: 2, icon: Monitor, title: "Desktop", content: "Desktop Guard gates Enter, Send, paste and file drops in native AI apps, and brokers one sign-in for every surface on the device.", category: "ENFORCE", relatedIds: [1, 3], status: "completed", energy: 92, tags: ["macOS", "Windows"] },
  { id: 3, icon: Code, title: "IDE", content: "Pre-send checks and defender hooks for Claude Code, Codex, Copilot, Cursor and Antigravity; audit for JetBrains.", category: "ENFORCE", relatedIds: [2, 4], status: "completed", energy: 88, tags: ["VS Code", "JetBrains"] },
  { id: 4, icon: Cloud, title: "Servers", content: "The infrastructure agent reads the transcripts AI tools already write, plus tool calls, with no MITM proxy and never in the request path.", category: "AUDIT + SDK", relatedIds: [3, 5], status: "completed", energy: 86, tags: ["Go agent", "eBPF", "Bedrock"] },
  { id: 5, icon: Bot, title: "Your AI apps", content: "Register your own chatbots, agents and gateways once; they get the same policy, audit and SOC feed as SaaS assistants.", category: "SDK + API", relatedIds: [4, 6], status: "completed", energy: 84, tags: ["Python", "Node", "LiteLLM"] },
  { id: 6, icon: Plug, title: "Connector", content: "A governed MCP and OpenAPI front door to 23 business systems, vetted field by field and served with each person's own permissions.", category: "MCP", relatedIds: [5, 1], status: "completed", energy: 90, tags: ["Claude", "ChatGPT", "Cursor"] },
  { id: 7, icon: Smartphone, title: "Mobile", content: "Managed iOS and Android: AI app discovery and policy through MDM, with an audit trail.", category: "MDM", relatedIds: [1, 2], status: "in-progress", energy: 70, tags: ["iOS", "Android"] },
];

export default function Platform() {
  usePageMeta(
    "How Whiteout AI Works — No Proxy, Inside Every AI Tool",
    "Whiteout AI checks prompts, files and agent actions inside the browser, desktop apps, IDEs, servers and your own AI apps, with a private compliance engine that never sends your data to a third-party AI. No proxy, no TLS interception.",
  );
  return (
    <PageTransition>
      <AuroraBackground variant="bluegreen" className="min-h-screen">
        <Navigation />
        <PageHero
          badge="How it works"
          title={
            <>
              Inside Every AI Tool.
              <span className="block">Never in the Way.</span>
              <span className="block">
                <span className="text-[#1A5FB4]">No Proxy Required.</span>
              </span>
            </>
          }
          lead="Lightweight checks run where people use AI. One backend owns the verdict, the record and delivery to your SOC. The tools you approve keep working the way they always did."
          actions={
            <>
              <Link href="/demo">
                <GradientButton variant="blue">Book a demo <ArrowRight className="w-4 h-4 ml-2" /></GradientButton>
              </Link>
              <Link href="/tour">
                <GradientButton variant="white">See the product tour</GradientButton>
              </Link>
            </>
          }
          orbit={ORBIT}
        />

        <HumanVisibilityAuditTrail />

        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Architecture"
              title="Fast at the edge, authoritative at the core"
              lead="Endpoints check locally for speed and stay resilient. The backend decides, records and reports, so every surface answers to the same policy."
            />
            <Architecture />
          </div>
        </section>

        {/* What people see */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="What your people see"
              title="Every block comes with a way forward"
              lead="Hard blocks with no way out get worked around. So each group chooses its path: a redacted version, an accountable override with a written reason, or a one-tap send that's still recorded. These are the cards as the extension draws them."
            />
            <StaggerChildren className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              <StaggerItem>
                <p className="text-sm font-semibold text-[#0F1B2D] mb-1">Redacted version</p>
                <p className="text-sm text-[#51617A] mb-4">Whiteout blanks the sensitive values. Enter again sends the safe version; the original never leaves.</p>
                <RedactCard />
              </StaggerItem>
              <StaggerItem>
                <p className="text-sm font-semibold text-[#0F1B2D] mb-1">Accountable override</p>
                <p className="text-sm text-[#51617A] mb-4">A written reason of 20+ characters unlocks this exact content, once, for five minutes. Every override is audited.</p>
                <OverrideCard />
              </StaggerItem>
              <StaggerItem>
                <p className="text-sm font-semibold text-[#0F1B2D] mb-1">Quick Send</p>
                <p className="text-sm text-[#51617A] mb-4">For teams that want visibility without friction: the card still teaches, and the send is still recorded.</p>
                <QuickSendCard />
              </StaggerItem>
            </StaggerChildren>
            <div className="grid lg:grid-cols-[1fr_1.1fr] gap-10 items-center mt-16">
              <ScrollReveal>
                <Eyebrow className="mb-4">In the terminal, too</Eyebrow>
                <h3 className="text-2xl lg:text-3xl font-bold text-[#0F1B2D] tracking-tight">Claude Code and Codex get the same rules</h3>
                <p className="mt-4 text-[15px] text-[#51617A] leading-relaxed">
                  Defender hooks, installed and kept intact by Desktop Guard, judge each prompt and attached file
                  before the model sees it, stop risky tool calls, and scan tool output for planted instructions.
                  Nothing is sent until the verdict is in.
                </p>
              </ScrollReveal>
              <ScrollReveal direction="left"><ClaudeCodeBlock /></ScrollReveal>
            </div>
          </div>
        </section>

        <FullLlmEngine />

        <section className="pb-20 -mt-8">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="mt-12 grid md:grid-cols-3 gap-4">
                {[
                  ["Direction-aware", "Every rule targets internal and external AI separately. The same content can go to your own model and be stopped on its way to a public one."],
                  ["Explainable", "Each verdict names the rule that fired and why, with per-rule severity. Not an opaque score."],
                  ["Yours to tune", "Groups add their own rules for codenames, customer lists or hostnames; per-app exceptions let one tool skip a data class."],
                ].map(([t, d]) => (
                  <div key={t} className="card-surface rounded-xl p-6">
                    <h3 className="text-[#0F1B2D] font-semibold mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
            <ScrollReveal>
              <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[["PHI", 5], ["PII", 6], ["GDPR", 8], ["Finance", 9], ["Legal", 8], ["Confidential", 5], ["Security", 9], ["Code", 4]].map(([c, n]) => (
                  <div key={c as string} className="flex items-baseline justify-between rounded-xl border border-[#0F1B2D]/10 bg-white px-4 py-3">
                    <span className="text-sm text-[#0F1B2D]">{c}</span>
                    <span className="text-xs text-[#6E7B8C] font-mono">{n} rules</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        <AiFootprintDiscovery />

        <FeatureSplit
          eyebrow="Shadow AI, found and decided"
          title="See every AI tool on every endpoint, then decide"
          body="AI Footprint finds the AI installed and running across your devices and workloads, including local models and look-alike apps. Sanction the tools your teams need, block the ones they don't, and get coverage where it's missing."
          points={[
            "Known, unknown, built-in and embedded AI, with the signals behind each finding",
            "Decisions per tool: sanctioned, quarantined or blocked, enforced on every device",
            "Export an AI bill of materials for your auditors",
          ]}
          link={{ href: "/tour#footprint", label: "Watch it in the product tour" }}
          visual={<FootprintSequence />}
        />

        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader eyebrow="Coverage" title="The assistants your people actually use" lead="Standalone apps, AI embedded in the suites you already run, coding agents and the cloud APIs behind your own products." />
            <ScrollReveal>
              <CoverageList
                groups={[
                  { label: "AI web apps", items: ["ChatGPT", "Claude", "Gemini", "Microsoft Copilot", "Perplexity", "Mistral", "Grok", "DeepSeek", "Poe", "You.com", "HuggingFace Chat"] },
                  { label: "Embedded in your suite", items: ["M365 Copilot: Word", "Excel", "PowerPoint", "Outlook", "Teams", "SharePoint", "Gemini: Gmail", "Docs", "Sheets", "Slides", "Drive"] },
                  { label: "Desktop apps", items: ["ChatGPT Desktop", "Claude Desktop", "Claude for Chrome", "OpenAI Codex", "Microsoft Copilot", "Office Copilot", "Perplexity", "Gemini Desktop"] },
                  { label: "Coding agents & IDEs", items: ["Claude Code", "OpenAI Codex", "GitHub Copilot", "Cursor", "Windsurf", "Gemini CLI", "Aider", "VS Code Chat", "Antigravity"] },
                  { label: "Cloud AI providers", items: ["OpenAI", "Anthropic", "Google Vertex", "AWS Bedrock", "Azure OpenAI", "Mistral", "Cohere", "Groq", "Together", "Fireworks", "OpenRouter"] },
                  { label: "Your own AI", items: ["Guard API", "Python SDK", "Node SDK", "Zero-code auto-instrumentation", "LiteLLM guardrail", "OpenTelemetry", "Lambda layer"] },
                ]}
              />
            </ScrollReveal>
          </div>
        </section>

        <InfrastructureGovernance />
        <SecurityCompliance />
        <PlatformIntegrations />
        <EnterpriseIdentity />

        <section className="py-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-4">
            {[
              { href: "/platform/agents", t: "Agents & connectors", d: "Supervised autonomy, the governed MCP connector and prompt-injection defense." },
              { href: "/live-evidence", t: "Live Evidence", d: "Turn the record into plain-language proof for 15 frameworks." },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="group card-surface rounded-xl p-6 hover:border-[#1A5FB4]/40 transition-colors">
                <p className="text-[#0F1B2D] font-semibold mb-1">{l.t}</p>
                <p className="text-sm text-[#51617A] mb-3">{l.d}</p>
                <span className="inline-flex items-center text-sm text-[#1A5FB4]">Continue <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" /></span>
              </Link>
            ))}
          </div>
        </section>

        <CtaBand />
        <Footer />
      </AuroraBackground>
    </PageTransition>
  );
}

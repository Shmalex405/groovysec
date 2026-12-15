import { Link } from "wouter";
import { GradientButton } from "@/components/ui/gradient-button";
import RadialOrbitalTimeline, { type TimelineItem } from "@/components/ui/radial-orbital-timeline";
import { Calendar, Globe, Monitor, Code, Cloud, Smartphone, PlayCircle } from "lucide-react";
import {
  HeroTextReveal,
  HeroLine,
  ScrollReveal,
} from "@/components/motion";

const interceptorData: TimelineItem[] = [
  {
    id: 1,
    icon: Globe,
    title: "Browser",
    content: "Prompts, pastes, uploads and connector grants checked inside 40+ AI web apps, and inside Copilot and Gemini in Office and Workspace.",
    category: "ENDPOINT",
    relatedIds: [2, 3],
    status: "completed",
    energy: 95,
    tags: ["Chrome", "Edge", "Firefox", "Safari"],
  },
  {
    id: 2,
    icon: Monitor,
    title: "Desktop",
    content: "Native ChatGPT, Claude, Copilot, Codex and Perplexity apps: Enter, Send, paste and file drops checked before anything leaves.",
    category: "ENDPOINT",
    relatedIds: [1, 3],
    status: "completed",
    energy: 90,
    tags: ["macOS", "Windows"],
  },
  {
    id: 3,
    icon: Code,
    title: "IDE & Agents",
    content: "Claude Code, Codex, Copilot, Cursor and Antigravity, with defender hooks that stop prompt injection and hold risky agent actions for a person.",
    category: "DEV TOOLS",
    relatedIds: [1, 4],
    status: "completed",
    energy: 85,
    tags: ["VS Code", "JetBrains", "Cursor"],
  },
  {
    id: 4,
    icon: Cloud,
    title: "Servers & Apps",
    content: "Infrastructure agent, SDKs, LLM gateways and your own AI apps, plus a governed MCP connector to 23 business systems. No proxy in the path.",
    category: "CLOUD",
    relatedIds: [3, 5],
    status: "completed",
    energy: 88,
    tags: ["MCP", "SDK", "Bedrock"],
  },
  {
    id: 5,
    icon: Smartphone,
    title: "Mobile",
    content: "Managed iOS and Android: AI app discovery, app policy pushed through MDM, and an audit trail.",
    category: "MOBILE",
    relatedIds: [1, 4],
    status: "in-progress",
    energy: 70,
    tags: ["iOS", "Android"],
  },
];

export function HeroSection() {
  return (
    <section className="pt-40 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <HeroTextReveal>
              <HeroLine>
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-md bg-[#1A5FB4]/10 border border-[#1A5FB4]/25 text-sm mb-8">
                  <span className="font-semibold text-[#0F1B2D]">Whiteout AI</span>
                  <span className="w-px h-3.5 bg-[#1A5FB4]/30" />
                  <span className="text-[#1A5FB4] text-xs font-semibold uppercase tracking-[0.18em]">
                    AI Enablement Platform
                  </span>
                </div>
              </HeroLine>

              <HeroLine>
                <h1 className="text-5xl lg:text-6xl font-bold text-[#0F1B2D] mb-6 leading-tight tracking-tight">
                  Say Yes to AI.
                  <span className="block">Any Tool. Any Team.</span>
                  <span className="block">
                    <span className="text-[#1A5FB4]">
                      Safely Governed.
                    </span>
                  </span>
                </h1>
              </HeroLine>

              <HeroLine>
                <p className="text-lg text-[#51617A] mb-8 leading-relaxed max-w-lg">
                  Whiteout AI lets your organization adopt ChatGPT, Copilot, Claude Code and the agents that come next, with the guardrails built in. Every prompt, file and agent action is checked inside the tool itself, before it leaves. No proxy, no rerouted traffic, no blanket bans.
                </p>
              </HeroLine>
            </HeroTextReveal>

            <ScrollReveal delay={0.5}>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <Link href="/demo">
                  <GradientButton variant="blue">
                    <Calendar className="w-4 h-4 mr-2" />
                    Book a Demo
                  </GradientButton>
                </Link>
                <Link href="/tour">
                  <GradientButton variant="white">
                    <PlayCircle className="w-4 h-4 mr-2" />
                    See the Product Tour
                  </GradientButton>
                </Link>
              </div>

              <div className="text-sm text-[#6E7B8C] flex items-center">
                SOC 2 in progress
              </div>
              <div className="text-sm text-[#6E7B8C] flex items-center mt-1.5">
                Deploy fully inside your own AWS account. We never touch your data
              </div>
            </ScrollReveal>
          </div>

          {/* isolate traps the orbital nodes' inline z-index (up to 200) inside
              their own stacking context so they can't paint over the nav dropdowns */}
          <ScrollReveal direction="right" delay={0.3} className="relative isolate">
            <RadialOrbitalTimeline
              timelineData={interceptorData}
              centerMark
              centerLabel="Whiteout AI"
              variant="blue"
              className="scale-[0.85] lg:scale-100 -my-8"
            />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

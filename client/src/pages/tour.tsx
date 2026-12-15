import type { ComponentType, ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { PageTransition, ScrollReveal } from "@/components/motion";
import { GradientButton } from "@/components/ui/gradient-button";
import { usePageMeta } from "@/lib/use-page-meta";
import { Stage } from "@/components/site/sections";
import { LiveEvidenceCheckpointSequence } from "@/components/product/live-evidence/checkpoint-sequence";
import { DesktopRedactionSequence, RedactionSequence } from "@/components/product/surfaces/redaction-sequence";
import { FootprintSequence } from "@/components/product/admin/footprint-sequence";
import { AgentApprovalSequence } from "@/components/product/admin/agent-approval-sequence";
import { IdeApprovalSequence, PhoneApprovalSequence } from "@/components/product/surfaces/approval-sequences";
import { ConnectorSequence } from "@/components/product/admin/connector-sequence";
import { DashboardLive } from "@/components/product/admin/dashboard-live";

interface Scene {
  id: string;
  kicker: string;
  title: string;
  body: ReactNode;
  Component: ComponentType<{ rail?: boolean }>;
}

export const SCENES: Scene[] = [
  {
    id: "redaction",
    kicker: "In the flow of work",
    title: "Risky prompts become safe ones. Everyday prompts fly through",
    body: "Whiteout checks each prompt inside the page before it's sent. A production API key, an employee's salary or a patient's record number gets a redacted version on the spot: press Enter again and the safe version goes out. Everyday prompts turn the logo green and go straight through. The admin console records all of it.",
    Component: RedactionSequence,
  },
  {
    id: "redaction-desktop",
    kicker: "In the flow, on the desktop",
    title: "The same safe path in desktop AI apps",
    body: "Desktop Guard checks prompts in native AI apps, like the ChatGPT and Claude apps, before they leave the Mac. A bank account number, an unannounced acquisition or a new hire's SSN gets the same redacted version, while everyday prompts go straight through, all on record.",
    Component: DesktopRedactionSequence,
  },
  {
    id: "live-evidence",
    kicker: "Live Evidence",
    title: "Compliance that keeps itself up to date",
    body: "The AI Compliance Checkpoint reads your live evidence and tells you, in plain words, what needs you. Sign off a step and the receipt is filed. Rate a tool and the register is complete.",
    Component: LiveEvidenceCheckpointSequence,
  },
  {
    id: "footprint",
    kicker: "Shadow AI, found and decided",
    title: "Every AI tool on every endpoint, governed or not",
    body: "AI Footprint finds the AI installed and running on your devices, including the tools nobody declared. Review a finding, make a decision, and Whiteout enforces it.",
    Component: FootprintSequence,
  },
  {
    id: "agents",
    kicker: "Agents, supervised",
    title: "Every hold, in one queue",
    body: "Claude Code, Codex and connector agents keep working while Whiteout checks each action. A purchase, a production change or an external send waits for a person, with a countdown, in the console as well as on their desktop and phone.",
    Component: AgentApprovalSequence,
  },
  {
    id: "approvals-phone",
    kicker: "Approvals on your phone",
    title: "A teammate's agent asks. You decide from Slack",
    body: "Jordan's Claude Desktop, working through the Whiteout connector, wants to post outside the company. Emma, the approver, gets a Slack message, opens the request in the Whiteout AI app on their phone and approves. The agent posts that exact message, once.",
    Component: PhoneApprovalSequence,
  },
  {
    id: "approvals-ide",
    kicker: "Approvals on your computer",
    title: "A teammate's Claude Code pauses. You approve mid-task",
    body: "Jordan's agent reaches a production change that needs a platform lead, and Jordan can't approve it alone. On Emma's Mac, Desktop Guard puts the request over whatever is open. Touch ID confirms it's Emma deciding, so no agent can approve for itself. Then Jordan's agent carries on, once.",
    Component: IdeApprovalSequence,
  },
  {
    id: "connector",
    kicker: "The governed AI connector",
    title: "Connect AI assistants to company data, safely",
    body: "Claude, ChatGPT and Cursor reach Drive, Jira, Slack and 20 more sources through one governed connector. Each read is vetted field by field and served with the caller's own permissions.",
    Component: ConnectorSequence,
  },
  {
    id: "dashboard",
    kicker: "One console",
    title: "Every surface, one record",
    body: "Browser, desktop apps, IDEs, servers and connectors all report to one backend: one policy, one verdict, one audit trail.",
    Component: DashboardLive,
  },
];

export default function Tour() {
  usePageMeta(
    "Product Tour — Whiteout AI",
    "Whiteout AI in short sequences, drawn from the shipping product: in-place redaction, Live Evidence, shadow AI discovery, agent approvals and the governed AI connector.",
  );
  const only = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("only") : null;
  const scenes = only ? SCENES.filter((s) => s.id === only) : SCENES;

  return (
    <PageTransition>
      <div className="min-h-screen">
        <Navigation />
        {only ? null : (
          <section className="pt-36 pb-10">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1A5FB4] mb-4">Product tour</p>
              <h1 className="text-4xl lg:text-5xl font-bold text-[#0F1B2D] tracking-tight mb-5">
                See Whiteout AI at work
              </h1>
              <p className="text-lg text-[#51617A] max-w-2xl mx-auto">
                Short sequences, recreated from the product's own code: the screens,
                the words and the flows your people and your admins actually see.
              </p>
            </div>
          </section>
        )}

        <div className={only ? "pt-28 pb-16" : "pb-12"}>
          {scenes.map((s, i) => (
            <section key={s.id} id={s.id} className="py-14 scroll-mt-24">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <ScrollReveal>
                  <div className="grid lg:grid-cols-[1fr_1.4fr] gap-x-12 gap-y-3 items-end mb-7">
                    <div>
                      <p className="font-mono text-xs text-[#6E7B8C] mb-2">
                        {String(i + 1).padStart(2, "0")} · <span className="text-[#1A5FB4]">{s.kicker}</span>
                      </p>
                      <h2 className="text-2xl lg:text-3xl font-bold text-[#0F1B2D] tracking-tight">{s.title}</h2>
                    </div>
                    <p className="text-[15px] text-[#51617A] leading-relaxed">{s.body}</p>
                  </div>
                </ScrollReveal>
                <Stage><s.Component /></Stage>
              </div>
            </section>
          ))}
        </div>

        {only ? null : (
          <section className="py-24 border-t border-[#0F1B2D]/10">
            <div className="max-w-3xl mx-auto px-4 text-center">
              <h2 className="text-3xl font-bold text-[#0F1B2D] tracking-tight mb-5">See it on your own AI traffic</h2>
              <p className="text-[#51617A] mb-8">
                A live walkthrough on the tools your teams already use, tailored to the frameworks you're audited against.
              </p>
              <Link href="/demo">
                <GradientButton variant="blue">
                  Book a demo <ArrowRight className="w-4 h-4 ml-2" />
                </GradientButton>
              </Link>
            </div>
          </section>
        )}
        <Footer />
      </div>
    </PageTransition>
  );
}

import { Link } from "wouter";
import { ArrowRight, Bot, FileSearch, Hand, KeyRound, Plug, ShieldAlert, Terminal } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { GradientButton } from "@/components/ui/gradient-button";
import { PageTransition, ScrollReveal, StaggerChildren, StaggerItem } from "@/components/motion";
import { usePageMeta } from "@/lib/use-page-meta";
import { PageHero } from "@/components/site/page-hero";
import { CoverageList, CtaBand, SectionHeader, Showcase } from "@/components/site/sections";
import { ApprovalsShowcase } from "@/components/product/surfaces/approvals-showcase";
import { ConnectorSequence } from "@/components/product/admin/connector-sequence";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";
import { AgentsAreUsersProof, AiConnectorGrantGovernance } from "@/components/whiteout-platform-capabilities";

const ORBIT: TimelineItem[] = [
  { id: 1, icon: Terminal, title: "Coding agents", content: "Claude Code, Codex and Antigravity: prompts, attached files and tool calls judged before they run, through hooks Desktop Guard keeps installed.", category: "HOOKS", relatedIds: [2, 6], status: "completed", energy: 94, tags: ["Claude Code", "Codex"] },
  { id: 2, icon: Hand, title: "Approvals", content: "Purchases, production changes and external sends wait for a person. Approve from Desktop Guard, Slack or the console; it runs once.", category: "SUPERVISION", relatedIds: [1, 3], status: "completed", energy: 90, tags: ["Hold", "Approve", "Deny"] },
  { id: 3, icon: Plug, title: "Connector", content: "One governed MCP and OpenAPI front door from Claude, ChatGPT and Cursor to 23 business systems.", category: "MCP", relatedIds: [2, 4], status: "completed", energy: 92, tags: ["MCP", "OpenAPI"] },
  { id: 4, icon: KeyRound, title: "Per-user access", content: "Every read uses the caller's own credential, so the source system's permissions decide what each person's AI can see.", category: "IDENTITY", relatedIds: [3, 5], status: "completed", energy: 86, tags: ["OAuth 2.1", "SCIM"] },
  { id: 5, icon: FileSearch, title: "Vetting", content: "Each response is checked field by field before any model sees it: sensitive fields nulled, restricted documents never mentioned.", category: "DLP", relatedIds: [4, 6], status: "completed", energy: 88, tags: ["Fields", "Documents"] },
  { id: 6, icon: ShieldAlert, title: "Injection defense", content: "96 rules in 10 categories plus an on-server classifier catch instructions planted in documents and tool results.", category: "DEFENSE", relatedIds: [5, 1], status: "in-progress", energy: 80, tags: ["Beta", "Hash-chained log"] },
];

export default function PlatformAgents() {
  usePageMeta(
    "Agents & Connectors — Whiteout AI",
    "Let AI agents do real work with a person on the actions that matter, and connect Claude, ChatGPT and Cursor to company data through one governed MCP connector with per-user permissions and field-level vetting.",
  );
  return (
    <PageTransition>
      <AuroraBackground variant="bluegreen" className="min-h-screen">
        <Navigation />
        <PageHero
          badge="Agents & connectors"
          title={
            <>
              Agents That Act.
              <span className="block">People Who Decide.</span>
              <span className="block">
                <span className="text-[#1A5FB4]">All on Record.</span>
              </span>
            </>
          }
          lead="The AI tools worth adopting don't just answer questions. They run commands, read company data and change things. Whiteout gives agents the same rules as people, under their own identity, so you can let them work."
          actions={
            <>
              <Link href="/demo">
                <GradientButton variant="blue">Book a demo <ArrowRight className="w-4 h-4 ml-2" /></GradientButton>
              </Link>
              <Link href="/tour#agents">
                <GradientButton variant="white">See it in the tour</GradientButton>
              </Link>
            </>
          }
          orbit={ORBIT}
          centerLabel="Whiteout AI"
        />

        <AgentsAreUsersProof />

        <Showcase
          eyebrow="Supervised autonomy"
          title="Let agents keep working. Hold the actions that matter"
          lead="Whiteout checks every action an agent takes. Most run straight through. The risky few, like a purchase, a production change or a message outside the company, wait for an approver, not the person whose agent asked: a Slack message on their phone, a card on their desktop mid-task, or the queue in the console. Approve it, and that exact action runs once."
        >
          <ApprovalsShowcase />
        </Showcase>

        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <StaggerChildren className="grid md:grid-cols-3 gap-4">
              {[
                ["Rules by kind of action", "Set what needs a person by class: purchases, external sends, production changes, secrets access, deletes, installs and publishing code. Run new rules in shadow first."],
                ["Decide where you are", "Approvals arrive in Desktop Guard, in Slack or in the console. A held request carries its code, so the identical retry makes exactly that change, once."],
                ["Agents are actors, not loopholes", "An autonomous agent on a server gets its own identity in audit, approvals and activity, and it can never approve its own holds."],
              ].map(([t, d]) => (
                <StaggerItem key={t}>
                  <div className="h-full card-surface rounded-xl p-6">
                    <h3 className="text-[#0F1B2D] font-semibold mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerChildren>
          </div>
        </section>

        <AiConnectorGrantGovernance />

        <Showcase
          eyebrow="The governed AI connector"
          title="Connect AI assistants to company data, safely"
          lead="Employees connect Claude, ChatGPT or Cursor to Whiteout once. Every tool call reaches your systems with their own permissions, every response is vetted before the model sees it, and every call is on the record."
        >
          <ConnectorSequence />
        </Showcase>

        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <StaggerChildren className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: KeyRound, t: "Each person's own access", d: "Reads use the caller's own credential, so a drive or a mailbox shows each person's AI only what that person can already open. Google and Microsoft 365 roll out with one org-wide grant." },
                { icon: FileSearch, t: "Vetted before the model sees it", d: "Sensitive fields are nulled, and restricted documents are removed entirely, so the assistant never learns they exist. On errors, vetting fails closed." },
                { icon: Bot, t: "Governed writes", d: "Create, edit, comment and delete in eight systems, each Off, Allowed or Needs approval per source. What can't leave a source can't be written into one.", beta: true },
                { icon: ShieldAlert, t: "Injection-aware", d: "Documents an assistant reads are scanned for planted instructions. A flagged read marks the session, and its follow-up changes are flagged or held.", beta: true },
              ].map(({ icon: Icon, t, d, beta }) => (
                <StaggerItem key={t}>
                  <div className="h-full card-surface rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Icon className="w-5 h-5 text-[#1A5FB4]" />
                      {beta ? <span className="text-[10px] font-mono uppercase tracking-wider text-[#A05F00] border border-[#A05F00]/30 rounded px-1.5 py-0.5">Beta</span> : null}
                    </div>
                    <h3 className="text-base font-semibold text-[#0F1B2D] mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerChildren>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader eyebrow="23 sources" title="One front door to the systems your teams use" lead="Claude Desktop, claude.ai, Claude Code and Cursor connect over MCP; ChatGPT and Gemini over the same tools as OpenAPI. Same vetting, same audit, both protocols." />
            <ScrollReveal>
              <CoverageList
                groups={[
                  { label: "Projects & issues", items: ["Jira", "Confluence", "GitHub", "GitLab", "Linear", "Asana", "Trello"] },
                  { label: "Communication", items: ["Slack", "Microsoft Teams", "Zoom", "Intercom"] },
                  { label: "Email & calendar", items: ["Gmail", "Google Calendar", "Outlook Mail", "Outlook Calendar"] },
                  { label: "Documents & storage", items: ["Google Drive", "SharePoint", "OneDrive", "Box", "Dropbox", "Notion"] },
                  { label: "CRM & business", items: ["Salesforce", "HubSpot"] },
                  { label: "AI clients", items: ["Claude Desktop", "claude.ai", "Claude Code", "Cursor", "ChatGPT", "Gemini"] },
                ]}
              />
            </ScrollReveal>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Prompt-injection defense"
              title="When a document tells the AI what to do"
              lead="The classic agent attack is a file that instructs the assistant to post, delete or send something. Whiteout watches for it at every layer, and holds the follow-up for a person instead of breaking the work."
            />
            <ScrollReveal>
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  ["Defender hooks", "Prompt, pre-tool and post-tool hooks in Claude Code, Codex and Cursor catch instruction overrides, jailbreaks, encoded payloads, fake system messages and exfiltration. Tuned to warn, so developers keep them on."],
                  ["Self-protection", "Any command that edits the hooks or stops Whiteout is blocked outright, even in assessment mode. A 60-second integrity check repairs drift."],
                  ["Server-side detector (Beta)", "96 rules in 10 categories plus an on-server classifier, for your own AI apps and connector results. Every scan joins a hash-chained log you can verify."],
                ].map(([t, d]) => (
                  <div key={t} className="card-surface rounded-xl p-6">
                    <h3 className="text-[#0F1B2D] font-semibold mb-2">{t}</h3>
                    <p className="text-sm text-[#51617A] leading-relaxed">{d}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        <CtaBand title="Put your agents to work" body="We'll show held actions, approvals and the governed connector on the tools your teams already use." />
        <Footer />
      </AuroraBackground>
    </PageTransition>
  );
}

// "Distributed at the edge, authoritative at the core": the platform map from
// FEATURES.md drawn as three columns. Surfaces check locally and forward to one
// backend, which owns the verdict and the record and connects out.
import { ScrollReveal } from "@/components/motion";
import { SpinningMark } from "@/components/ui/spinning-mark";

const SURFACES: [string, string][] = [
  ["Browser extension", "Chrome · Edge · Firefox · Safari"],
  ["Desktop Guard", "macOS · Windows"],
  ["IDE extensions & agent hooks", "VS Code · JetBrains · Claude Code · Codex · Cursor"],
  ["Infrastructure agent", "Transcripts · tool calls · eBPF egress · Bedrock"],
  ["SDKs & custom AI apps", "Python · Node · LiteLLM · OpenTelemetry"],
  ["AI connector", "MCP + OpenAPI for Claude, ChatGPT, Cursor"],
  ["Mobile", "Managed iOS & Android via MDM"],
];

const OUTS: [string, string][] = [
  ["Identity & devices", "SSO with 9 providers · SCIM · Intune, Jamf, Kandji and more"],
  ["Your SOC", "Splunk · Sentinel · Elastic · QRadar · S3 · Tines · webhooks"],
  ["Live Evidence & reports", "15 frameworks · evidence packs · Vanta & Drata"],
  ["Business systems", "23 sources, read with each person's own permissions"],
];

function Flow() {
  return (
    <div className="hidden lg:flex flex-col justify-center items-center gap-10 px-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="relative block w-12 h-px bg-[#0F1B2D]/15 overflow-hidden">
          <span className="absolute top-0 left-0 w-4 h-px bg-[#1A5FB4]" style={{ animation: `flow-dot 1.8s linear ${i * 0.5}s infinite` }} />
        </span>
      ))}
    </div>
  );
}

export function Architecture() {
  return (
    <ScrollReveal>
      <div className="grid lg:grid-cols-[1fr_auto_1.05fr_auto_1fr] gap-4 lg:gap-2 items-stretch">
        <div className="card-surface rounded-xl p-5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6E7B8C] mb-3">Where people use AI</p>
          <ul className="space-y-2.5">
            {SURFACES.map(([t, d]) => (
              <li key={t} className="rounded-lg bg-[#F4F7FB] border border-[#0F1B2D]/10 px-3 py-2">
                <span className="block text-sm font-medium text-[#0F1B2D]">{t}</span>
                <span className="block text-xs text-[#6E7B8C]">{d}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-[#6E7B8C] leading-relaxed">Each surface checks locally first, in milliseconds, then asks the backend for the verdict.</p>
        </div>
        <Flow />
        <div className="rounded-xl border border-[#1A5FB4]/30 bg-white shadow-[0_1px_2px_rgba(15,27,45,0.05),0_12px_32px_rgba(15,27,45,0.07)] p-6 flex flex-col">
          <div className="flex items-center gap-2.5 mb-5">
            <SpinningMark className="w-7 h-7" />
            <div>
              <p className="text-[#0F1B2D] font-semibold leading-tight">Whiteout backend</p>
              <p className="text-xs text-[#1A5FB4]">One policy · one verdict · one record</p>
            </div>
          </div>
          <div className="space-y-3 flex-1">
            {[
              ["Compliance engine", "A private model on dedicated infrastructure reads what each prompt, file or tool call contains, and names the rule that fired. No third-party AI judges your data."],
              ["Policy", "54 expert-written rules across 8 data classes, set per group, per AI app and per direction: internal models and public AI can follow different rules."],
              ["The record", "Every verdict, override, redacted send and agent action in one audit trail, delivered to your SIEM and summed up in Live Evidence."],
            ].map(([t, d]) => (
              <div key={t} className="rounded-xl bg-[#F4F7FB] border border-[#0F1B2D]/10 p-4">
                <p className="text-sm font-semibold text-[#0F1B2D] mb-1">{t}</p>
                <p className="text-[13px] text-[#51617A] leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
        <Flow />
        <div className="card-surface rounded-xl p-5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6E7B8C] mb-3">Connects to</p>
          <ul className="space-y-2.5">
            {OUTS.map(([t, d]) => (
              <li key={t} className="rounded-lg bg-[#F4F7FB] border border-[#0F1B2D]/10 px-3 py-2.5">
                <span className="block text-sm font-medium text-[#0F1B2D]">{t}</span>
                <span className="block text-xs text-[#6E7B8C] leading-relaxed">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-5 rounded-xl border border-[#2E7D32]/20 bg-[#2E7D32]/[0.05] px-5 py-3.5 text-sm text-[#0F1B2D] flex flex-wrap gap-x-6 gap-y-1.5">
        <span className="text-[#2E7D32] font-medium">Not in the path:</span>
        <span>no proxy</span>
        <span>no TLS interception</span>
        <span>no certificates on devices</span>
        <span>no DNS rerouting</span>
        <span className="text-[#6E7B8C]">Network observation is metadata-only and never blocks traffic.</span>
      </div>
    </ScrollReveal>
  );
}

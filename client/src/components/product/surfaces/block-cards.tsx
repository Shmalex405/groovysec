// What a person sees when Whiteout stops something, as the clients draw it:
// the browser card (content_script.js groovysecCardShell + override_lib.js copy)
// in its three "way forward" modes, and the Claude Code hook message
// (.claude/hooks/whiteout-defender/prompt-defender.py).
import type { ReactNode } from "react";
import { WhiteoutMark } from "./whiteout-mark";

const FONT = "system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";

function Shell({ title, meta, message, chips, children, tone = "red" }: {
  title: string;
  meta: string;
  message: string;
  chips: string[];
  children: ReactNode;
  tone?: "red" | "amber";
}) {
  return (
    <div
      className="text-left"
      style={{
        width: "100%",
        maxWidth: 372,
        background: "#fff",
        borderRadius: 16,
        border: "1px solid rgba(16,24,40,.10)",
        boxShadow: "0 20px 48px rgba(0,0,0,.24), 0 2px 6px rgba(0,0,0,.08)",
        padding: "14px 14px 14px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        font: `13px/1.45 ${FONT}`,
        color: "#344054",
      }}
    >
      <div className="flex items-start gap-2.5">
        <WhiteoutMark tone={tone} size={28} />
        <div className="flex-1 min-w-0">
          <div style={{ font: `700 14.5px/1.3 ${FONT}`, color: tone === "red" ? "#b42318" : "#b54708" }}>{title}</div>
          <div style={{ fontSize: 11.5, color: "#667085" }}>{meta}</div>
        </div>
        <span className="flex items-center justify-center w-[30px] h-[30px] rounded-lg text-[20px] leading-none" style={{ color: "#667085" }}>×</span>
      </div>
      <div>{message}</div>
      <div className="flex flex-wrap gap-1.5">
        {chips.map((c) => (
          <span key={c} style={{ padding: "2px 9px", borderRadius: 999, font: `600 11.5px/1.45 ${FONT}`, color: "#b42318", background: "#fef3f2", border: "1px solid #fecdca" }}>{c}</span>
        ))}
      </div>
      <div style={{ borderTop: "1px solid #eaecf0", paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>{children}</div>
    </div>
  );
}

function Primary({ children, dim = false }: { children: ReactNode; dim?: boolean }) {
  return (
    <span className="inline-flex items-center self-end" style={{ minHeight: 32, padding: "6px 13px", borderRadius: 8, font: `600 12.5px ${FONT}`, background: "#0b2545", color: "#fff", whiteSpace: "nowrap", opacity: dim ? 0.5 : 1 }}>
      {children}
    </span>
  );
}

export function RedactCard() {
  return (
    <Shell title="Prompt Blocked" meta="Prompt · checked in 2.1s" message="This prompt includes a customer's card number and billing address."
      chips={["Prevent credit or debit card numbers from being shared"]}>
      <div style={{ fontSize: 12, lineHeight: 1.4, color: "#1d2939", background: "#f9fafb", border: "1px solid #d0d5dd", borderRadius: 8, padding: 8 }}>
        Draft a refund email for the customer whose card ends{" "}
        <mark style={{ background: "#fef0c7", color: "#93370d", borderRadius: 2, padding: "0 1px" }}>______</mark>, billed to{" "}
        <mark style={{ background: "#fef0c7", color: "#93370d", borderRadius: 2, padding: "0 1px" }}>______</mark>.
      </div>
      <div className="flex items-center justify-between gap-2">
        <span style={{ fontSize: 11, fontWeight: 500 }}>Press Enter to send this redacted version.</span>
        <Primary>Send redacted version</Primary>
      </div>
      <div style={{ fontSize: 11, color: "#08548f" }}>Edit my prompt · Send the original instead (justification required)</div>
      <div style={{ fontSize: 11, color: "#475467" }}>Whiteout records what was sent.</div>
    </Shell>
  );
}

export function OverrideCard() {
  return (
    <Shell title="File Blocked" meta="File · Q3-board-pack.pdf · checked in 3.4s" message="The file contains unannounced quarterly results and acquisition terms."
      chips={["Prevent sharing of unreleased earnings, audit findings, and financial models", "Prevent merger or acquisition information from being shared"]}>
      <div style={{ fontSize: 11, fontWeight: 500, color: "#475467" }}>Need to proceed anyway? Your organization allows audited overrides.</div>
      <div style={{ minHeight: 54, padding: "8px 10px", border: "1px solid #0199d2", boxShadow: "0 0 0 3px rgba(1,153,210,.18)", borderRadius: 8, fontSize: 13, color: "#101828" }}>
        Approved by the CFO for the audit committee's review in our internal Copilot workspace.
      </div>
      <Primary>Override &amp; Send</Primary>
    </Shell>
  );
}

export function QuickSendCard() {
  return (
    <Shell title="Prompt Blocked" meta="Prompt · checked in 1.6s" message="This prompt contains a customer's bank account number."
      chips={["Prevent bank account numbers from being shared"]}>
      <div className="flex items-center justify-between gap-2">
        <span style={{ fontSize: 11.5, fontWeight: 500 }}>Press Enter again to send anyway. This send will be recorded.</span>
        <Primary>Send anyway</Primary>
      </div>
    </Shell>
  );
}

/** The UserPromptSubmit hook's message in Claude Code (prompt-defender.py). */
export function ClaudeCodeBlock() {
  const lines: [string, string?][] = [
    ["🛑 WHITEOUT AI — PROMPT BLOCKED", "#f97066"],
    ["   Nothing was sent to Claude Code."],
    [""],
    ['   Prompt:   "Use this key to debug the deploy: AKIA4…"'],
    ["   Why:      The prompt contains a live cloud access key."],
    ["   Policy:   • Prevent API keys, credentials, secrets, and config files from being shared"],
    [""],
    ["🟡 NEED TO SEND IT ANYWAY?  (accountable override — audited)", "#fdb022"],
    ["   Send your business justification (20+ characters):"],
    ["             whiteout override: <why this is needed>", "#7dd3fc"],
    ["   🔒 The override unlocks this exact prompt only."],
    [""],
    ["🟢 OR remove the sensitive content and send a new prompt.", "#86efac"],
  ];
  return (
    <div className="w-full rounded-xl overflow-hidden text-left" style={{ background: "#0b0f17", boxShadow: "0 0 0 1px rgba(255,255,255,.08), 0 20px 48px rgba(0,0,0,.4)" }}>
      <div className="flex items-center gap-2 px-3.5 h-8" style={{ background: "#141a25", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
        <i className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" /><i className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" /><i className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-2 text-[11.5px] text-slate-400 font-mono">claude — ~/acme/deploy</span>
      </div>
      <pre className="m-0 p-4 text-[11.5px] leading-[1.55] font-mono whitespace-pre-wrap" style={{ color: "#cbd5e1" }}>
        {lines.map(([t, c], i) => (
          <span key={i} style={{ color: c, display: "block", minHeight: "1.55em" }}>{t}</span>
        ))}
      </pre>
    </div>
  );
}

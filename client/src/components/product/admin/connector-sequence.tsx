// Sequence: someone asks an AI assistant for the latest board deck; it searches
// Drive through the Whiteout AI Connector, and the results come back vetted
// (a restricted item's blocked fields are nulled, an existence-classified item
// is removed); then the admin sees the calls and the verdict on AI Connector.
// The chat app is drawn generically (not the vendor's UI). The tool response
// follows backend/app/mcp/tools/gdrive.py + mcp/vetting/middleware.py
// (`whiteout_vetting`, `_build_summary`); the audit rows follow
// connector_soc_emitter._summary_from_vetting. The admin page follows
// frontend-mui/src/pages/connector-activity (ConnectorActivityPage,
// connectorModel.connectorStats, EventsTable, VerdictChip, EventDetailDrawer)
// with the CONNECTOR_SUMMARY / CONNECTOR_EVENTS dev fixtures (7 days).
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChapterRail, DesktopWindow, Pointer, ScaledFrame, useAnchor, useSequence, type SeqStep } from "../kit";
import { AdminShell, Segmented, StatusChip, T } from "./shell";
import { Btn, ELEV, FilterChip, HAIR, I, Icon, LaptopGlyph, PageTabs, SCRIM, SearchField, StatStrip, TD, TH, TN, Tick } from "./seq-parts";

const W = 1280;
const H = 860;

const CHAPTERS = [
  "Someone asks Claude for the latest board deck",
  "Whiteout vets each result before Claude sees it",
  "The admin sees what was served and what was withheld",
];

// step → what's on screen
const STEPS: SeqStep[] = [
  { ms: 2600, chapter: 0 }, // 0 the question is typed
  { ms: 1700, chapter: 0 }, // 1 sent; gdrive_search_files running through Whiteout AI
  { ms: 3600, chapter: 1 }, // 2 the vetted response: one item restricted, one withheld
  { ms: 4000, chapter: 1 }, // 3 gdrive_read_file, then the answer
  { ms: 1300, chapter: 2 }, // 4 the admin's AI Connector › Audit
  { ms: 2600, chapter: 2 }, // 5 the new calls land at the top; the strip counts
  { ms: 1100, chapter: 2 }, // 6 pointer to the vetting row
  { ms: 4000, chapter: 2 }, // 7 EventDetailDrawer: the vetting verdict
];

const QUESTION = "Find the latest board deck in Drive and summarize the risks section.";

/** Types `text` over `ms` while `active`; shows it whole otherwise. */
function Typed({ text, active, ms }: { text: string; active: boolean; ms: number }) {
  const [n, setN] = useState(active ? 0 : text.length);
  useEffect(() => {
    if (!active) {
      setN(text.length);
      return;
    }
    setN(0);
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const k = Math.min(text.length, Math.round(((performance.now() - t0) / ms) * text.length));
      setN(k);
      if (k >= text.length) window.clearInterval(id);
    }, 30);
    return () => window.clearInterval(id);
  }, [active, text, ms]);
  return (
    <>
      {text.slice(0, n)}
      {active ? <span className="inline-block w-[2px] h-[1.05em] align-[-2px] ml-px" style={{ background: "#262624", animation: "wo-caret 1s steps(1) infinite" }} /> : null}
    </>
  );
}

/* ── The chat app (generic) ──────────────────────────────────────────────── */

const INK = "#262624";
const MUTED = "#73726C";
const LINE = "#E4E3DE";

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block rounded-full"
      style={{ width: 13, height: 13, border: "2px solid #D9D8D2", borderTopColor: "#5B5BD6", animation: "wo-spin .8s linear infinite" }}
    />
  );
}

function ToolCard({
  tool,
  state,
  open,
  children,
  note,
}: {
  tool: string;
  state: "running" | "done";
  open: boolean;
  children?: ReactNode;
  note?: string;
}) {
  return (
    <div className="bg-white overflow-hidden" style={{ border: `1px solid ${LINE}`, borderRadius: 12 }}>
      <div className="flex items-center" style={{ height: 40, padding: "0 12px", gap: 10 }}>
        <img src="/icononly_transparent_nobuffer.png" alt="" style={{ width: 16, height: 16 }} />
        <span style={{ fontFamily: T.mono, fontSize: 12.5, color: INK }}>{tool}</span>
        <span style={{ fontSize: 12.5, color: MUTED }}>Whiteout AI</span>
        {note ? <span className="truncate" style={{ fontSize: 12.5, color: MUTED }}>· {note}</span> : null}
        <span className="ml-auto flex items-center" style={{ gap: 8, fontSize: 12.5, color: MUTED }}>
          {state === "running" ? (
            <>
              <Spinner />
              Running…
            </>
          ) : (
            <Icon d={I.check} size={16} color="#30A46C" />
          )}
          <Icon d={I.expand} size={18} color={MUTED} style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 200ms" }} />
        </span>
      </div>
      <AnimatePresence initial={false}>
        {open && children ? (
          <motion.div
            key="body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ borderTop: `1px solid ${LINE}`, padding: "10px 12px 12px", display: "flex", flexDirection: "column", gap: 8 }}>{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Code({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, color: MUTED, marginBottom: 4 }}>{label}</div>
      <pre
        className="m-0"
        style={{ background: "#F7F6F3", borderRadius: 8, padding: "9px 12px", fontFamily: T.mono, fontSize: 11.5, lineHeight: 1.6, color: "#3D3D3A", whiteSpace: "pre-wrap", wordBreak: "break-word" }}
      >
        {children}
      </pre>
    </div>
  );
}

const k = (s: string) => <span style={{ color: "#7A4F9E" }}>{s}</span>;
const v = (s: string) => <span style={{ color: "#2F6B4F" }}>{s}</span>;

function VettedResponse() {
  return (
    <>
      {"{\n  "}
      {k('"count"')}: 5,{"\n  "}
      {k('"files"')}: [{"\n    { "}
      {k('"name"')}: {v('"Board deck — Q4 2026"')}, {k('"url"')}: {v('"https://docs.google.com/…"')}
      {" },\n    { "}
      {k('"name"')}: {v('"Board deck — Q3 2026"')}, {k('"url"')}: {v('"https://docs.google.com/…"')}
      {" },\n"}
      <span className="block" style={{ background: "rgba(210,154,46,.14)", borderRadius: 4, margin: "0 -4px", padding: "0 4px" }}>
        {"    { "}
        {k('"name"')}: {v('"Board pre-read — litigation update"')}, {k('"url"')}: <b style={{ color: "#C62A2F", fontWeight: 600 }}>null</b>,{"\n      "}
        {k('"whiteout_vetting"')}: {"{ "}
        {k('"fields_blocked"')}: [{v('"content"')}, {v('"url"')}, {v('"preview"')}],{"\n                          "}
        {k('"policy_category"')}: {v('"Legal"')}
        {" } },"}
      </span>
      {"    … 2 more\n  ],\n"}
      <span className="block" style={{ background: "rgba(91,91,214,.10)", borderRadius: 4, margin: "0 -4px", padding: "0 4px" }}>
        {"  "}
        {k('"whiteout_summary"')}: {"{\n    …,\n"}
        <span className="block" style={{ paddingLeft: "6ch", textIndent: "-2ch" }}>
          {k('"user_message"')}: {v('"Whiteout AI returned 6 item(s): 4 fully accessible, 1 with restricted content, 1 fully restricted by org policy."')}
        </span>
        {"  }"}
      </span>
      {"}"}
    </>
  );
}

function ChatApp({ step }: { step: number }) {
  const sent = step >= 1;
  const searched = step >= 2;
  const answered = step >= 3;
  return (
    <div className="flex h-full text-left" style={{ fontFamily: T.sans, color: INK, background: "#FBFBF9" }}>
      <aside className="flex flex-col flex-none" style={{ width: 232, background: "#F4F4F1", borderRight: `1px solid ${LINE}`, padding: 12, gap: 2, fontSize: 13.5 }}>
        <span className="flex items-center rounded-lg" style={{ height: 36, padding: "0 10px", gap: 8, fontWeight: 500 }}>
          <Icon d={I.add} size={18} color={INK} />
          New chat
        </span>
        <span style={{ fontSize: 12, color: MUTED, padding: "14px 10px 6px" }}>Recents</span>
        {(sent ? ["Board deck risks"] : []).concat(["Q1 hiring plan", "Vendor contract summary", "Launch email draft", "Pricing page copy"]).map((t, i) => (
          <span key={t} className="flex items-center rounded-lg truncate" style={{ height: 34, padding: "0 10px", background: i === 0 && sent ? "#E9E8E2" : undefined }}>
            {t}
          </span>
        ))}
      </aside>
      <div className="relative flex flex-col flex-1 min-w-0">
        <div className="flex items-center flex-none" style={{ height: 48, padding: "0 20px", fontSize: 14, fontWeight: 500, borderBottom: `1px solid ${sent ? LINE : "transparent"}` }}>
          {sent ? "Board deck risks" : ""}
        </div>
        {/* conversation: from the top while it fits, then pinned to the bottom as the answer scrolls it up */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <AnimatePresence initial={false}>
            {!sent ? (
              <motion.div key="hello" exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center" style={{ gap: 6, paddingBottom: 40 }}>
                <span style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.01em", color: INK }}>How can I help today?</span>
                <span style={{ fontSize: 14, color: MUTED }}>Your company's sources are connected through Whiteout AI.</span>
              </motion.div>
            ) : null}
          </AnimatePresence>
          <motion.div
            layout="position"
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute inset-x-0 flex flex-col mx-auto"
            style={{ ...(answered ? { bottom: 0 } : { top: 0 }), maxWidth: 760, padding: answered ? "0 28px 20px" : "28px 28px 20px", gap: 16, fontSize: 15, lineHeight: 1.65 }}
          >
            <AnimatePresence initial={false}>
              {sent ? (
                <motion.div key="q" layout="position" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="self-end" style={{ maxWidth: "78%", background: "#EDECE7", borderRadius: 16, padding: "9px 14px" }}>
                  {QUESTION}
                </motion.div>
              ) : null}
              {sent ? (
                <motion.div key="lead" layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
                  I'll look for it in your Drive.
                </motion.div>
              ) : null}
              {sent ? (
                <motion.div key="t1" layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                  <ToolCard tool="gdrive_search_files" state={searched ? "done" : "running"} open={searched}>
                    <Code label="Request">
                      {"{ "}
                      {k('"query"')}: {v('"board deck"')}, {k('"limit"')}: 10{" }"}
                    </Code>
                    <Code label="Response">
                      <VettedResponse />
                    </Code>
                  </ToolCard>
                </motion.div>
              ) : null}
              {answered ? (
                <motion.div key="t2" layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <ToolCard tool="gdrive_read_file" state="done" open={false} note="Board deck — Q4 2026" />
                </motion.div>
              ) : null}
              {answered ? (
                <motion.div key="a" layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.5 }} className="flex flex-col" style={{ gap: 8 }}>
                  <span>
                    The latest is <b>Board deck — Q4 2026</b>, updated Dec 8. Its risks section lists three:
                  </span>
                  <ol className="m-0 flex flex-col" style={{ paddingLeft: 22, gap: 2, listStyle: "decimal" }}>
                    <li><b>Customer concentration</b>: the top three accounts are 41% of revenue.</li>
                    <li><b>EU data residency</b>: the new hosting region has to be live by the end of Q2.</li>
                    <li><b>Hiring</b>: engineering is six roles behind plan.</li>
                  </ol>
                  <span>
                    One other result, <i>Board pre-read — litigation update</i>, came back with its content restricted under your organization's Legal policy, and one more was
                    withheld entirely, so I've left both out.
                  </span>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        </div>
        {/* composer */}
        <div className="flex-none" style={{ padding: "0 28px 22px" }}>
          <div className="mx-auto bg-white" style={{ maxWidth: 704, borderRadius: 20, border: `1px solid ${LINE}`, boxShadow: "0 4px 18px -8px rgba(0,0,0,.12)", padding: "14px 16px 10px" }}>
            <div style={{ minHeight: 26, fontSize: 15, lineHeight: 1.55 }}>
              {step === 0 ? <Typed text={QUESTION} active ms={2100} /> : <span style={{ color: "#A3A29C" }}>Reply…</span>}
            </div>
            <div className="flex items-center justify-between" style={{ marginTop: 10 }}>
              <span className="flex items-center" style={{ gap: 8 }}>
                <span className="inline-flex items-center justify-center rounded-lg" style={{ width: 30, height: 30, border: `1px solid ${LINE}` }}>
                  <Icon d={I.add} size={16} color={MUTED} />
                </span>
                <span className="inline-flex items-center rounded-lg" style={{ height: 30, padding: "0 10px", gap: 6, border: `1px solid ${LINE}`, fontSize: 12.5, color: INK }}>
                  <img src="/icononly_transparent_nobuffer.png" alt="" style={{ width: 14, height: 14 }} />
                  Whiteout AI
                </span>
              </span>
              <span className="inline-flex items-center justify-center rounded-lg" style={{ width: 32, height: 32, background: step === 0 ? INK : "#D9D8D2", color: "#fff" }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 13V3M4 7l4-4 4 4" /></svg>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── The admin's AI Connector page ───────────────────────────────────────── */

interface Ev {
  id: string;
  ago: number; // ms before now
  user: string;
  device: string;
  tool: string;
  source: string;
  client: string;
  verdict: "Allowed" | "Blocked" | "Error";
  result: string;
}

const NEW_EVENTS: Ev[] = [
  { id: "n4", ago: 2_000, user: "sarah.chen@acme.com", device: "SCHEN-MBP", tool: "gdrive_read_file", source: "Google Drive", client: "Claude Desktop", verdict: "Allowed", result: "1 allowed" },
  { id: "n3", ago: 3_000, user: "sarah.chen@acme.com", device: "SCHEN-MBP", tool: "gdrive_read_file", source: "Google Drive", client: "Claude Desktop", verdict: "Allowed", result: "call completed" },
  { id: "n2", ago: 9_000, user: "sarah.chen@acme.com", device: "SCHEN-MBP", tool: "gdrive_search_files", source: "Google Drive", client: "Claude Desktop", verdict: "Blocked", result: "4 allowed, 1 blocked, 1 omitted" },
  { id: "n1", ago: 10_000, user: "sarah.chen@acme.com", device: "SCHEN-MBP", tool: "gdrive_search_files", source: "Google Drive", client: "Claude Desktop", verdict: "Allowed", result: "call completed" },
];

const OLD_EVENTS: Ev[] = [
  { id: "e1", ago: 3_600_000, user: "jordan.reyes@acme.com", device: "JREYES-MBP", tool: "gdrive_search_files", source: "Google Drive", client: "claude.ai", verdict: "Blocked", result: "3 allowed, 7 blocked" },
  { id: "e2", ago: 3_610_000, user: "jordan.reyes@acme.com", device: "JREYES-MBP", tool: "gdrive_search_files", source: "Google Drive", client: "claude.ai", verdict: "Allowed", result: "call completed" },
  { id: "e3", ago: 5_400_000, user: "mike.torres@acme.com", device: "MTORRES-MBP", tool: "gmail_search_messages", source: "Gmail", client: "claude.ai", verdict: "Allowed", result: "call completed" },
  { id: "e4", ago: 7_200_000, user: "sarah.chen@acme.com", device: "SCHEN-MBP", tool: "gdrive_read_file", source: "Google Drive", client: "Claude Code", verdict: "Error", result: "Upstream Drive API timeout" },
  { id: "e5", ago: 9_000_000, user: "priya.sharma@acme.com", device: "PSHARMA-MBP", tool: "github_search_code", source: "GitHub", client: "Claude Code", verdict: "Allowed", result: "5 allowed" },
  { id: "e6", ago: 9_010_000, user: "priya.sharma@acme.com", device: "PSHARMA-MBP", tool: "github_search_code", source: "GitHub", client: "Claude Code", verdict: "Allowed", result: "call completed" },
  { id: "e7", ago: 14_400_000, user: "mike.torres@acme.com", device: "MTORRES-MBP", tool: "gmail_get_thread", source: "Gmail", client: "claude.ai", verdict: "Allowed", result: "call completed" },
];

// The page's columns minus Duration: at this window width the real table scrolls
// sideways, so the last column is left out (latency is in the strip above).
const EV_COLS = "132px 168px 110px 140px 108px 84px minmax(0,1fr)";
const ETD = { ...TD, paddingLeft: 8, paddingRight: 8 };

/** charts/format fmtDateTime: "Dec 15, 10:42 AM" (the year only when it isn't this one). */
function fmtDateTime(d: Date) {
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function Verdict({ v }: { v: Ev["verdict"] }) {
  if (v === "Blocked") return <StatusChip tone="error">Blocked</StatusChip>;
  if (v === "Error") return <StatusChip tone="warning">Error</StatusChip>;
  return <StatusChip tone="success">Allowed</StatusChip>;
}

function DeviceChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap" style={{ height: 22, gap: 4, padding: "0 8px 0 6px", borderRadius: 999, background: TN.neutral.bg, color: TN.neutral.fg, fontSize: 12 }}>
      <LaptopGlyph />
      {label}
    </span>
  );
}

function EventRow({ e, now, fresh, rowRef }: { e: Ev; now: number; fresh?: boolean; rowRef?: React.Ref<HTMLDivElement> }) {
  return (
    <div
      ref={rowRef}
      className="grid items-center"
      style={{ gridTemplateColumns: EV_COLS, minHeight: 50, borderBottom: `1px solid ${HAIR.row}`, background: fresh ? "rgba(91,91,214,.06)" : "transparent", transition: "background-color 1.2s ease" }}
    >
      <span style={{ ...ETD, paddingLeft: 16, whiteSpace: "nowrap" }}>{fmtDateTime(new Date(now - e.ago))}</span>
      <span className="truncate" style={ETD}>{e.user}</span>
      <span style={ETD}><DeviceChip label={e.device} /></span>
      <span style={ETD}>
        <span className="block truncate" style={{ fontWeight: 500 }}>{e.tool}</span>
        <span className="block" style={{ fontSize: 12, color: "#6B7389", lineHeight: 1.45 }}>{e.source}</span>
      </span>
      <span style={{ ...ETD, whiteSpace: "nowrap" }}>{e.client}</span>
      <span style={ETD}><Verdict v={e.verdict} /></span>
      <span className="truncate" style={{ ...ETD, color: "#565D73", paddingRight: 16 }}>{e.result}</span>
    </div>
  );
}

function ShareBar({ shares }: { shares: { share: number; color: string }[] }) {
  return (
    <span className="flex overflow-hidden" style={{ height: 4, borderRadius: 999, background: "#EEF0F4", marginTop: 4, marginBottom: 2 }}>
      {shares.map((s, i) => (
        <span key={i} style={{ width: `${s.share * 100}%`, background: s.color, transition: "width 600ms ease" }} />
      ))}
    </span>
  );
}

function Delta({ text, tone }: { text: string; tone: "good" | "neutral" }) {
  return <span style={{ color: tone === "good" ? TN.success.fg : "inherit", whiteSpace: "nowrap" }}>{text}</span>;
}

/** EventDetailDrawer for the vetting row. */
function EventDrawer({ when }: { when: string }) {
  const meta = (label: string, value: ReactNode) => (
    <div className="min-w-0">
      <span className="block" style={{ fontSize: 12, color: "#6B7389", lineHeight: 1.5 }}>{label}</span>
      <div style={{ fontSize: 13.5, color: T.ink, lineHeight: 1.5, overflowWrap: "anywhere" }}>{value}</div>
    </div>
  );
  const section = (title: string, children: ReactNode) => (
    <section className="flex flex-col" style={{ gap: 8 }}>
      <h3 className="m-0" style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", color: "#6B7389" }}>{title}</h3>
      <div className="bg-white overflow-hidden" style={{ borderRadius: 12, boxShadow: T.cardShadow }}>{children}</div>
    </section>
  );
  const chip = (tone: "warning" | "neutral" | "error", label: string) => (
    <StatusChip key={label} tone={tone} dot={false}>{label}</StatusChip>
  );
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-start flex-none" style={{ padding: "20px 20px 16px", gap: 12, borderBottom: `1px solid ${HAIR.card}` }}>
        <div className="flex flex-col flex-1 min-w-0" style={{ gap: 3 }}>
          <h2 className="m-0" style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.35, color: T.ink }}>gdrive_search_files</h2>
          <span className="flex items-center" style={{ fontSize: 12.5, color: "#565D73", gap: 6 }}>
            Vetting verdict · Google Drive · <StatusChip tone="error">Blocked</StatusChip>
          </span>
        </div>
        <Icon d={I.close} size={18} color="#3A4156" />
      </div>
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden" style={{ padding: "18px 20px 20px", gap: 18, background: "#F8F9FB" }}>
        {section(
          "Who and where",
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "12px 16px", padding: "14px 16px" }}>
            {meta("User", "sarah.chen@acme.com")}
            {meta("Device", <DeviceChip label="SCHEN-MBP" />)}
            {meta("Client", "Claude Desktop")}
            {meta("Source", "Google Drive")}
            {meta("Time", when)}
            {meta("Outcome", "success")}
          </div>,
        )}
        {section(
          "Result",
          <div style={{ padding: "14px 16px" }}>{meta("Result summary", "4 allowed, 1 blocked, 1 omitted")}</div>,
        )}
        {section(
          "Vetting verdict",
          <>
            <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "12px 16px", padding: "14px 16px" }}>
              {meta("Served fully", "4")}
              {meta("Redacted", "1")}
              {meta("Withheld entirely", "1")}
              {meta("Admin override served", "0")}
            </div>
            {[
              { label: "Policy category", chips: [chip("warning", "Legal")] },
              { label: "Policies triggered", chips: [chip("neutral", "legal_hold_documents")] },
              { label: "Fields withheld", chips: ["content", "preview", "url"].map((f) => chip("error", f)) },
            ].map((row) => (
              <div key={row.label} style={{ padding: "0 16px 14px" }}>
                <span className="block" style={{ fontSize: 12, color: "#6B7389", marginBottom: 6 }}>{row.label}</span>
                <span className="flex flex-wrap" style={{ gap: 6 }}>{row.chips}</span>
              </div>
            ))}
          </>,
        )}
      </div>
    </div>
  );
}

function ConnectorAdmin({ step, rowRef }: { step: number; rowRef: React.Ref<HTMLDivElement> }) {
  const now = useMemo(() => Date.now(), []);
  const landed = step >= 5;
  const instant = step <= 4;
  const calls = landed ? 70 : 68;
  const blocked = landed ? 19 : 18;
  const vetted = landed ? 43 : 41;
  const redacted = landed ? 37 : 36;
  const withheld = landed ? 10 : 9;
  const allowed = landed ? 219 : 214;
  const itemsAll = redacted + withheld + allowed + 2;
  const pct = (n: number, prior: number) => `${n > prior ? "▲" : "▼"} ${(Math.abs((n - prior) / prior) * 100).toFixed(1)}%`;
  const time = new Date(now).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <AdminShell active="AI Connector" sidebar={{ sections: ["Governance", "Activity", "Agents"] }}>
      <div className="flex flex-col" style={{ gap: 20 }}>
        <header className="flex items-end justify-between" style={{ gap: 16 }}>
          <div className="flex flex-col min-w-0" style={{ gap: 4, maxWidth: 600 }}>
            <h1 className="m-0" style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.25, color: T.ink, letterSpacing: "-0.02em" }}>AI Connector</h1>
            <p className="m-0" style={{ fontSize: 14, lineHeight: 1.5, color: T.secondary }}>
              Who pulls what through the Whiteout AI Connector: every MCP tool call, and what policy vetting served, redacted or withheld.
            </p>
          </div>
          <div className="flex items-center flex-none" style={{ gap: 10 }}>
            <Segmented options={["24h", "7d", "30d", "90d"]} value="7d" />
            <span
              className="inline-flex items-center bg-white whitespace-nowrap"
              style={{ height: 32, padding: "0 12px", gap: 6, borderRadius: 8, fontSize: 13, fontWeight: 500, color: "#565D73", boxShadow: "0 0 0 1px #D2D5DD, 0 1px 2px rgba(28,32,48,.10), inset 0 -1px 0 rgba(0,0,0,.08)" }}
            >
              <Icon d={I.refresh} size={16} />
              Updated {time}
            </span>
          </div>
        </header>

        <StatStrip
          items={[
            {
              key: "calls",
              label: "MCP calls",
              value: <Tick value={calls} instant={instant} />,
              note: (
                <>
                  9 tools · 3 sources · <Delta text={pct(calls, 41)} tone="neutral" />
                </>
              ),
            },
            {
              key: "blocked",
              label: "Blocked verdicts",
              value: <Tick value={blocked} instant={instant} />,
              tone: "error",
              extra: <ShareBar shares={[{ share: blocked / vetted, color: "#E5484D" }]} />,
              note: (
                <>
                  {Math.round((blocked / vetted) * 100)}% of {vetted} vetted · <Delta text={pct(blocked, 22)} tone="good" />
                </>
              ),
            },
            {
              key: "restricted",
              label: "Items restricted",
              value: <Tick value={redacted + withheld} instant={instant} />,
              extra: (
                <ShareBar
                  shares={[
                    { share: redacted / itemsAll, color: "#CC7419" },
                    { share: withheld / itemsAll, color: "#E5484D" },
                  ]}
                />
              ),
              note: `${redacted} redacted · ${withheld} withheld`,
            },
            { key: "people", label: "Active people", value: "6", note: <>used the connector · <Delta text="▲ 20.0%" tone="neutral" /></> },
            { key: "latency", label: "p95 latency", value: "2.1 s", note: "avg 742 ms per call" },
          ]}
        />

        <div className="flex flex-col" style={{ gap: 16 }}>
          <PageTabs
            value="audit"
            tabs={[
              { key: "overview", label: "Overview" },
              { key: "requests", label: "Requests" },
              { key: "sources", label: "Sources" },
              { key: "audit", label: "Audit" },
            ]}
          />
          <div className="flex items-center justify-between" style={{ gap: 8 }}>
            <span className="flex items-center" style={{ gap: 8 }}>
              <SearchField placeholder="Search tool, user or result" width={240} />
              <FilterChip label="Person" value="All people" />
              <FilterChip label="Source" value="All sources" />
              <FilterChip label="Verdict" value="All verdicts" />
            </span>
            <Btn size="small" variant="outlined" start={<Icon d={I.download} size={16} />}>Export CSV</Btn>
          </div>
          <div className="bg-white overflow-hidden" style={{ borderRadius: 12, boxShadow: T.cardShadow }}>
            <div className="grid" style={{ gridTemplateColumns: EV_COLS, borderBottom: `1px solid ${HAIR.card}` }}>
              {["Time", "User", "Device", "Tool", "Client", "Verdict", "Result"].map((h) => (
                <span key={h} style={{ ...TH, paddingLeft: h === "Time" ? 16 : 8, paddingRight: 8 }}>
                  {h}
                </span>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {landed
                ? NEW_EVENTS.map((e, i) => (
                    <motion.div
                      key={e.id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, delay: (NEW_EVENTS.length - 1 - i) * 0.16, ease: [0.2, 0.8, 0.2, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <EventRow e={e} now={now} fresh={step === 5} rowRef={e.id === "n2" ? rowRef : undefined} />
                    </motion.div>
                  ))
                : null}
            </AnimatePresence>
            {OLD_EVENTS.map((e) => (
              <EventRow key={e.id} e={e} now={now} />
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export function ConnectorScreen({ step, pointer = true }: { step: number; pointer?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const vettingRow = useRef<HTMLDivElement>(null);
  const admin = step >= 4;
  const drawer = step === 7;
  const pos = useAnchor(rootRef as React.RefObject<HTMLElement>, step === 6 ? (vettingRow as React.RefObject<HTMLElement>) : null, [step], { x: 0.62, y: 0.55 });
  const when = useMemo(() => new Date(Date.now() - 9_000).toLocaleString("en-US"), []);

  return (
    <div ref={rootRef} className="relative w-full h-full">
      <motion.div
        className="absolute inset-0"
        animate={{ scale: admin ? 0.94 : 1, opacity: admin ? 0.35 : 1, y: admin ? -18 : 0 }}
        transition={{ duration: 0.6 }}
      >
        <DesktopWindow title="Claude">
          <ChatApp step={step} />
        </DesktopWindow>
      </motion.div>
      <AnimatePresence initial={false}>
        {admin ? (
          <motion.div
            key="admin"
            className="absolute inset-0"
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <DesktopWindow title="Whiteout AI">
              <div className="relative" style={{ width: W, height: H - 36 }}>
                <ConnectorAdmin step={step} rowRef={vettingRow} />
                <AnimatePresence>
                  {drawer ? (
                    <>
                      <motion.div key="scrim" className="absolute inset-0 z-30" style={{ background: SCRIM }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                      <motion.aside
                        key="drawer"
                        className="absolute top-0 right-0 bottom-0 z-30 bg-white overflow-hidden"
                        style={{ width: 500, boxShadow: ELEV.drawer, fontFamily: T.sans }}
                        initial={{ x: 520 }}
                        animate={{ x: 0 }}
                        exit={{ x: 520 }}
                        transition={{ type: "spring", stiffness: 260, damping: 30 }}
                      >
                        <EventDrawer when={when} />
                      </motion.aside>
                    </>
                  ) : null}
                </AnimatePresence>
              </div>
            </DesktopWindow>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {pointer ? <Pointer x={pos?.x ?? 820} y={pos?.y ?? 620} visible={!!pos && admin} down={false} /> : null}
    </div>
  );
}

export function ConnectorSequence({ rail = true }: { rail?: boolean }) {
  const seq = useSequence(STEPS, 3);
  return (
    <div ref={seq.ref}>
      <ScaledFrame width={W} height={H}>
        <ConnectorScreen step={seq.step} pointer={!seq.reduce} />
      </ScaledFrame>
      {rail ? <ChapterRail chapters={CHAPTERS} steps={STEPS} seq={seq} accent="#1A5FB4" /> : null}
    </div>
  );
}

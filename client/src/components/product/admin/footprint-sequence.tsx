// Sequence: Coverage › AI Footprint. A rescan finds Ollama on two laptops, the
// Review queue shows a critical finding (an app posing as ChatGPT, signed by
// someone else), and the admin quarantines Ollama while naming the sanctioned
// alternative people should use instead.
// Screens and copy follow frontend-mui/src/pages/discovery: DiscoveryFootprintPage
// (header, Rescan, Export AI-BOM, tabs), FootprintSummary (the strip),
// areas/inventory/inventoryColumns (compact Tool cell, Decision, Coverage,
// Signals), areas/review/reviewColumns, FindingReviewDrawer, decisions/
// DecisionDialog + decisionModel (DECISION_EFFECTS, singleResultNotice). Rows and
// findings are the dev fixtures in utils/devMock.ts (DISCOVERY_FOOTPRINT,
// DISCOVERY_FINDINGS), sorted by Last seen.
import { useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChapterRail, DesktopWindow, Pointer, ScaledFrame, useAnchor, useSequence, type SeqStep } from "../kit";
import { AdminShell, StatusChip, T } from "./shell";
import {
  AlertToast,
  Btn,
  Checkbox,
  ELEV,
  HAIR,
  I,
  Icon,
  IconBtn,
  LaptopGlyph,
  LogoTile,
  Num,
  PageTabs,
  Pill,
  SCRIM,
  SearchField,
  SignalTag,
  StatStrip,
  TD,
  TH,
  TN,
  Tick,
  useSpot,
  type ToneKey,
} from "./seq-parts";

const W = 1280;
const H = 860;

const CHAPTERS = [
  "A rescan finds Ollama on two laptops",
  "A critical finding: an app posing as ChatGPT",
  "Quarantine Ollama and name the approved tool",
];

// step → what's on screen
const STEPS: SeqStep[] = [
  { ms: 1800, chapter: 0 }, // 0 Inventory, 10 tools
  { ms: 1100, chapter: 0 }, // 1 pointer to Rescan
  { ms: 900, chapter: 0 }, // 2 rescanning
  { ms: 2500, chapter: 0 }, // 3 Ollama slides in; counts tick
  { ms: 1100, chapter: 1 }, // 4 pointer to the Review tab
  { ms: 1400, chapter: 1 }, // 5 Review queue; pointer to Review on the fake ChatGPT
  { ms: 3800, chapter: 1 }, // 6 FindingReviewDrawer: Impersonation
  { ms: 1200, chapter: 2 }, // 7 back on Inventory; pointer to Ollama's ⋯
  { ms: 1100, chapter: 2 }, // 8 row menu; pointer to "Quarantine…"
  { ms: 2300, chapter: 2 }, // 9 Decide on Ollama; pointer to Quarantine
  { ms: 450, chapter: 2 }, // 10 Quarantine pressed
  { ms: 3400, chapter: 2 }, // 11 Quarantined; notice
];

type Decision = "Unreviewed" | "Sanctioned" | "Quarantined" | "Blocked";
const DECISION_TONE: Record<Decision, ToneKey> = {
  Unreviewed: "neutral",
  Sanctioned: "success",
  Quarantined: "warning",
  Blocked: "error",
};

interface Tool {
  key: string;
  name: string;
  /** Compact mode: the identity word leads the second line when it isn't "Known". */
  lead?: { label: string; warn: boolean };
  line: string;
  devices: number;
  decision: Decision;
  coverage: { chip: "Not governed" | "Governed · native" | "Governed" | "Built-in"; action?: "Get coverage" | "Add to catalog first" };
  signals: { label: string; tone?: "neutral" | "error" }[];
  seen: string;
}

const UNKNOWN = { label: "Unknown", warn: true };

const OLLAMA: Tool = {
  key: "ollama",
  name: "Ollama",
  line: "Local LLM runtime",
  devices: 2,
  decision: "Unreviewed",
  coverage: { chip: "Not governed", action: "Get coverage" },
  signals: [{ label: "Running" }, { label: "Network" }, { label: "1 vuln", tone: "error" }],
  seen: "just now",
};

const TOOLS: Tool[] = [
  { key: "cachehelper", name: "cachehelper", lead: UNKNOWN, line: "AI process", devices: 1, decision: "Unreviewed", coverage: { chip: "Not governed", action: "Add to catalog first" }, signals: [{ label: "Running" }], seen: "40s ago" },
  { key: "spoof", name: "ChatGPT", lead: UNKNOWN, line: "OpenAI · AI process", devices: 1, decision: "Unreviewed", coverage: { chip: "Not governed", action: "Add to catalog first" }, signals: [{ label: "Running" }], seen: "1m ago" },
  { key: "chatgpt", name: "ChatGPT Desktop", line: "OpenAI · Desktop app", devices: 5, decision: "Sanctioned", coverage: { chip: "Governed · native" }, signals: [{ label: "Running" }], seen: "1m ago" },
  { key: "cursor", name: "Cursor", line: "Cursor · IDE", devices: 4, decision: "Sanctioned", coverage: { chip: "Governed · native" }, signals: [{ label: "Running" }, { label: "1 vuln", tone: "error" }], seen: "1m ago" },
  { key: "apple", name: "macOS built-in AI", lead: { label: "Built-in", warn: false }, line: "Apple · AI process", devices: 4, decision: "Unreviewed", coverage: { chip: "Built-in" }, signals: [{ label: "Running" }], seen: "1m ago" },
  { key: "chrome", name: "Chrome on-device AI", lead: { label: "Embedded", warn: false }, line: "Google · AI process", devices: 4, decision: "Unreviewed", coverage: { chip: "Built-in" }, signals: [{ label: "Running" }], seen: "1m ago" },
  { key: "torch", name: "Python · PyTorch / LibTorch", lead: UNKNOWN, line: "AI process", devices: 2, decision: "Unreviewed", coverage: { chip: "Not governed", action: "Add to catalog first" }, signals: [], seen: "3h ago" },
  { key: "proxy", name: "llm-proxy (unrecognized)", lead: UNKNOWN, line: "CLI", devices: 1, decision: "Unreviewed", coverage: { chip: "Not governed", action: "Add to catalog first" }, signals: [{ label: "Network" }], seen: "6h ago" },
  { key: "aider", name: "Aider", line: "CLI", devices: 1, decision: "Quarantined", coverage: { chip: "Not governed", action: "Get coverage" }, signals: [{ label: "Network" }], seen: "1d ago" },
  { key: "langchain", name: "LangChain", line: "SDK dependency", devices: 3, decision: "Unreviewed", coverage: { chip: "Governed" }, signals: [], seen: "2d ago" },
];

/* ── Inventory table (compact: the Identity column folds into the Tool cell) ── */

const INV_COLS = "40px minmax(0,1fr) 56px 114px 256px 192px 76px 40px";

function CoverageCell({ c }: { c: Tool["coverage"] }) {
  const chip =
    c.chip === "Not governed" ? (
      <StatusChip tone="error">Not governed</StatusChip>
    ) : c.chip === "Built-in" ? (
      <StatusChip tone="neutral" dot={false}>Built-in</StatusChip>
    ) : (
      <StatusChip tone="success">{c.chip}</StatusChip>
    );
  return (
    <span className="flex items-center whitespace-nowrap" style={{ gap: 8 }}>
      {chip}
      {c.action ? (
        <Btn size="small" variant="outlined" style={{ minHeight: 26, height: 26, padding: "0 8px", fontSize: 12 }}>
          {c.action}
        </Btn>
      ) : null}
    </span>
  );
}

function ToolRow({
  t,
  decision,
  fresh,
  moreRef,
  menuOpen,
}: {
  t: Tool;
  decision: Decision;
  fresh?: boolean;
  moreRef?: React.Ref<HTMLSpanElement>;
  menuOpen?: boolean;
}) {
  return (
    <div
      className="grid items-center"
      style={{
        gridTemplateColumns: INV_COLS,
        height: 52,
        borderBottom: `1px solid ${HAIR.row}`,
        background: fresh ? "rgba(91,91,214,.06)" : "transparent",
        transition: "background-color 1.2s ease",
      }}
    >
      <span style={{ ...TD, paddingLeft: 14 }}>
        <Checkbox />
      </span>
      <span style={TD}>
        <span className="flex items-center min-w-0" style={{ gap: 10 }}>
          <LogoTile name={t.name} />
          <span className="flex flex-col min-w-0">
            <span className="truncate" style={{ fontSize: 13.5, fontWeight: 600, color: T.ink, lineHeight: 1.4 }}>{t.name}</span>
            <span className="truncate" style={{ fontSize: 12, color: "#6B7389", lineHeight: 1.45 }}>
              {t.lead ? <span style={{ color: t.lead.warn ? "#8A5300" : "#4A5268", fontWeight: 500 }}>{t.lead.label} · </span> : null}
              {t.line}
            </span>
          </span>
        </span>
      </span>
      <span style={{ ...TD, textAlign: "right" }}>
        <span style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 500, color: T.irisText, textDecoration: "underline", textUnderlineOffset: 2 }}>{t.devices}</span>
      </span>
      <span style={TD}>
        <Pill tone={DECISION_TONE[decision]} label={decision} />
      </span>
      <span style={TD}>
        <CoverageCell c={t.coverage} />
      </span>
      <span style={TD}>
        <span className="flex flex-wrap" style={{ gap: 4 }}>
          {t.signals.length ? t.signals.map((s) => <SignalTag key={s.label} label={s.label} tone={s.tone} />) : <span style={{ color: "#9AA1B4" }}>—</span>}
        </span>
      </span>
      <span style={{ ...TD, fontFamily: T.mono, fontSize: 12, color: "#4A5268", whiteSpace: "nowrap" }}>{t.seen}</span>
      <span style={{ ...TD, padding: "0 6px 0 0" }}>
        <span
          ref={moreRef}
          className="inline-flex items-center justify-center"
          style={{ width: 28, height: 28, borderRadius: 8, color: "#3A4156", background: menuOpen ? "rgba(0,0,45,.07)" : "transparent" }}
        >
          <Icon d={I.more} size={18} />
        </span>
      </span>
    </div>
  );
}

function InventoryArea({
  fresh,
  ollamaDecision,
  moreRef,
  menuOpen,
}: {
  fresh: boolean | null;
  ollamaDecision: Decision;
  moreRef: React.Ref<HTMLSpanElement>;
  menuOpen: boolean;
}) {
  return (
    <div className="flex flex-col" style={{ gap: 12 }}>
      {/* FilterBar: the view switch, then search and filters */}
      <div className="flex items-center justify-between" style={{ gap: 12 }}>
        <span className="inline-flex p-0.5 rounded-lg" style={{ background: "#E6E8EE" }}>
          {["Tools", "Processes", "Network", "MCP servers"].map((v) => (
            <span
              key={v}
              className="inline-flex items-center h-7 px-3 rounded-md text-[13px] whitespace-nowrap"
              style={
                v === "Tools"
                  ? { background: "#fff", color: "#1C2024", fontWeight: 600, boxShadow: "0 0 0 1px rgba(0,0,45,.09), 0 1px 2px rgba(0,0,0,.10)" }
                  : { color: "#60646C", fontWeight: 500, gap: 6 }
              }
            >
              {v}
              {v === "Processes" ? <span style={{ fontFamily: T.mono, fontSize: 11.5, fontWeight: 600, color: TN.warning.fg }}>2</span> : null}
            </span>
          ))}
        </span>
        <span className="flex items-center" style={{ gap: 8 }}>
          <SearchField placeholder="Search tools, providers" width={220} />
          <Btn variant="outlined" start={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" /></svg>}>
            Filters
          </Btn>
        </span>
      </div>

      <div className="bg-white overflow-hidden" style={{ borderRadius: 12, boxShadow: T.cardShadow }}>
        <div className="grid" style={{ gridTemplateColumns: INV_COLS, borderBottom: `1px solid ${HAIR.card}` }}>
          <span style={{ ...TH, paddingLeft: 14, display: "flex", alignItems: "center" }}><Checkbox /></span>
          <span style={TH}>Tool</span>
          <span style={{ ...TH, textAlign: "right" }}>Devices</span>
          <span style={TH}>Decision</span>
          <span style={TH}>Coverage</span>
          <span style={TH}>Signals</span>
          <span className="flex items-center" style={{ ...TH, color: T.ink, gap: 2 }}>
            Last seen
            <Icon d={I.arrowDown} size={14} color={T.ink} />
          </span>
          <span style={TH} />
        </div>
        <AnimatePresence initial={false}>
          {fresh !== null ? (
            <motion.div
              key="ollama"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 52, opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              style={{ overflow: "hidden" }}
            >
              <ToolRow t={OLLAMA} decision={ollamaDecision} fresh={fresh} moreRef={moreRef} menuOpen={menuOpen} />
            </motion.div>
          ) : null}
        </AnimatePresence>
        {TOOLS.map((t) => (
          <ToolRow key={t.key} t={t} decision={t.decision} />
        ))}
      </div>
    </div>
  );
}

/* ── Review queue ─────────────────────────────────────────────────────────── */

const REV_COLS = "84px minmax(0,1fr) 112px 178px 122px 78px 112px 76px";

interface Finding {
  key: string;
  severity: "Critical" | "High";
  finding: string;
  sub?: string;
  tool: string;
  who: string;
  device?: string;
  seen: string;
  first: string;
}

const FINDINGS: Finding[] = [
  { key: "hidden", severity: "Critical", finding: "Shadow AI — running", tool: "cachehelper", who: "david.kim@acme.com", device: "DKIM-MBA", seen: "40s ago", first: "first 2d ago · 2 days" },
  { key: "spoof", severity: "Critical", finding: "Shadow AI — running", tool: "ChatGPT", who: "mike.torres@acme.com", device: "MTORRES-MBP", seen: "1m ago", first: "first 1d ago · 1 day" },
  { key: "ollama", severity: "High", finding: "Shadow AI — installed", tool: "Ollama", who: "mike.torres@acme.com", device: "MTORRES-MBP", seen: "just now", first: "first just now · 1 day" },
  { key: "vuln", severity: "High", finding: "Known vulnerability · CVE-2024-37032", sub: "Curated · 0.1.32 · fixed in 0.1.34", tool: "Ollama", who: "1 device", seen: "just now", first: "first just now · 1 day" },
  { key: "compute", severity: "High", finding: "Suspicious compute", tool: "syscachesvc.exe", who: "emma.williams@acme.com", device: "EWILLIAMS-WIN11", seen: "2m ago", first: "first 5h ago · 1 day" },
  { key: "cursor", severity: "High", finding: "Known vulnerability · CVE-2025-54135", sub: "Curated · 1.2.4, 1.3.2 · fixed in 1.3.9", tool: "Cursor", who: "2 devices", seen: "2h ago", first: "first 3d ago · 3 days" },
  { key: "grant", severity: "High", finding: "Connector still connected", tool: "Google Drive on ChatGPT", who: "emma.williams@acme.com", seen: "4h ago", first: "first 12d ago · 12 days" },
];

/** DeviceChip: a small neutral chip with the OS glyph and the device label. */
function DeviceChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap" style={{ height: 22, gap: 4, padding: "0 8px 0 6px", borderRadius: 999, background: TN.neutral.bg, color: TN.neutral.fg, fontSize: 12 }}>
      <LaptopGlyph />
      {label}
    </span>
  );
}

function ReviewArea({ reviewRef, pressed, count }: { reviewRef: React.Ref<HTMLSpanElement>; pressed: boolean; count: number }) {
  return (
    <div className="flex flex-col" style={{ gap: 12 }}>
      <div className="flex items-center justify-between" style={{ gap: 12 }}>
        <span className="flex items-center" style={{ gap: 6 }}>
          {[
            { label: "All open", n: count, on: true },
            { label: "New this week", n: null, on: false },
            { label: "Unknown apps", n: null, on: false },
          ].map((v) => (
            <span
              key={v.label}
              className="inline-flex items-center whitespace-nowrap"
              style={{
                height: 28,
                padding: "0 10px",
                gap: 6,
                borderRadius: 999,
                fontSize: 13,
                fontWeight: v.on ? 600 : 500,
                background: v.on ? "rgba(91,91,214,.10)" : "#fff",
                color: v.on ? "#4B47B8" : "#3A4156",
                boxShadow: v.on ? "inset 0 0 0 1px #D6D6F6" : "0 0 0 1px #D2D5DD",
              }}
            >
              {v.label}
              {v.n !== null ? <span style={{ fontFamily: T.mono, fontSize: 12 }}>{v.n}</span> : null}
            </span>
          ))}
        </span>
        <span className="flex items-center" style={{ gap: 8 }}>
          <SearchField placeholder="Search tool, person, device, site" width={250} />
          <Btn variant="outlined" start={<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2.5 4.5h11M4.5 8h7M6.5 11.5h3" /></svg>}>
            Filters
          </Btn>
        </span>
      </div>
      <div className="bg-white overflow-hidden" style={{ borderRadius: 12, boxShadow: T.cardShadow }}>
        <div className="grid" style={{ gridTemplateColumns: REV_COLS, borderBottom: `1px solid ${HAIR.card}` }}>
          {["Severity", "Finding", "Tool", "User / source", "Last seen", "Status", "Decision", "Action"].map((h) => (
            <span key={h} style={{ ...TH, textAlign: h === "Action" ? "right" : undefined, paddingLeft: h === "Severity" ? 14 : 10, paddingRight: h === "Action" ? 14 : 10 }}>{h}</span>
          ))}
        </div>
        {FINDINGS.map((f) => {
          const vuln = f.finding.startsWith("Known vulnerability");
          return (
            <div key={f.key} className="grid items-center" style={{ gridTemplateColumns: REV_COLS, minHeight: 58, borderBottom: `1px solid ${HAIR.row}` }}>
              <span style={{ ...TD, paddingLeft: 14 }}>
                <StatusChip tone="error" dot={f.severity === "Critical"}>{f.severity}</StatusChip>
              </span>
              <span style={TD}>
                <span className="block truncate" style={{ fontWeight: 500, color: T.ink }}>{f.finding}</span>
                {f.sub ? <span className="block truncate" style={{ fontSize: 12, color: "#6B7389", lineHeight: 1.45 }}>{f.sub}</span> : null}
              </span>
              <span className="truncate" style={{ ...TD, fontWeight: 500 }}>{f.tool}</span>
              <span style={TD}>
                {f.device ? (
                  <span className="flex flex-col items-start" style={{ gap: 4 }}>
                    <span className="truncate max-w-full">{f.who}</span>
                    <DeviceChip label={f.device} />
                  </span>
                ) : (
                  <span className="truncate block">{f.who}</span>
                )}
              </span>
              <span style={TD}>
                <span className="block" style={{ fontFamily: T.mono, fontSize: 12, color: T.ink }}>{f.seen}</span>
                <span className="block truncate" style={{ fontSize: 11.5, color: "#6B7389" }}>{f.first}</span>
              </span>
              <span style={TD}>
                <StatusChip tone="warning">Open</StatusChip>
              </span>
              <span style={TD}>{vuln ? null : <StatusChip tone="neutral">Unreviewed</StatusChip>}</span>
              <span style={{ ...TD, textAlign: "right", paddingRight: 14 }}>
                <Btn
                  size="small"
                  variant="outlined"
                  btnRef={f.key === "spoof" ? reviewRef : undefined}
                  pressed={f.key === "spoof" && pressed}
                  style={{ minHeight: 26, height: 26, padding: "0 10px", fontSize: 12 }}
                >
                  Review
                </Btn>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── FindingReviewDrawer (the impersonator) ──────────────────────────────── */

const CAPTION = { fontSize: 12, color: "#565D73", textTransform: "uppercase" as const, letterSpacing: 1, fontWeight: 700 };

function Field({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-baseline" style={{ gap: 8 }}>
      <span className="flex-none" style={{ fontSize: 12, color: "#565D73", minWidth: 110 }}>{label}</span>
      <span style={{ fontSize: mono ? 12.5 : 14, color: T.ink, wordBreak: "break-word", fontFamily: mono ? T.mono : undefined }}>{children}</span>
    </div>
  );
}

function Chip({ tone, children }: { tone: ToneKey; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap" style={{ height: 22, padding: "0 8px", borderRadius: 999, fontSize: 12, fontWeight: 500, background: TN[tone].bg, color: TN[tone].fg, gap: 5 }}>
      {children}
    </span>
  );
}

function ReviewDrawer() {
  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ padding: 24, gap: 16 }}>
      <div className="flex items-center justify-between">
        <span style={{ fontSize: 20, fontWeight: 700, color: T.ink }}>ChatGPT</span>
        <Icon d={I.close} size={20} color="#3A4156" />
      </div>
      <div className="flex flex-wrap items-center" style={{ gap: 8 }}>
        <Chip tone="warning">Shadow AI — running</Chip>
        <Chip tone="error">open</Chip>
        <Chip tone="error">Critical</Chip>
        <Chip tone="success"><i className="block w-[7px] h-[7px] rounded-full" style={{ background: TN.success.dot }} />Running now</Chip>
      </div>
      <div style={{ padding: 16, borderRadius: 12, border: "1px solid rgba(229,72,77,.4)", background: "rgba(229,72,77,.06)", fontSize: 14, lineHeight: 1.5, color: T.ink }}>
        <b>Impersonation.</b> This process claims to be <b>ChatGPT Desktop</b> but is signed by a different developer, or not at all. Treat the device as
        potentially compromised.
      </div>
      <div style={{ padding: 16, borderRadius: 12, border: "1px solid rgba(62,99,221,.4)", background: "rgba(62,99,221,.06)" }}>
        <span style={CAPTION}>Recommended action</span>
        <p className="m-0" style={{ marginTop: 4, fontSize: 14, lineHeight: 1.5, color: T.ink }}>
          A process claims the identity of a catalogued AI tool but is signed by a different developer (or not signed). Treat the device as potentially
          compromised: isolate it, collect the binary (see the SHA-256 in the evidence) and investigate.
        </p>
      </div>
      <div className="flex flex-col" style={{ gap: 8 }}>
        <Field label="User">mike.torres@acme.com</Field>
        <Field label="Device / source"><DeviceChip label="MTORRES-MBP" /></Field>
        <Field label="Category">AI process</Field>
        <Field label="Last seen">1m ago</Field>
      </div>
      <div className="flex flex-col" style={{ gap: 8 }}>
        <span style={CAPTION}>Process</span>
        <div className="flex flex-wrap" style={{ gap: 4 }}>
          <Chip tone="error">Impersonates ChatGPT Desktop</Chip>
          <Chip tone="warning">Starts automatically</Chip>
          <Chip tone="warning">Suspicious location</Chip>
          <Chip tone="warning">Sends AI traffic</Chip>
        </div>
        <div className="flex flex-col" style={{ gap: 6, marginTop: 4 }}>
          <Field label="Signer">Kestrel Labs LLC</Field>
          <Field label="Team ID" mono>K7QZ4N2P8X</Field>
          <Field label="Signature">Developer ID</Field>
          <Field label="Bundle ID" mono>com.openai.chat</Field>
          <Field label="Path" mono>/Users/Shared/ChatGPT.app</Field>
          <Field label="Auto-start">Login item</Field>
          <Field label="AI egress" mono>api.openai.com</Field>
        </div>
      </div>
    </div>
  );
}

/* ── Row menu and the decision dialog ─────────────────────────────────────── */

function RowMenu({ quarantineRef, hot }: { quarantineRef: React.Ref<HTMLSpanElement>; hot: boolean }) {
  const item = (label: string, opts: { ref?: React.Ref<HTMLSpanElement>; hot?: boolean } = {}) => (
    <span
      key={label}
      ref={opts.ref}
      className="flex items-center"
      style={{ height: 34, padding: "0 14px", fontSize: 14, color: T.ink, background: opts.hot ? "rgba(0,0,45,.05)" : "transparent", borderRadius: 6, margin: "0 4px" }}
    >
      {label}
    </span>
  );
  return (
    <div className="flex flex-col bg-white" style={{ width: 236, padding: "4px 0", borderRadius: 12, boxShadow: ELEV.overlay }}>
      {item("View details")}
      {item("Decision & reach")}
      {item("Coverage")}
      {item("Show its vulnerabilities")}
      <span className="block" style={{ height: 1, background: HAIR.card, margin: "4px 0" }} />
      {item("Sanction…")}
      {item("Quarantine…", { ref: quarantineRef, hot })}
      {item("Block…")}
    </div>
  );
}

function Radio({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center" style={{ gap: 8, fontSize: 14, color: T.ink, minHeight: 30 }}>
      <span
        className="inline-flex items-center justify-center flex-none"
        style={{ width: 18, height: 18, borderRadius: 999, boxShadow: `inset 0 0 0 2px ${on ? T.iris : "#B9BECB"}` }}
      >
        {on ? <i className="block w-2 h-2 rounded-full" style={{ background: T.iris }} /> : null}
      </span>
      {children}
    </span>
  );
}

function OutlinedField({ label, value, helper, width }: { label: string; value: string; helper?: string; width?: number | string }) {
  return (
    <span className="flex flex-col" style={{ gap: 3, width }}>
      <span className="relative flex items-center" style={{ height: 40, padding: "0 12px", borderRadius: 8, boxShadow: "0 0 0 1px #D2D5DD, inset 0 1px 1px rgba(0,0,45,.04)", fontSize: 14, color: T.ink, background: "#fff" }}>
        <span className="absolute" style={{ top: -8, left: 9, padding: "0 4px", background: "#fff", fontSize: 12, color: "#565D73", lineHeight: "16px" }}>{label}</span>
        {value}
      </span>
      {helper ? <span style={{ fontSize: 12, color: "#6B7389", paddingLeft: 12 }}>{helper}</span> : null}
    </span>
  );
}

function reviewByDate() {
  const d = new Date(Date.now() + 14 * 86_400_000);
  return d.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" });
}

function DecisionDialog({ submitRef, pressed }: { submitRef: React.Ref<HTMLSpanElement>; pressed: boolean }) {
  const reviewBy = useMemo(reviewByDate, []);
  return (
    <div className="flex flex-col bg-white" style={{ width: 600, borderRadius: 12, boxShadow: ELEV.dialog }}>
      <div style={{ padding: "20px 24px 12px", fontSize: 19, fontWeight: 700, color: T.ink }}>Decide on Ollama</div>
      <div className="flex flex-col" style={{ padding: "4px 24px 8px", gap: 16 }}>
        <div>
          <span className="block" style={{ ...CAPTION, marginBottom: 6 }}>Decision</span>
          <span className="inline-flex p-0.5 rounded-lg" style={{ background: "#E6E8EE" }}>
            {["Sanction", "Quarantine", "Block"].map((o) => (
              <span
                key={o}
                className="inline-flex items-center h-7 px-4 rounded-md text-[13px]"
                style={o === "Quarantine" ? { background: "#fff", color: "#1C2024", fontWeight: 600, boxShadow: "0 0 0 1px rgba(0,0,45,.09), 0 1px 2px rgba(0,0,0,.10)" } : { color: "#60646C", fontWeight: 500 }}
              >
                {o}
              </span>
            ))}
          </span>
          <p className="m-0" style={{ marginTop: 8, fontSize: 14, lineHeight: 1.5, color: T.body }}>
            Blocked pending review: every lever that reaches the tool blocks it until the review-by date, and the block screen names the approved
            alternative. Its findings are contained.
          </p>
        </div>
        <div>
          <span className="block" style={{ ...CAPTION, marginBottom: 2 }}>Who it applies to</span>
          <span className="flex" style={{ gap: 24 }}>
            <Radio on>Whole organization</Radio>
            <Radio on={false}>One group</Radio>
          </span>
        </div>
        <div className="flex items-start" style={{ gap: 16 }}>
          <OutlinedField label="Review by" value={reviewBy} width={180} />
          <span className="flex items-start" style={{ gap: 8, paddingTop: 2 }}>
            <Checkbox checked />
            <span className="flex flex-col" style={{ marginTop: -2 }}>
              <span style={{ fontSize: 14, color: T.ink }}>Let people request access</span>
              <span style={{ fontSize: 12, color: "#565D73", lineHeight: 1.45 }}>
                The block screen (Desktop Guard's card, the extension's block page) offers Request access; requests arrive in Access requests.
              </span>
            </span>
          </span>
        </div>
        <div>
          <span className="block" style={{ ...CAPTION, marginBottom: 10 }}>Approved alternative (optional)</span>
          <OutlinedField label="Name" value="ChatGPT Desktop" helper="Every block screen names it." />
        </div>
      </div>
      <div className="flex items-center justify-end" style={{ gap: 8, padding: "12px 24px 20px" }}>
        <Btn variant="text">Cancel</Btn>
        <Btn variant="contained" btnRef={submitRef} pressed={pressed}>Quarantine</Btn>
      </div>
    </div>
  );
}

/* ── The page ─────────────────────────────────────────────────────────────── */

export function FootprintScreen({ step, pointer = true }: { step: number; pointer?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const rescanBtn = useRef<HTMLSpanElement>(null);
  const reviewTab = useRef<HTMLSpanElement>(null);
  const reviewBtn = useRef<HTMLSpanElement>(null);
  const moreBtn = useRef<HTMLSpanElement>(null);
  const quarantineItem = useRef<HTMLSpanElement>(null);
  const submitBtn = useRef<HTMLSpanElement>(null);

  const found = step >= 3;
  const area = step === 5 || step === 6 ? "review" : "inventory";
  const drawer = step === 6;
  const menu = step === 8;
  const dialog = step === 9 || step === 10;
  const quarantined = step >= 11;
  const rescanning = step === 2;

  const tools = found ? 11 : 10;
  const known = found ? 7 : 6;
  const notGoverned = found ? 6 : 5;
  const installs = found ? 8 : 6;
  const review = quarantined ? 11 : found ? 13 : 10;
  const high = quarantined ? 6 : found ? 8 : 5;
  const instant = step === 0;

  const target =
    step === 1 || step === 2
      ? rescanBtn
      : step === 4
        ? reviewTab
        : step === 5
          ? reviewBtn
          : step === 7
            ? moreBtn
            : step === 8
              ? quarantineItem
              : step === 9 || step === 10
                ? submitBtn
                : null;
  const pos = useAnchor(rootRef, target, [step], step === 8 ? { x: 0.3, y: 0.6 } : { x: 0.5, y: 0.62 });
  // Where the row menu opens: under Ollama's ⋯, right-aligned.
  const menuAt = useSpot(rootRef, menu ? moreBtn : null, [menu], { x: 1, y: 1 });

  return (
    <div ref={rootRef} className="relative" style={{ width: W, height: H - 36 }}>
      <AdminShell
        active="AI Footprint"
        sidebar={{ sections: ["Governance", "Coverage", "Activity"] }}
      >
        <div className="flex flex-col" style={{ gap: 20 }}>
          <header className="flex items-end justify-between" style={{ gap: 16 }}>
            <div className="flex flex-col min-w-0" style={{ gap: 4 }}>
              <h1 className="m-0" style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.25, color: T.ink, letterSpacing: "-0.02em" }}>AI Footprint</h1>
              <p className="m-0" style={{ fontSize: 14, lineHeight: 1.5, color: T.secondary }}>
                AI installed and running on your endpoints and workloads, governed or not.
              </p>
            </div>
            <div className="flex items-center flex-none" style={{ gap: 10 }}>
              <Btn
                variant="outlined"
                btnRef={rescanBtn}
                pressed={rescanning}
                disabled={rescanning}
                start={<Icon d={I.refresh} size={18} style={rescanning ? { animation: "wo-spin 1s linear infinite" } : undefined} />}
              >
                Rescan
              </Btn>
              <Btn variant="outlined" end={<Icon d={I.expand} size={18} />}>Export AI-BOM</Btn>
              <IconBtn d={I.more} />
            </div>
          </header>

          <StatStrip
            items={[
              {
                key: "tools",
                label: "AI tools found",
                value: <Tick value={tools} instant={instant} />,
                extra: (
                  <span className="flex overflow-hidden" style={{ height: 6, borderRadius: 999, background: "#EEF0F4", marginTop: 2 }}>
                    <span style={{ width: `${(known / tools) * 100}%`, background: TN.info.dot, transition: "width 600ms ease" }} />
                    <span style={{ width: `${(1 - known / tools) * 100}%`, background: TN.warning.dot, transition: "width 600ms ease" }} />
                  </span>
                ),
                note: (
                  <>
                    <Num><Tick value={known} instant={instant} /></Num> known · <Num>4</Num> unknown
                  </>
                ),
              },
              {
                key: "ng",
                label: "Not governed",
                value: <Tick value={notGoverned} instant={instant} />,
                tone: "error",
                note: (
                  <>
                    tools on <Num><Tick value={installs} instant={instant} /></Num> device installs with no Whiteout control
                  </>
                ),
              },
              {
                key: "review",
                label: "Needs review",
                value: <Tick value={review} instant={instant} />,
                extra: (
                  <span className="flex flex-wrap" style={{ gap: 6 }}>
                    <StatusChip tone="error">2 critical</StatusChip>
                    <StatusChip tone="warning">
                      <Tick value={high} instant={instant} /> high
                    </StatusChip>
                  </span>
                ),
              },
              {
                key: "net",
                label: "Network visibility",
                value: <span style={{ fontFamily: T.sans, fontSize: 16, fontWeight: 600, lineHeight: "28px", color: TN.warning.fg }}>Partial</span>,
                note: (
                  <>
                    Browser AI visible on 2 of 11 devices.{" "}
                    <span style={{ color: T.irisText, textDecoration: "underline", textUnderlineOffset: 2 }}>Fix</span>
                  </>
                ),
              },
            ]}
          />

          <div className="flex flex-col" style={{ gap: 16 }}>
            <PageTabs
              gap={24}
              padX={0}
              value={area}
              tabRefs={{ review: reviewTab }}
              tabs={[
                {
                  key: "inventory",
                  label: (
                    <span className="inline-flex items-center" style={{ gap: 6 }}>
                      Inventory <span style={{ fontFamily: T.mono, fontSize: 12, fontWeight: 500, color: "#6B7389" }}><Tick value={tools} instant={instant} /></span>
                    </span>
                  ),
                },
                {
                  key: "review",
                  label: (
                    <span className="inline-flex items-center" style={{ gap: 6 }}>
                      Review <span style={{ fontFamily: T.mono, fontSize: 12, fontWeight: 500, color: "#6B7389" }}><Tick value={review} instant={instant} /></span>
                    </span>
                  ),
                },
                { key: "controls", label: "Controls" },
              ]}
            />
            <AnimatePresence mode="wait" initial={false}>
              {area === "inventory" ? (
                <motion.div key="inv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  <InventoryArea
                    fresh={found ? step === 3 : null}
                    ollamaDecision={quarantined ? "Quarantined" : "Unreviewed"}
                    moreRef={moreBtn}
                    menuOpen={menu}
                  />
                </motion.div>
              ) : (
                <motion.div key="rev" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  <ReviewArea reviewRef={reviewBtn} pressed={step === 6} count={review} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </AdminShell>

      {/* Row menu (MUI Menu, anchored under ⋯, right-aligned) */}
      <AnimatePresence>
        {menu && menuAt ? (
          <motion.div
            key="menu"
            className="absolute z-30"
            style={{ left: menuAt.x - 236, top: menuAt.y + 4, transformOrigin: "top right" }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <RowMenu quarantineRef={quarantineItem} hot={menu} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* FindingReviewDrawer */}
      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div key="scrim" className="absolute inset-0 z-30" style={{ background: SCRIM }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside
              key="drawer"
              className="absolute top-0 right-0 bottom-0 z-30 bg-white"
              style={{ width: 460, borderRadius: "16px 0 0 16px", boxShadow: ELEV.drawer, fontFamily: T.sans }}
              initial={{ x: 480 }}
              animate={{ x: 0 }}
              exit={{ x: 480 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <ReviewDrawer />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* DecisionDialog */}
      <AnimatePresence>
        {dialog ? (
          <>
            <motion.div key="scrim2" className="absolute inset-0 z-30" style={{ background: SCRIM }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div
              key="dialog"
              className="absolute inset-0 z-30 flex items-center justify-center"
              style={{ fontFamily: T.sans }}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <DecisionDialog submitRef={submitBtn} pressed={step === 10} />
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      <AlertToast id={quarantined ? "decided" : step === 2 || step === 3 ? "rescan" : null}>
        {quarantined
          ? "Ollama quarantined org-wide. 2 open findings are now contained."
          : "Rescan requested for 5 devices. Devices pick it up on their next check-in, within about 5 minutes."}
      </AlertToast>

      {pointer ? <Pointer x={pos?.x ?? 700} y={pos?.y ?? 420} visible={!!pos} down={step === 2 || step === 10} /> : null}
    </div>
  );
}

export function FootprintSequence({ rail = true }: { rail?: boolean }) {
  const seq = useSequence(STEPS, 11);
  return (
    <div ref={seq.ref}>
      <ScaledFrame width={W} height={H}>
        <DesktopWindow title="Whiteout AI">
          <FootprintScreen step={seq.step} pointer={!seq.reduce} />
        </DesktopWindow>
      </ScaledFrame>
      {rail ? <ChapterRail chapters={CHAPTERS} steps={STEPS} seq={seq} accent="#1A5FB4" /> : null}
    </div>
  );
}

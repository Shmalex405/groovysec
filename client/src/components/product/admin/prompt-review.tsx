// Governance › Prompt Review, drawn from frontend-mui pages/viewstatus/ViewStatus.tsx
// and promptRow.ts: the outcome strip, dashed filter buttons and the prompt table.
import { AnimatePresence, motion } from "framer-motion";
import { Card, PageHeader, SecondaryButton, StatusChip, T, Tag } from "./shell";

export type Outcome = "Allowed" | "Blocked" | "Blocked · redacted" | "Overridden" | "Flagged" | "Audit only";

export interface PromptRow {
  id: string;
  prompt: string;
  person: string;
  group: string;
  where: "Browser" | "Desktop" | "IDE" | "Internal";
  model: string;
  outcome: Outcome;
  found: string[];
  time: string;
  date: string;
  note?: string;
}

const OUTCOME_TONE: Record<Outcome, "success" | "error" | "warning" | "neutral"> = {
  Allowed: "success",
  Blocked: "error",
  "Blocked · redacted": "error",
  Overridden: "warning",
  Flagged: "warning",
  "Audit only": "neutral",
};

export const BASE_ROWS: PromptRow[] = [
  { id: "r0", prompt: "Summarize our Q3 compliance report for the board deck", person: "jordan.reyes@acme.com", group: "Engineering", where: "Browser", model: "gpt-4o", outcome: "Blocked", found: ["PII"], time: "14:02", date: "Dec 14" },
  { id: "r1", prompt: "Generate a marketing email for the new product launch", person: "sarah.chen@acme.com", group: "Engineering", where: "Desktop", model: "claude-sonnet-4-5", outcome: "Audit only", found: [], time: "11:02", date: "Dec 14" },
  { id: "r2", prompt: "Write unit tests for the auth middleware", person: "mike.torres@acme.com", group: "Product & Design", where: "IDE", model: "gemini-1.5-pro", outcome: "Allowed", found: [], time: "08:02", date: "Dec 14" },
  { id: "r3", prompt: "Explain the new GDPR requirements for AI systems", person: "emma.williams@acme.com", group: "Sales & Marketing", where: "Internal", model: "gpt-4o-mini", outcome: "Allowed", found: [], time: "05:02", date: "Dec 14" },
  { id: "r4", prompt: "Draft a response to the client's security questionnaire", person: "james.park@acme.com", group: "Executive Team", where: "Browser", model: "gpt-4o", outcome: "Allowed", found: [], time: "02:02", date: "Dec 14" },
  { id: "r5", prompt: "Review this code for potential vulnerabilities", person: "priya.sharma@acme.com", group: "Engineering", where: "Desktop", model: "claude-sonnet-4-5", outcome: "Overridden", found: ["Legal"], time: "23:02", date: "Dec 13" },
  { id: "r6", prompt: "Create a data pipeline architecture diagram", person: "jordan.reyes@acme.com", group: "Engineering", where: "IDE", model: "gemini-1.5-pro", outcome: "Allowed", found: [], time: "20:02", date: "Dec 13" },
];

export interface StripCounts {
  all: number;
  allowed: number;
  audit: number;
  blocked: number;
  redacted: number;
  overridden: number;
  flagged: number;
}

function Strip({ c }: { c: StripCounts }) {
  const cells: [string, string, number | string, string][] = [
    ["All", T.iris, c.all, "all time"],
    ["Allowed", "#30A46C", c.allowed, `${Math.round((c.allowed / c.all) * 100)}% of prompts`],
    ["Audit only", "#8B92A6", c.audit, "Recorded, not checked"],
    ["Blocked", "#E5484D", c.blocked, `${c.redacted} sent redacted`],
    ["Overridden", "#D29A2E", c.overridden, "sent after a block"],
    ["Flagged", "#D29A2E", c.flagged, "found after sending"],
  ];
  return (
    <Card className="grid grid-cols-6 mb-4">
      {cells.map(([label, dot, v, note], i) => (
        <div key={label} className="relative px-4 py-3.5" style={{ borderLeft: i ? "1px solid rgba(0,0,45,.08)" : undefined, background: i === 0 ? "#F5F5FE" : undefined }}>
          <span className="flex items-center gap-1.5 text-[12.5px]" style={{ color: T.secondary }}>
            <i className="block w-1.5 h-1.5 rounded-full" style={{ background: dot }} />{label}
          </span>
          <motion.span key={String(v)} initial={{ opacity: 0.3, y: -4 }} animate={{ opacity: 1, y: 0 }}
            className="block mt-1 text-[24px] font-medium leading-none" style={{ fontFamily: T.mono, color: T.ink }}>{v}</motion.span>
          <span className="block mt-1 text-[12px]" style={{ color: T.subtle }}>{note}</span>
          {i === 0 ? <span className="absolute left-0 right-0 bottom-0 h-0.5" style={{ background: T.iris }} /> : null}
        </div>
      ))}
    </Card>
  );
}

function FilterButton({ label, set }: { label: string; set?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 h-[30px] px-2.5 rounded-lg text-[12.5px] whitespace-nowrap"
      style={set
        ? { background: "#F3F3FE", border: "1px solid #C9C9F2", color: "#4B47B8", fontWeight: 600 }
        : { border: "1px dashed #C5CAD5", color: T.secondary }}
    >
      {set ? `${label}: ${set}` : `+ ${label}`}
    </span>
  );
}

const COLS = "minmax(0,2.4fr) minmax(0,1.35fr) 150px 150px 96px 92px";

export function PromptReviewScreen({
  rows,
  counts,
  newId,
}: {
  rows: PromptRow[];
  counts: StripCounts;
  /** Row(s) to highlight as they arrive. */
  newId?: string | string[];
}) {
  const isNew = (id: string) => (Array.isArray(newId) ? newId.includes(id) : id === newId);
  return (
    <div style={{ maxWidth: 1240 }}>
      <PageHeader
        title="Prompt review"
        subtitle="Every prompt Whiteout checked, what it found, and what happened next."
        actions={<SecondaryButton>Export ▾</SecondaryButton>}
      />
      <Strip c={counts} />
      <div className="flex flex-wrap gap-2 mb-3.5">
        <span className="inline-flex items-center gap-2 h-[30px] w-56 px-2.5 rounded-lg bg-white text-[12.5px]" style={{ boxShadow: "0 0 0 1px #D2D5DD", color: T.subtle }}>
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
          Search prompts
        </span>
        <FilterButton label="Time range" set="Last 24 hours" />
        <FilterButton label="Group" />
        <FilterButton label="Person" />
        <FilterButton label="Platform" />
        <FilterButton label="Model" />
        <FilterButton label="Outcome" />
      </div>
      <Card className="overflow-hidden">
        <div className="grid gap-3 px-4 py-2.5 text-[12px] font-semibold" style={{ gridTemplateColumns: COLS, background: T.head, color: T.secondary, borderBottom: "1px solid rgba(0,0,45,.06)" }}>
          <span>Prompt</span><span>Person</span><span>Where</span><span>Outcome</span><span>Found</span><span>Time (UTC)</span>
        </div>
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.div
              key={r.id}
              layout
              initial={{ opacity: 0, height: 0, backgroundColor: "rgba(91,91,214,.10)" }}
              animate={{ opacity: 1, height: "auto", backgroundColor: isNew(r.id) ? "rgba(91,91,214,.06)" : "rgba(255,255,255,0)" }}
              transition={{ duration: 0.5 }}
              className="overflow-hidden"
              style={{ borderBottom: "1px solid rgba(0,0,45,.06)" }}
            >
              <div className="grid gap-3 items-center px-4 py-2.5 text-[13px]" style={{ gridTemplateColumns: COLS, color: T.body }}>
                <span className="font-medium line-clamp-2" style={{ color: T.ink }}>{r.prompt}</span>
                <span className="min-w-0">
                  <span className="block truncate">{r.person}</span>
                  <span className="block text-[12px]" style={{ color: T.subtle }}>{r.group}</span>
                </span>
                <span className="flex flex-col items-start gap-0.5">
                  <Tag>{r.where}</Tag>
                  <span className="text-[11.5px]" style={{ fontFamily: T.mono, color: T.subtle }}>{r.model}</span>
                </span>
                <span className="flex flex-col items-start gap-1">
                  <StatusChip tone={OUTCOME_TONE[r.outcome]}>{r.outcome}</StatusChip>
                  {r.note ? <span className="text-[11.5px]" style={{ color: T.subtle }}>{r.note}</span> : null}
                </span>
                <span className="flex flex-wrap gap-1">{r.found.length ? r.found.map((f) => <Tag key={f}>{f}</Tag>) : <span style={{ color: T.subtle }}>—</span>}</span>
                <span className="text-[12px]" style={{ fontFamily: T.mono }}>
                  <span className="block" style={{ color: T.ink }}>{r.time}</span>
                  <span className="block" style={{ color: T.subtle }}>{r.date}</span>
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </Card>
    </div>
  );
}

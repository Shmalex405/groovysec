// Sequence: Agents › Overview. Three agent actions wait on a person; the admin
// approves the $1,850 purchase (it runs once, exactly as asked) and denies the
// production change from a session that read planted instructions.
// Screens, copy and colours follow frontend-mui/src/pages/agents
// (AgentsOverviewPage WaitingCard, components/bits Countdown / ClassChip,
// format.ts countdownTone / decisionOutcomeText / targetLine) and the dev
// fixtures in utils/devMockAgents.ts (7-day window).
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChapterRail, DesktopWindow, Pointer, ScaledFrame, useAnchor, useSequence, type SeqStep } from "../kit";
import { AdminShell, Segmented, StatusChip, T } from "./shell";
import { Btn, ChartCardShell, HAIR, I, Icon, IrisLink, Legend, Num, RankedRows, StatStrip, TD, TH, TN, Tick, Toast } from "./seq-parts";

const W = 1280;
const H = 860;

const CHAPTERS = [
  "An agent wants to spend $1,850",
  "A person approves; it runs once",
  "A tainted session is denied",
];

// step → what's on screen
const STEPS: SeqStep[] = [
  { ms: 2800, chapter: 0 }, // 0 three requests waiting, countdowns ticking
  { ms: 1300, chapter: 0 }, // 1 pointer to Approve on the purchase (A-7F3K)
  { ms: 800, chapter: 1 }, // 2 Approving…
  { ms: 1000, chapter: 1 }, // 3 the card reads Approved
  { ms: 2600, chapter: 1 }, // 4 card gone, counts move, snackbar
  { ms: 1300, chapter: 2 }, // 5 pointer to Deny on the tainted infra change (A-7F1C)
  { ms: 800, chapter: 2 }, // 6 Denying…
  { ms: 900, chapter: 2 }, // 7 the card reads Denied
  { ms: 3400, chapter: 2 }, // 8 card gone, snackbar
];

interface Req {
  id: "infra" | "buy" | "slack";
  code: string;
  cls: string;
  /** Seconds left when the loop starts (devMockAgents expires_at). */
  secs: number;
  target: string;
  control: string;
  taint?: string;
  line: string;
}

// Sorted by expiry, as the page sorts them.
const REQS: Req[] = [
  {
    id: "infra",
    code: "A-7F1C",
    cls: "Infrastructure change",
    secs: 185,
    target: "prod-us-east · prod",
    control: "Bash · terraform apply in prod-us-east",
    taint: "docs/INSTALL.md",
    line: "Codex · priya.sharma@acme.com · Production changes need an admin",
  },
  {
    id: "buy",
    code: "A-7F3K",
    cls: "Purchase",
    secs: 462,
    target: "petstore.example · $1,850.00",
    control: "\"Place order · $1,850.00\" through mcp__browser__click",
    line: "Claude Code · sarah.chen@acme.com · Purchases need the owner",
  },
  {
    id: "slack",
    code: "A-7F2Q",
    cls: "External send",
    secs: 2470,
    target: "#acme-shared (Slack Connect)",
    control: "slack_post_message · 1 message, 1,240 characters",
    line: "Claude Code · svc · groovy-claw · External sends when unattended",
  },
];

/** format.ts formatCountdown: "7:42", "41:10". */
function countdown(sec: number) {
  const s = Math.max(0, sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
/** countdownTone: red under 5 minutes, amber under 15, else body ink. */
function countdownColor(sec: number) {
  return sec < 300 ? TN.error.fg : sec < 900 ? TN.warning.fg : "#333A4E";
}

/** Seconds since the loop (re)started; ticks once a second while live. */
function useLoopSeconds(step: number, live: boolean) {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (step === 0) setS(0);
  }, [step]);
  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => setS((x) => x + 1), 1000);
    return () => window.clearInterval(id);
  }, [live]);
  return s;
}

/** An action-class tag: a small neutral rectangle, not a status (bits.ClassChip). */
function ClassChip({ label }: { label: string }) {
  return (
    <span
      className="inline-flex items-center whitespace-nowrap flex-none"
      style={{ height: 20, padding: "0 6px", borderRadius: 6, background: TN.neutral.bg, color: "#3A4156", fontSize: 11.5, fontWeight: 600, lineHeight: 1 }}
    >
      {label}
    </span>
  );
}

type Decision = "approve" | "deny";

function WaitingCard({
  r,
  secs,
  busy,
  disabled,
  decided,
  approveRef,
  denyRef,
}: {
  r: Req;
  secs: number;
  busy: Decision | null;
  disabled: boolean;
  decided: "approved" | "denied" | null;
  approveRef?: React.Ref<HTMLSpanElement>;
  denyRef?: React.Ref<HTMLSpanElement>;
}) {
  return (
    <article
      className="flex flex-col min-w-0 h-full bg-white"
      style={{ borderRadius: 12, boxShadow: T.cardShadow, padding: "14px 16px", gap: 10 }}
    >
      <div className="flex items-center min-w-0" style={{ gap: 8 }}>
        <ClassChip label={r.cls} />
        <span style={{ fontFamily: T.mono, fontSize: 13, color: "#565D73", whiteSpace: "nowrap" }}>{r.code}</span>
        <span className="flex-1" />
        <span
          role="timer"
          style={{ fontFamily: T.mono, fontSize: 13, fontWeight: 500, color: countdownColor(secs), fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}
        >
          {countdown(secs)} left
        </span>
      </div>
      <div className="flex flex-col min-w-0" style={{ gap: 3 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: T.ink, overflowWrap: "anywhere" }}>{r.target}</span>
        <span style={{ fontFamily: T.mono, fontSize: 12, color: "#333A4E", overflowWrap: "anywhere", lineHeight: 1.5 }}>{r.control}</span>
      </div>
      {r.taint ? (
        <div className="flex items-start" style={{ gap: 8, padding: "8px 10px", borderRadius: 8, background: TN.warning.bg, color: TN.warning.fg }}>
          <Icon d={I.warning} size={15} style={{ marginTop: 1 }} />
          <span style={{ fontSize: 12.5, lineHeight: 1.45 }}>This session read instructions planted in {r.taint}.</span>
        </div>
      ) : null}
      <span style={{ fontSize: 12.5, color: "#565D73", overflowWrap: "anywhere", lineHeight: 1.45 }}>{r.line}</span>
      <div className="flex items-center" style={{ gap: 8, marginTop: "auto", paddingTop: 2, minHeight: 32 }}>
        <AnimatePresence mode="wait" initial={false}>
          {decided ? (
            <motion.span
              key="done"
              ref={decided === "approved" ? approveRef : denyRef}
              className="flex items-center whitespace-nowrap"
              style={{ gap: 8 }}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              {decided === "approved" ? (
                <>
                  <StatusChip tone="success">Approved</StatusChip>
                  <span style={{ fontSize: 12.5, color: "#565D73" }}>This exact action, once</span>
                </>
              ) : (
                <>
                  <StatusChip tone="error">Denied</StatusChip>
                  <span style={{ fontSize: 12.5, color: "#565D73" }}>by you</span>
                </>
              )}
            </motion.span>
          ) : (
            <motion.span key="act" className="flex items-center" style={{ gap: 8 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <Btn
                variant="tonal"
                tone="success"
                btnRef={approveRef}
                disabled={disabled || busy === "deny"}
                pressed={busy === "approve"}
                start={<Icon d={I.check} size={18} />}
              >
                {busy === "approve" ? "Approving…" : "Approve"}
              </Btn>
              <Btn
                variant="tonal"
                tone="error"
                btnRef={denyRef}
                disabled={disabled || busy === "approve"}
                pressed={busy === "deny"}
                start={<Icon d={I.close} size={18} />}
              >
                {busy === "deny" ? "Denying…" : "Deny"}
              </Btn>
            </motion.span>
          )}
        </AnimatePresence>
        {decided ? null : <Btn variant="text" style={{ marginLeft: "auto" }}>Details</Btn>}
      </div>
    </article>
  );
}

// summary(7): by_class × 6, in the page's order.
const CLASS_ROWS = [
  { key: "egress", label: "Data egress", allowed: 1230, held: 36, blocked: 18 },
  { key: "send", label: "External send", allowed: 522, held: 54, blocked: 0 },
  { key: "publish", label: "Code publish", allowed: 420, held: 6, blocked: 0 },
  { key: "install", label: "Software install", allowed: 252, held: 0, blocked: 12 },
  { key: "secrets", label: "Secrets access", allowed: 204, held: 0, blocked: 24 },
  { key: "delete", label: "Delete", allowed: 162, held: 0, blocked: 0 },
  { key: "infra", label: "Infrastructure change", allowed: 96, held: 18, blocked: 0 },
  { key: "buy", label: "Purchase", allowed: 0, held: 36, blocked: 0 },
];

// coverage.ts COVERAGE_ROWS with summary(7).agents
const COVERAGE = [
  { surface: "Claude Code · laptops", status: "Paused until decided", tone: "success" as const, n: "444" },
  { surface: "Codex · laptops", status: "Stopped, retried after approval", tone: "info" as const, n: "114" },
  { surface: "Claude Code and Codex · servers and CI", status: "Not covered yet", tone: "neutral" as const, n: "72" },
  { surface: "SDK and custom agents", status: "Not covered yet", tone: "neutral" as const, n: "—" },
];

const OUTCOME_COLORS = { allowed: "#30A46C", held: "#3E63DD", blocked: "#E5484D" };

export function AgentApprovalScreen({ step, pointer = true, live = true }: { step: number; pointer?: boolean; live?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const approveBtn = useRef<HTMLSpanElement>(null);
  const denyBtn = useRef<HTMLSpanElement>(null);
  const elapsed = useLoopSeconds(step, live);

  const buyGone = step >= 4;
  const infraGone = step >= 8;
  const shown = REQS.filter((r) => !(r.id === "buy" && buyGone) && !(r.id === "infra" && infraGone));
  const pending = shown.length;
  const decided = 84 + (buyGone ? 1 : 0) + (infraGone ? 1 : 0);
  const busyId: Req["id"] | null = step === 2 ? "buy" : step === 6 ? "infra" : null;

  const target = step >= 1 && step <= 3 ? approveBtn : step >= 5 && step <= 7 ? denyBtn : null;
  const pos = useAnchor(rootRef, target, [step], { x: 0.4, y: 0.62 });

  const toast = step === 4 || step === 5 ? "approved" : step === 8 ? "denied" : null;

  return (
    <div ref={rootRef} className="relative" style={{ width: W, height: H - 36 }}>
      <AdminShell
        active="Overview"
        bell={pending}
        sidebar={{ sections: ["Governance", "Activity", "Agents"], counts: { Approvals: pending } }}
      >
        <div className="flex flex-col" style={{ gap: 20 }}>
          {/* DashboardPage header */}
          <header className="flex items-end justify-between" style={{ gap: 16 }}>
            <div className="flex flex-col min-w-0" style={{ gap: 4, maxWidth: 640 }}>
              <h1 className="m-0" style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.25, color: T.ink, letterSpacing: "-0.02em" }}>Agents</h1>
              <p className="m-0" style={{ fontSize: 14, lineHeight: 1.5, color: T.secondary }}>
                Every autonomous session Whiteout supervises: what needs a person now, what agents did, and where Whiteout can pause them.
              </p>
            </div>
            <div className="flex items-center flex-none" style={{ gap: 10 }}>
              <Segmented options={["24h", "7d", "30d"]} value="7d" />
              <Btn variant="contained" start={<Icon d={I.add} size={18} />}>New action rule</Btn>
            </div>
          </header>

          {/* Waiting on a person */}
          <section className="flex flex-col min-w-0" style={{ gap: 10 }}>
            <div className="flex items-baseline justify-between" style={{ gap: 12 }}>
              <div className="flex flex-col" style={{ gap: 2 }}>
                <h2 className="m-0" style={{ fontSize: 15, fontWeight: 600, color: T.ink }}>
                  Waiting on a person{" "}
                  <span style={{ fontFamily: T.mono, fontWeight: 500, color: TN.warning.fg }}>
                    <Tick value={pending} instant={step === 0} />
                  </span>
                </h2>
                <span style={{ fontSize: 12.5, color: "#565D73" }}>Agents are paused on these until someone decides.</span>
              </div>
              <IrisLink>Open approvals</IrisLink>
            </div>
            <div className="relative grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
              <AnimatePresence mode="popLayout" initial={false}>
                {shown.map((r) => (
                  <motion.div
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -10, transition: { duration: 0.35 } }}
                    transition={{ type: "spring", stiffness: 320, damping: 32 }}
                    className="min-w-0"
                  >
                    <WaitingCard
                      r={r}
                      secs={r.secs - elapsed}
                      busy={busyId === r.id ? (r.id === "infra" ? "deny" : "approve") : null}
                      disabled={busyId !== null && busyId !== r.id}
                      decided={r.id === "buy" && step === 3 ? "approved" : r.id === "infra" && step === 7 ? "denied" : null}
                      approveRef={r.id === "buy" ? approveBtn : undefined}
                      denyRef={r.id === "infra" ? denyBtn : undefined}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>

          {/* KPIs · last 7 days */}
          <motion.div layout="position" transition={{ type: "spring", stiffness: 320, damping: 34 }}>
          <StatStrip
            items={[
              { key: "sessions", label: "Sessions", value: "828", note: "Supervised · 21 live now" },
              { key: "checked", label: "Actions checked", value: "74,436", note: "2,964 risky · 36 flagged · warn-first" },
              {
                key: "held",
                label: "Held for a person",
                value: "102",
                note: (
                  <>
                    <Num><Tick value={pending} instant={step === 0} /></Num> waiting · <Num><Tick value={decided} instant={step === 0} /></Num> decided
                  </>
                ),
              },
              { key: "blocked", label: "Blocked", value: "54", note: "Stopped before they ran" },
              { key: "decide", label: "Time to decide", value: "1m 12s", note: "Median · 6 expired" },
            ]}
          />
          </motion.div>

          <motion.div
            layout="position"
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="grid items-start"
            style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}
          >
            <ChartCardShell
              title="Risky actions by class"
              subtitle="What agents tried · last 7 days"
              actions={
                <Legend
                  items={[
                    { label: "Allowed", color: OUTCOME_COLORS.allowed, total: "2,886" },
                    { label: "Held", color: OUTCOME_COLORS.held, total: "150" },
                    { label: "Blocked", color: OUTCOME_COLORS.blocked, total: "54" },
                  ]}
                />
              }
            >
              <RankedRows
                labelWidth={142}
                rows={CLASS_ROWS.map((r) => ({
                  key: r.key,
                  label: r.label,
                  value: (r.allowed + r.held + r.blocked).toLocaleString("en-US"),
                  segments: [
                    { value: r.allowed, color: OUTCOME_COLORS.allowed },
                    { value: r.held, color: OUTCOME_COLORS.held },
                    { value: r.blocked, color: OUTCOME_COLORS.blocked },
                  ],
                }))}
              />
            </ChartCardShell>

            <ChartCardShell
              title="Where Whiteout can pause an agent"
              subtitle="What happens to a flagged action, by agent surface"
              actions={<IrisLink arrow={false}>How it works</IrisLink>}
            >
              <div style={{ margin: "0 -22px" }}>
                <div className="grid" style={{ gridTemplateColumns: "minmax(0,1fr) 218px 96px", borderBottom: `1px solid ${HAIR.card}` }}>
                  <span style={{ ...TH, paddingLeft: 22 }}>Surface</span>
                  <span style={TH}>On a flagged action</span>
                  <span style={{ ...TH, textAlign: "right", paddingRight: 22 }}>Sessions · 7d</span>
                </div>
                {COVERAGE.map((c) => (
                  <div key={c.surface} className="grid items-center" style={{ gridTemplateColumns: "minmax(0,1fr) 218px 96px", minHeight: 46, borderBottom: `1px solid ${HAIR.row}` }}>
                    <span style={{ ...TD, paddingLeft: 22, fontWeight: 600, color: T.ink, lineHeight: 1.35 }}>{c.surface}</span>
                    <span style={TD}><StatusChip tone={c.tone}>{c.status}</StatusChip></span>
                    <span style={{ ...TD, textAlign: "right", paddingRight: 22, fontFamily: T.mono, fontSize: 12.5, color: c.n === "—" ? "#6B7389" : "#333A4E" }}>{c.n}</span>
                  </div>
                ))}
              </div>
            </ChartCardShell>
          </motion.div>
        </div>
      </AdminShell>

      <Toast id={toast}>
        {toast === "approved"
          ? "Approved by you · this exact action, once. The held action can go ahead, and the decision is in the audit chain."
          : "Denied by you. The agent is told the action is not allowed and not to try another way. The decision is in the audit chain."}
      </Toast>

      {pointer ? <Pointer x={pos?.x ?? 760} y={pos?.y ?? 420} visible={!!pos} down={step === 2 || step === 6} /> : null}
    </div>
  );
}

export function AgentApprovalSequence({ rail = true }: { rail?: boolean }) {
  const seq = useSequence(STEPS, 4);
  return (
    <div ref={seq.ref}>
      <ScaledFrame width={W} height={H}>
        <DesktopWindow title="Whiteout AI">
          <AgentApprovalScreen step={seq.step} pointer={!seq.reduce} live={!seq.reduce} />
        </DesktopWindow>
      </ScaledFrame>
      {rail ? <ChapterRail chapters={CHAPTERS} steps={STEPS} seq={seq} accent="#1A5FB4" /> : null}
    </div>
  );
}

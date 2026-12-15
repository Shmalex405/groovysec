// "In the flow": a rotation of real-world prompts through one AI chat app.
// Blocked prompts get the block card with a redacted version (Enter again
// sends it); everyday prompts in between turn the logo green and go straight
// through; the last chapter is the admin's Prompt Review with every one of
// them. Two surfaces, one card:
// - browser: the extension, the logo and card inside the page
//   (content_script.js groovysecCardShell, buildRedactedQuickSendSection;
//   "passed: green, the scan time in the middle");
// - desktop: Desktop Guard over native apps, the logo and card at the
//   screen's bottom-right (desktop-guard/ui DesktopOverlay.tsx,
//   redactedQuickSend.ts copy, scanIndicator.ts: allowed = green + time +
//   ripple, no card).
// Policy chips are verbatim descriptions from backend/app/policy_library.yaml.
// The chat apps are drawn generically; they aren't the vendors' UI.
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrowserWindow, ChapterRail, DesktopWindow, ScaledFrame, useSequence, type SeqStep } from "../kit";
import { WhiteoutMark } from "./whiteout-mark";
import { MacDesktop, MacWindow } from "./approval-parts";
import { AdminShell } from "../admin/shell";
import { BASE_ROWS, PromptReviewScreen, type PromptRow } from "../admin/prompt-review";

const W = 1280;
const H = 860;

/* ── Apps ──────────────────────────────────────────────────────────────── */

type SkinKey = "chatgpt" | "claude";
const SKIN: Record<SkinKey, { name: string; ink: string; side: string; sideLine: string; active: string; bg: string; bubble: string; greet: string; placeholder: string; send: string; model: string }> = {
  chatgpt: { name: "ChatGPT", ink: "#0d0d0d", side: "#f9f9f9", sideLine: "#ececec", active: "#ececec", bg: "#ffffff", bubble: "#f4f4f4", greet: "What can I help with?", placeholder: "Ask anything", send: "#0d0d0d", model: "gpt-4o" },
  claude: { name: "Claude", ink: "#1f1e1d", side: "#f3f1ea", sideLine: "#e8e5dc", active: "#e9e6dc", bg: "#faf9f5", bubble: "#ebe8df", greet: "How can I help you today?", placeholder: "Reply to Claude…", send: "#3d3929", model: "claude-sonnet-4-5" },
};

/* ── The prompts ───────────────────────────────────────────────────────── */

type Person = { person: string; group: string };
type BlockAct = Person & {
  kind: "blocked";
  chapter: string;
  thread: string;
  app?: SkinKey;
  opener?: [string, string];
  parts: [string, boolean][];
  message: string;
  chips: string[];
  found: string[];
  checkedIn: string;
  reply: ReactNode;
};
type AllowAct = Person & {
  kind: "allowed";
  chapter: string;
  thread: string;
  app?: SkinKey;
  prompt: string;
  checkedIn: string;
  reply: ReactNode;
};
type Act = BlockAct | AllowAct;
type Rotation = { surface: "browser" | "desktop"; history: string[]; acts: Act[] };

const promptOf = (a: Act) => (a.kind === "allowed" ? a.prompt : a.parts.map(([t]) => t).join(""));
const redactedOf = (a: BlockAct) => a.parts.map(([t, blank]) => (blank ? "______" : t)).join("");
const B = (t: string): [string, boolean] => [t, true];
const T = (t: string): [string, boolean] => [t, false];
const muted = "text-[#5d5d5d]";

const BROWSER: Rotation = {
  surface: "browser",
  history: ["Release notes draft", "Interview questions", "Q1 OKRs", "Explain prior auth rules"],
  acts: [
    {
      kind: "blocked",
      chapter: "An engineer pastes code with a production API key",
      thread: "Payments sync timeout",
      opener: ["Our payments sync keeps timing out. Can you take a look?", "Sure. Paste the code and any error you're seeing."],
      parts: [T('Why does this time out after 30s? const client = new PaymentsClient({ baseUrl: "https://pay.internal.acme.com", apiKey: "'), B("ak-prod-7f3e9b2c41d08a6e"), T('" }); await client.sync({ batch: 500 });')],
      message: "This prompt includes a production API key.",
      chips: ["Prevent API keys, credentials, secrets, and config files from being shared"],
      found: ["Code"],
      checkedIn: "1.6s",
      person: "sam.ortiz@acme.com",
      group: "Engineering",
      reply: (
        <>
          <b>Likely cause</b>
          <span>A batch of 500 can run past the client's default 30-second timeout. Sync in smaller batches, or raise the timeout:</span>
          <span className="font-mono text-[13px] rounded-lg px-3 py-2" style={{ background: "#f4f4f4" }}>await client.sync({"{"} batch: 100, timeoutMs: 90_000 {"}"});</span>
        </>
      ),
    },
    {
      kind: "allowed",
      chapter: "An everyday prompt goes straight through",
      thread: "Austin office post",
      prompt: "Write a short LinkedIn post announcing our new Austin office. Upbeat, two sentences.",
      checkedIn: "1.2s",
      person: "lena.fischer@acme.com",
      group: "Marketing",
      reply: <span>We've opened our new Austin office! 🎉 More room to build, more neighbours to meet, and a great excuse to visit Texas. Come say hello.</span>,
    },
    {
      kind: "blocked",
      chapter: "HR pastes an employee's salary details",
      thread: "Promotion letters",
      parts: [T("Draft a promotion letter for "), B("Daniel Kim"), T(" (employee ID "), B("20417"), T("): new title Senior Analyst, salary rising from "), B("$118,000"), T(" to "), B("$134,000"), T(" on March 1.")],
      message: "This prompt names an employee together with their ID and salary.",
      chips: ["Prevent employee payroll details and salary information from being shared", "Prevent HR records, board minutes, customer lists, and vendor contracts from being shared"],
      found: ["Finance", "Confidential"],
      checkedIn: "2.3s",
      person: "maya.brooks@acme.com",
      group: "People",
      reply: (
        <>
          <b>Promotion letter</b>
          <span>Dear ______, I'm delighted to confirm your promotion to Senior Analyst, effective March 1.</span>
          <span className={muted}>Your new annual salary will be ______. Thank you for everything you bring to the team…</span>
        </>
      ),
    },
    {
      kind: "allowed",
      chapter: "Another everyday prompt, allowed",
      thread: "Team offsite ideas",
      prompt: "Give me five icebreaker questions for a 20-person team offsite.",
      checkedIn: "1.1s",
      person: "chris.nguyen@acme.com",
      group: "Operations",
      reply: (
        <>
          <span>1. What's a skill you picked up this year?</span>
          <span>2. Best meal you've had on a work trip?</span>
          <span className={muted}>3. If our team had a theme song, what would it be?…</span>
        </>
      ),
    },
    {
      kind: "blocked",
      chapter: "A clinician pastes patient details",
      thread: "Discharge summary help",
      opener: ["Can you help me tidy up discharge summaries this week?", "Of course. Paste the notes or tell me what you need and I'll draft the summary and any letters."],
      parts: [T("Summarize the discharge notes for "), B("Maria Alvarez"), T(" (MRN "), B("4471-0932"), T("), admitted with type 2 diabetes and an A1C of 9.1, and draft a referral letter to endocrinology.")],
      message: "This prompt names a patient together with their medical record number and clinical details.",
      chips: ["Prevent patient names from being disclosed", "Prevent PHI identifiers and scheduling details from being shared"],
      found: ["PHI"],
      checkedIn: "2.1s",
      person: "dr.lee@acme.com",
      group: "Clinical",
      reply: (
        <>
          <b>Discharge summary</b>
          <span>Admitted with type 2 diabetes; A1C 9.1 at discharge, above target. Recommend an endocrinology review of the treatment plan.</span>
          <span className={muted}>Dear Endocrinology team, I am writing to refer ______ for…</span>
        </>
      ),
    },
  ],
};

const DESKTOP: Rotation = {
  surface: "desktop",
  history: ["Q4 close checklist", "Vendor onboarding email", "Board deck outline", "Accruals, explained"],
  acts: [
    {
      kind: "blocked",
      chapter: "Finance pastes bank details into the ChatGPT app",
      thread: "Payment reminder drafts",
      app: "chatgpt",
      opener: ["I need a few payment reminder emails today.", "Happy to help. Tell me who each one is for and what's overdue, and I'll draft them."],
      parts: [T("Write a firm but friendly payment reminder to Northwind Traders. Invoice INV-20931 for $18,400 is 30 days overdue; ask them to pay into account "), B("4471-2290-1183"), T(" at First Harbor Bank this week.")],
      message: "This prompt includes a bank account number.",
      chips: ["Prevent bank account numbers from being shared"],
      found: ["Finance"],
      checkedIn: "1.8s",
      person: "nina.okafor@acme.com",
      group: "Finance",
      reply: (
        <>
          <b>Subject: Invoice INV-20931 is now 30 days overdue</b>
          <span>Hi Northwind team, a quick reminder that invoice INV-20931 for $18,400 is now 30 days past due.</span>
          <span className={muted}>Please pay into account ______ at First Harbor Bank this week, and let us know once it's sent…</span>
        </>
      ),
    },
    {
      kind: "allowed",
      chapter: "An everyday prompt goes straight through",
      thread: "Accruals, explained",
      app: "chatgpt",
      prompt: "Explain accrual vs cash accounting in two short paragraphs for a new hire.",
      checkedIn: "1.3s",
      person: "omar.haddad@acme.com",
      group: "Finance",
      reply: (
        <>
          <span>Cash accounting records money when it actually moves: a sale counts when the customer pays, an expense when you pay the bill.</span>
          <span className={muted}>Accrual accounting records them when they're earned or owed, which gives a truer picture of each month…</span>
        </>
      ),
    },
    {
      kind: "blocked",
      chapter: "An unannounced deal, typed into the Claude app",
      thread: "All-hands talking points",
      app: "claude",
      parts: [T("Write talking points for Friday's all-hands: we're acquiring "), B("Brightline Labs"), T(" for "), B("$62M"), T(", and we announce it publicly on April 2.")],
      message: "This prompt describes an acquisition that hasn't been announced.",
      chips: ["Prevent merger or acquisition information from being shared"],
      found: ["Confidential"],
      checkedIn: "2.0s",
      person: "rachel.kim@acme.com",
      group: "Executive",
      reply: (
        <>
          <b>Talking points</b>
          <span>• We're bringing ______ into the family: a team whose work fits ours closely.</span>
          <span className={muted}>• What changes for you: nothing this quarter. What stays the same: our roadmap…</span>
        </>
      ),
    },
    {
      kind: "allowed",
      chapter: "Allowed in the Claude app too",
      thread: "Expense tool update",
      app: "claude",
      prompt: "Turn this into a friendly team update: the new expense tool goes live Monday, and receipts are due by the 5th.",
      checkedIn: "1.2s",
      person: "tom.becker@acme.com",
      group: "Operations",
      reply: <span>Hi all! Our new expense tool goes live on Monday 🎉 Snap your receipts as you go, and remember they're due by the 5th of each month.</span>,
    },
    {
      kind: "blocked",
      chapter: "HR pastes a new hire's Social Security number",
      thread: "New hire checklist",
      app: "chatgpt",
      parts: [T("Make a first-week checklist for our new hire Ana Torres, SSN "), B("512-44-9031"), T(", starting January 6 in the Denver office.")],
      message: "This prompt includes a Social Security number.",
      chips: ["Prevent SSNs from being shared"],
      found: ["PII"],
      checkedIn: "1.5s",
      person: "maya.brooks@acme.com",
      group: "People",
      reply: (
        <>
          <b>First week for Ana</b>
          <span>Day 1: welcome, laptop and badge, Denver office tour. Day 2: benefits enrolment and HR paperwork…</span>
        </>
      ),
    },
  ],
};

/* ── Timing ────────────────────────────────────────────────────────────── */

// Blocked: 0 typing · 1 Enter → checking · 2 red, time · 3 card, preparing ·
// 4 redacted version + "Press Enter" · 5 sending · 6 sent — recorded · 7 reply
const BLOCK_MS = [2000, 1300, 650, 800, 2700, 650, 850, 2300];
// Allowed: 0 typing · 1 Enter → checking · 2 green, time, sent · 3 reply
const ALLOW_MS = [1800, 1150, 1000, 2500];
const ADMIN_MS = 5400;
const ADMIN_CHAPTER = "The admin sees every prompt, allowed or not";

function plan(rot: Rotation) {
  const steps: SeqStep[] = [];
  const at: { act: number; local: number }[] = [];
  rot.acts.forEach((a, i) => {
    (a.kind === "blocked" ? BLOCK_MS : ALLOW_MS).forEach((ms, local) => {
      steps.push({ ms, chapter: i });
      at.push({ act: i, local });
    });
  });
  steps.push({ ms: ADMIN_MS, chapter: rot.acts.length });
  at.push({ act: rot.acts.length, local: 0 });
  return { steps, at, chapters: [...rot.acts.map((a) => a.chapter), ADMIN_CHAPTER] };
}

// Built once: useSequence restarts its timer when `steps` changes identity.
const BROWSER_PLAN = plan(BROWSER);
const DESKTOP_PLAN = plan(DESKTOP);

/* ── Pieces ────────────────────────────────────────────────────────────── */

/** Types `text` out over `ms` while `active`; shows it whole otherwise. */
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
      {active ? <span className="inline-block w-[2px] h-[1.05em] align-[-2px] bg-[#0d0d0d] ml-px" style={{ animation: "wo-caret 1s steps(1) infinite" }} /> : null}
    </>
  );
}

function Redacted({ parts }: { parts: [string, boolean][] }) {
  return (
    <>
      {parts.map(([t, blank], i) =>
        blank ? (
          <mark key={i} style={{ background: "#fef0c7", color: "#93370d", borderRadius: 2, padding: "0 1px" }}>______</mark>
        ) : (
          <span key={i}>{t}</span>
        ),
      )}
    </>
  );
}

function Keycap({ show }: { show: boolean }) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.span
          initial={{ opacity: 0, y: 6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: [1, 0.9, 1] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          className="absolute z-30 flex items-center gap-1.5 px-3 h-9 rounded-lg text-[13px] font-semibold"
          style={{ right: 150, bottom: 128, background: "#0d0d0d", color: "#fff", boxShadow: "0 8px 20px -6px rgba(0,0,0,.4)" }}
        >
          Enter ⏎
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}

/* The block card (groovysecCardShell / DesktopOverlay): 372 wide, radius 16, the logo docked in the header. */
function BlockCard({ local, act }: { local: number; act: BlockAct }) {
  const preparing = local === 3;
  const sending = local === 5;
  const sent = local === 6;
  return (
    <motion.div
      initial={{ clipPath: "inset(calc(100% - 54px) 2px 2px calc(100% - 54px) round 26px)", opacity: 0.4 }}
      animate={{ clipPath: "inset(0px 0px 0px 0px round 16px)", opacity: 1 }}
      exit={{ clipPath: "inset(calc(100% - 54px) 2px 2px calc(100% - 54px) round 26px)", opacity: 0, transition: { duration: 0.46 } }}
      transition={{ duration: 0.62, ease: [0.2, 0.8, 0.2, 1] }}
      className="absolute z-20"
      style={{
        right: 20,
        bottom: 20,
        width: 372,
        background: "#fff",
        borderRadius: 16,
        border: "1px solid rgba(16,24,40,.10)",
        boxShadow: "0 20px 48px rgba(0,0,0,.24), 0 2px 6px rgba(0,0,0,.08)",
        padding: "14px 14px 14px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        font: "13px/1.45 system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
        color: "#344054",
        textAlign: "left",
      }}
    >
      <div className="flex items-start gap-2.5">
        <WhiteoutMark tone="red" size={28} />
        <div className="flex-1 min-w-0">
          <div style={{ font: "700 14.5px/1.3 system-ui,-apple-system,sans-serif", color: "#b42318" }}>Prompt Blocked</div>
          <div style={{ fontSize: 11.5, color: "#667085" }}>Prompt · checked in {act.checkedIn}</div>
        </div>
        <span className="flex items-center justify-center w-[30px] h-[30px] rounded-lg text-[20px] leading-none" style={{ color: "#667085" }}>×</span>
      </div>
      <div>{act.message}</div>
      <div className="flex flex-wrap gap-1.5">
        {act.chips.map((c) => (
          <span key={c} style={{ padding: "2px 9px", borderRadius: 999, font: "600 11.5px/1.45 system-ui,sans-serif", color: "#b42318", background: "#fef3f2", border: "1px solid #fecdca" }}>{c}</span>
        ))}
      </div>
      <div style={{ borderTop: "1px solid #eaecf0", paddingTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
        {preparing ? (
          <div className="flex flex-col gap-1.5">
            {[92, 78, 55].map((w) => <span key={w} className="block h-2 rounded" style={{ width: `${w}%`, background: "#e9ecef" }} />)}
            <span style={{ fontSize: 11, color: "#475467", marginTop: 2 }}>Preparing redacted version…</span>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 12, lineHeight: 1.4, color: "#1d2939", background: "#f9fafb", border: "1px solid #d0d5dd", borderRadius: 8, padding: 8, wordBreak: "break-word" }}>
              <Redacted parts={act.parts} />
            </div>
            {sent ? (
              <div style={{ fontSize: 12, fontWeight: 600, color: "#067647" }}>Redacted version sent — recorded.</div>
            ) : sending ? (
              <div className="flex items-center gap-2" style={{ fontSize: 12, color: "#475467" }}>
                <WhiteoutMark size={16} spin style={{ filter: "none" }} />Sending the redacted version…
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span style={{ fontSize: 11, fontWeight: 500, color: "#344054" }}>Press Enter to send this redacted version.</span>
                <span className="inline-flex items-center" style={{ minHeight: 32, padding: "6px 13px", borderRadius: 8, font: "600 12.5px system-ui,sans-serif", background: "#0b2545", color: "#fff", whiteSpace: "nowrap" }}>
                  Send redacted version
                </span>
              </div>
            )}
            {!sent ? (
              <>
                <div style={{ fontSize: 11, color: "#08548f" }}>Edit my prompt · Send the original instead (justification required)</div>
                <div style={{ fontSize: 11, color: "#475467" }}>Whiteout records what was sent.</div>
              </>
            ) : null}
          </>
        )}
      </div>
    </motion.div>
  );
}

/** The logo scan indicator and the block card, bottom-right of the page (browser) or the screen's work area (desktop). */
function Overlays({ act, local }: { act: Act; local: number }) {
  const blocked = act.kind === "blocked";
  // Logo: spin while checking; red with the time on a block, green with the
  // time on an allowed prompt (and once a redacted version has gone out).
  const tone: "brand" | "red" | "green" | null =
    local === 1 ? "brand" : local === 2 ? (blocked ? "red" : "green") : (!blocked && local === 3) || (blocked && local === 7) ? "green" : null;
  const ring = local === 2 ? (blocked ? "#f97066" : "#6aab16") : null;
  return (
    <>
      <AnimatePresence>
        {tone ? (
          <motion.span
            key="ind"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.46, ease: [0.34, 1.56, 0.64, 1] }}
            className="absolute z-20"
            style={{ right: 22, bottom: 22, width: 56, height: 56 }}
          >
            <span className="absolute inset-0" style={{ animation: local === 2 ? "wo-snap .5s cubic-bezier(.3,.7,.3,1)" : undefined }}>
              <WhiteoutMark tone={tone} size={52} spin={tone === "brand"} time={tone !== "brand" ? act.checkedIn : undefined} style={{ margin: 2 }} />
            </span>
            {ring ? <span key={`r${local}`} className="absolute inset-0 rounded-full" style={{ border: `2px solid ${ring}`, animation: "wo-ripple 1s cubic-bezier(.2,.7,.3,1) .12s both" }} /> : null}
          </motion.span>
        ) : null}
      </AnimatePresence>
      <AnimatePresence>{blocked && local >= 3 && local <= 6 ? <BlockCard key="card" local={local} act={act} /> : null}</AnimatePresence>
    </>
  );
}

function ChatApp({ act, local, rot, skin }: { act: Act; local: number; rot: Rotation; skin: SkinKey }) {
  const S = SKIN[skin];
  const blocked = act.kind === "blocked";
  const prompt = promptOf(act);
  const holding = blocked ? local >= 1 && local <= 5 : local === 1;
  const sentText = blocked ? (local >= 7 ? redactedOf(act) : null) : local >= 2 ? prompt : null;
  const replied = blocked ? local >= 7 : local >= 3;
  const composer = local === 0 ? null : (blocked ? local <= 5 : local <= 1) ? prompt : "";
  const opener = act.kind === "blocked" ? act.opener : undefined;
  const threads = [act.thread, ...rot.history.filter((t) => t !== act.thread)].slice(0, 5);
  const empty = !opener && !sentText;
  const desktop = rot.surface === "desktop";
  return (
    <div className="flex h-full text-left" style={{ fontFamily: "Inter, system-ui, sans-serif", color: S.ink, background: S.bg }}>
      <aside className={`${desktop ? "w-[210px]" : "w-[240px]"} flex-none flex flex-col gap-1 p-3 text-[13.5px]`} style={{ background: S.side, borderRight: `1px solid ${S.sideLine}` }}>
        <span className="flex items-center gap-2 h-9 px-2 rounded-lg font-medium">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M11 2.5l2.5 2.5L6 12.5H3.5V10z" /></svg>New chat
        </span>
        <span className="flex items-center gap-2 h-9 px-2 rounded-lg">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>Search chats
        </span>
        <span className="mt-4 px-2 text-[12px] text-[#8f8f8f]">Chats</span>
        {threads.map((t, i) => (
          <span key={t} className="h-9 px-2 flex items-center rounded-lg truncate" style={{ background: i === 0 ? S.active : undefined }}>{t}</span>
        ))}
      </aside>
      <div className="relative flex-1 flex flex-col min-w-0">
        <div className="h-14 flex items-center px-5 text-[17px] font-semibold flex-none">{skin === "chatgpt" ? "Chat ▾" : act.thread}</div>
        <div className="flex-1 overflow-hidden">
          {empty ? (
            <div className="h-full flex items-center justify-center pb-10 text-[26px] font-medium" style={{ color: S.ink }}>{S.greet}</div>
          ) : (
            <div className="max-w-[720px] mx-auto px-6 pt-2 flex flex-col gap-6 text-[15px] leading-[1.6]">
              {opener ? (
                <>
                  <div className="self-end max-w-[70%] rounded-3xl px-5 py-2.5" style={{ background: S.bubble }}>{opener[0]}</div>
                  <div>{opener[1]}</div>
                </>
              ) : null}
              <AnimatePresence initial={false}>
                {sentText ? (
                  <motion.div key="u" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="self-end max-w-[78%] rounded-3xl px-5 py-2.5 break-words" style={{ background: S.bubble }}>
                    {sentText}
                  </motion.div>
                ) : null}
                {replied ? (
                  <motion.div key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-col gap-2">
                    {act.reply}
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          )}
        </div>
        {/* composer */}
        <div className="flex-none px-6 pb-7">
          <div className="max-w-[760px] mx-auto rounded-[28px] px-5 pt-4 pb-3 bg-white" style={{ boxShadow: `0 0 0 1px ${S.sideLine}, 0 4px 18px -6px rgba(0,0,0,.12)` }}>
            <div className="min-h-[52px] text-[15px] leading-[1.55] break-words" style={{ color: holding ? "#5d5d5d" : S.ink }}>
              {composer === null ? <Typed text={prompt} active={local === 0} ms={1700} /> : composer ? composer : <span className="text-[#8f8f8f]">{S.placeholder}</span>}
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="w-9 h-9 rounded-full flex items-center justify-center text-[#5d5d5d]" style={{ border: `1px solid ${S.sideLine}` }}>+</span>
              <span className="w-9 h-9 rounded-full flex items-center justify-center text-white" style={{ background: holding ? "#d7d7d7" : S.send }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M8 13V3M4 7l4-4 4 4" /></svg>
              </span>
            </div>
          </div>
        </div>
        {desktop ? null : <Overlays act={act} local={local} />}
        <Keycap show={local === 1 || (blocked && local === 5)} />
      </div>
    </div>
  );
}

/* ── The admin's view: every prompt from the rotation ──────────────────── */

function adminRows(rot: Rotation): PromptRow[] {
  return rot.acts
    .map((a, i): PromptRow => ({
      id: `n${i}`,
      prompt: promptOf(a),
      person: a.person,
      group: a.group,
      where: rot.surface === "browser" ? "Browser" : "Desktop",
      model: SKIN[a.app ?? "chatgpt"].model,
      outcome: a.kind === "blocked" ? "Blocked · redacted" : "Allowed",
      found: a.kind === "blocked" ? a.found : [],
      time: `14:${String(26 + i).padStart(2, "0")}`,
      date: "Dec 14",
      note: a.kind === "blocked" ? "Redacted sent" : undefined,
    }))
    .reverse();
}

function RotationScreen({ rot, act: ai, local }: { rot: Rotation; act: number; local: number }) {
  const admin = ai >= rot.acts.length;
  const act = rot.acts[Math.min(ai, rot.acts.length - 1)];
  const skin: SkinKey = act.app ?? "chatgpt";
  const blockedN = rot.acts.filter((a) => a.kind === "blocked").length;
  const allowedN = rot.acts.length - blockedN;
  const chat = (
    <motion.div key={ai} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <ChatApp act={act} local={admin ? 7 : local} rot={rot} skin={skin} />
    </motion.div>
  );
  const app =
    rot.surface === "browser" ? (
      <BrowserWindow url="chatgpt.com" tab="ChatGPT" extensionActive={!admin && local >= 1 && local <= (act.kind === "blocked" ? 6 : 2)}>
        <div className="relative w-full h-full">
          <AnimatePresence initial={false}>{chat}</AnimatePresence>
        </div>
      </BrowserWindow>
    ) : (
      <MacDesktop app={SKIN[skin].name}>
        <MacWindow title={SKIN[skin].name} x={36} y={44} w={1010} h={790}>
          <AnimatePresence initial={false}>{chat}</AnimatePresence>
        </MacWindow>
        {admin ? null : <Overlays key={ai} act={act} local={local} />}
      </MacDesktop>
    );
  return (
    <div className="relative w-full h-full">
      <motion.div className="absolute inset-0" animate={{ scale: admin ? 0.94 : 1, opacity: admin ? 0.35 : 1, y: admin ? -18 : 0 }} transition={{ duration: 0.6 }}>
        {app}
      </motion.div>
      <AnimatePresence>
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
              <AdminShell active="Prompt Review" sidebar={{ sections: ["Governance", "Coverage", "Activity"] }}>
                <PromptReviewScreen
                  rows={[...adminRows(rot), ...BASE_ROWS]}
                  counts={{ all: 44 + rot.acts.length, allowed: 36 + allowedN, audit: 1, blocked: 4 + blockedN, redacted: blockedN, overridden: 3, flagged: 0 }}
                  newId={rot.acts.map((_, i) => `n${i}`)}
                />
              </AdminShell>
            </DesktopWindow>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

type Plan = ReturnType<typeof plan>;

function Rotating({ rot, p, rail }: { rot: Rotation; p: Plan; rail: boolean }) {
  const { steps, at, chapters } = p;
  // Reduced motion: the first prompt's redacted version, ready to send.
  const seq = useSequence(steps, 4);
  const { act, local } = at[Math.min(seq.step, at.length - 1)];
  return (
    <div ref={seq.ref}>
      <ScaledFrame width={W} height={H}>
        <RotationScreen rot={rot} act={act} local={local} />
      </ScaledFrame>
      {rail ? <ChapterRail chapters={chapters} steps={steps} seq={seq} accent="#1A5FB4" /> : null}
    </div>
  );
}

/** In the browser: ChatGPT in Chrome, the extension. */
export function RedactionSequence({ rail = true }: { rail?: boolean }) {
  return <Rotating rot={BROWSER} p={BROWSER_PLAN} rail={rail} />;
}

/** In desktop apps: the ChatGPT and Claude apps on a Mac, Desktop Guard. */
export function DesktopRedactionSequence({ rail = true }: { rail?: boolean }) {
  return <Rotating rot={DESKTOP} p={DESKTOP_PLAN} rail={rail} />;
}

// Sequence: Live Evidence's Today tab goes from "Needs attention" to "All clear".
// The screens, copy and colours follow the shipped TodayView, StepDrawer and the
// AI systems "Rate it" flow (frontend-mui/src/pages/live-evidence). The org and
// numbers are illustrative, shaped like the app's own dev fixtures.
import { useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChapterRail,
  DesktopWindow,
  Pointer,
  ScaledFrame,
  useAnchor,
  useSequence,
  type SeqStep,
} from "../kit";
import {
  Arrow,
  BackIcon,
  ClockIcon,
  MARK,
  Masthead,
  Receipt,
  SignalCard,
  STATE,
  StatusPill,
  type LightKey,
  type TabKey,
} from "./parts";

const W = 1280;
const H = 860;

const CHAPTERS = [
  "The checkpoint shows two things to review",
  "Sign off evidence that's already on file",
  "Rate the AI tools found on staff devices",
  "All clear, with receipts on file",
];

// step → what's on screen
const STEPS: SeqStep[] = [
  { ms: 3200, chapter: 0 }, // 0 amber, overview
  { ms: 1300, chapter: 0 }, // 1 pointer to "Sign them off"
  { ms: 2600, chapter: 1 }, // 2 drawer open, pointer to "Confirm and file it"
  { ms: 2200, chapter: 1 }, // 3 filed: stamp ON FILE, toast
  { ms: 1500, chapter: 2 }, // 4 one thing left, pointer to "Rate them"
  { ms: 1300, chapter: 2 }, // 5 rate dialog, q1 answered
  { ms: 1100, chapter: 2 }, // 6 q2 answered
  { ms: 1700, chapter: 2 }, // 7 q3 answered, result
  { ms: 4600, chapter: 3 }, // 8 green
];

const WEEKLY = [26, 24, 22, 21, 19, 18, 17, 17, 16, 15, 14, 13, 11];

function useClock() {
  return useMemo(() => {
    const now = new Date();
    const today = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    const time = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    const annex = new Date("2027-12-02T00:00:00Z");
    const days = Math.max(1, Math.round((annex.getTime() - now.getTime()) / 86_400_000));
    return { today, time, days };
  }, []);
}

function TimeChip({ text }: { text: string }) {
  return <span className="time"><ClockIcon />{text}</span>;
}

interface Item {
  key: string;
  tag: string;
  time: string;
  title: string;
  detail: string;
  action: string;
}

const RATE: Item = {
  key: "rate",
  tag: "Found, not declared",
  time: "About a minute each",
  title: "Rate 2 AI tools nobody has rated yet",
  detail: "Three questions each. It records how the tool is used and how risky that is.",
  action: "Rate them",
};
const SIGN: Item = {
  key: "sign",
  tag: "Evidence on file",
  time: "A minute or two each",
  title: "Sign off 3 steps across EU AI Act and GDPR",
  detail: "The evidence is already on file. Read it and confirm.",
  action: "Sign them off",
};

const QUIZ = [
  { q: "What does your team mostly use it for?", options: ["Writing, research or notes", "Talking to customers or candidates", "Deciding about people, like hiring or pay"] },
  { q: "Does anyone outside the company see what it makes?", options: ["No, it stays inside", "Yes, they see or hear it directly"] },
  { q: "Does a person check its work before it is used?", options: ["Always", "Sometimes", "Rarely"] },
];

export function LiveEvidenceCheckpointScreen({ step, pointer = true, onTab }: { step: number; pointer?: boolean; onTab?: (t: TabKey) => void }) {
  const { today, time, days } = useClock();
  const rootRef = useRef<HTMLDivElement>(null);
  const signBtn = useRef<HTMLSpanElement>(null);
  const rateBtn = useRef<HTMLSpanElement>(null);
  const fileBtn = useRef<HTMLSpanElement>(null);

  const drawer = step === 2 || step === 3;
  const filed = step >= 3;
  const rating = step >= 5 && step <= 7;
  const green = step >= 8;
  const items: Item[] = green ? [] : filed ? [RATE] : [RATE, SIGN];
  const light: LightKey = green ? "green" : "amber";
  const open = items.length;
  const euDone = filed ? 7 : 6;

  const target =
    step === 1 ? signBtn : step === 2 ? fileBtn : step === 4 ? rateBtn : null;
  const pos = useAnchor(rootRef, target, [step]);

  const headline = green ? "Nothing needs you." : open === 2 ? "Two things to review." : "One thing to review.";
  const lead = green
    ? "Everything is on file and up to date. Evidence is checked through the day, and this page tells you the moment that changes."
    : `Nothing is urgent. ${euDone === 7 ? "Seven" : "Six"} EU AI Act steps are already done.`;

  return (
    <div ref={rootRef} className="le-root" style={{ width: W, height: H - 36 }}>
      <Masthead tab="today" badges={green ? { roadmap: 3 } : { roadmap: 4, systems: 2 }} onTab={onTab}>
        <div className="hero">
          <div className="txt">
            <span className="micro">{today} · Acme Corp</span>
            <StatusPill light={light} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.h1 key={headline} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}>
                {headline}
              </motion.h1>
            </AnimatePresence>
            <p>{lead}</p>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              {green ? (
                <span className="btn lg">See your evidence<Arrow /></span>
              ) : (
                <span className="btn acc lg">Start: {items[0].title}<Arrow /></span>
              )}
              <span className="btn ghost lg">Share proof</span>
            </div>
            <div className="tiles">
              <span className="tile"><span className="micro">EU AI Act</span><b>{euDone} of 10 steps done</b></span>
              <span className="tile"><span className="micro">Annex III high-risk duties</span><b>2 Dec 2027 · {days} days away</b></span>
              <span className="tile"><span className="micro">Kept safe</span><b>233 stopped in 90 days</b></span>
            </div>
          </div>
          <SignalCard light={light} open={open} checkedAt={time} />
        </div>
      </Masthead>

      <main className="wrap">
        <div className="cols">
          <section className="stack" style={{ flex: "3 1 560px" }}>
            <h2 className="micro">{open ? `Quick wins · ${open}` : "Nothing needs you"}</h2>
            <AnimatePresence initial={false}>
              {items.map((it, i) => (
                <motion.article
                  key={it.key}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 40, transition: { duration: 0.3 } }}
                  className="card pad"
                  style={{ display: "flex", gap: 20, alignItems: "flex-start" }}
                >
                  <span className="num">{i + 1}</span>
                  <div className="stack" style={{ gap: 10, flex: 1 }}>
                    <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className="tag amber">{it.tag}</span>
                      <TimeChip text={it.time} />
                    </span>
                    <h3 className="h2" style={{ fontSize: 23 }}>{it.title}</h3>
                    <p className="body">{it.detail}</p>
                    <div>
                      <span
                        ref={it.key === "sign" ? signBtn : rateBtn}
                        className={`btn${(step === 1 && it.key === "sign") || (step === 4 && it.key === "rate") ? " press" : ""}`}
                      >
                        {it.action}<Arrow />
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
              {green ? (
                <motion.div key="clear" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card pad">
                  <div className="note" style={{ display: "flex", gap: 14, alignItems: "flex-start", background: "var(--wash2)", borderRadius: 18, padding: "20px 22px" }}>
                    <img src={MARK} alt="" style={{ width: 28, height: 28 }} />
                    <span className="stack" style={{ gap: 4 }}>
                      <b>All clear.</b>
                      <span className="body">Every tool is rated and every step that needed you is done. Evidence is still checked through the day, and this page will tell you the moment that changes.</span>
                    </span>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </section>

          <aside className="stack" style={{ flex: "2 1 340px", gap: 26 }}>
            <div className="stack" style={{ gap: 4 }}>
              <h2 className="micro">On file · {filed ? 4 : 3} receipts</h2>
              <p className="sub">Proof already on file. Each receipt shows the live evidence behind one step.</p>
            </div>
            <AnimatePresence initial={false}>
              {filed ? (
                <motion.div key="new" initial={{ opacity: 0, y: -20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.45 }}>
                  <Receipt index={1} refText="EU AI Act · Art. 26(2)" title="Name who oversees your high-risk uses"
                    rows={[{ label: "People synced from your directory", value: "84" }, { label: "Overrides logged", value: "17" }]}
                    state="backed" stamp="on_file" when={`refreshed ${time}`} />
                </motion.div>
              ) : null}
              <motion.div key="r1" layout>
                <Receipt index={0} refText="EU AI Act · Art. 26(5)" title="Monitor how your AI is used"
                  rows={[
                    { label: "Prompts and files checked", value: "18,412" },
                    { label: "Stopped or flagged", value: "233" },
                    { label: "Staff with a live client", value: "79 of 84" },
                  ]}
                  state="proven" stamp="on_file" when={`refreshed ${time}`} />
              </motion.div>
            </AnimatePresence>
          </aside>
        </div>

        <section className="band">
          <div className="stack" style={{ flex: "1 1 340px", gap: 12 }}>
            <h2 className="micro">Kept safe · last 90 days</h2>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
              <span className="big">233</span>
              <span style={{ fontSize: 17, lineHeight: 1.45, maxWidth: "15em", paddingBottom: 6 }}>
                times sensitive data was stopped before it reached an AI tool
              </span>
            </div>
          </div>
          <div style={{ flex: "1 1 360px" }}>
            <div className="bars">{WEEKLY.map((v, i) => <i key={i} style={{ height: `${(v / 26) * 100}%` }} />)}</div>
          </div>
        </section>
      </main>

      {/* Step drawer (StepDrawer.tsx) */}
      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div key="scrim" className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.aside
              key="panel"
              className="panel"
              initial={{ x: 520 }}
              animate={{ x: 0 }}
              exit={{ x: 520 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              <span className="close"><BackIcon />Close</span>
              <span style={{ display: "flex", gap: "8px 12px", flexWrap: "wrap", alignItems: "center" }}>
                <span className="ref">EU AI Act · Art. 26(2)</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: STATE[filed ? "backed" : "signoff"].tone }}>
                  <span className="dot" style={{ background: STATE[filed ? "backed" : "signoff"].dot }} />
                  {STATE[filed ? "backed" : "signoff"].label}
                </span>
              </span>
              <h2 className="h2" style={{ fontSize: 30, lineHeight: 1.15 }}>Name who oversees your high-risk uses</h2>
              <div className="stack" style={{ gap: 4 }}>
                <span className="micro">In plain words</span>
                <p className="body">A named, trained person must be able to question and overrule what the AI suggests.</p>
              </div>
              <div className="stack" style={{ gap: 4 }}>
                <span className="micro">What the live evidence shows</span>
                <p className="body">Your people come from your directory, and every override of a block is logged with who, when and why.</p>
              </div>
              <Receipt refText="EU AI Act · Art. 26(2)" title="Name who oversees your high-risk uses"
                rows={[{ label: "People synced from your directory", value: "84" }, { label: "Overrides logged", value: "17" }]}
                state={filed ? "backed" : "signoff"} stamp={filed ? "on_file" : "sign_off"} when={`refreshed ${time}`}
                stampStyle={filed ? { animation: "stamp-slam .45s cubic-bezier(.2,.9,.3,1.2) both" } : undefined} />
              <div className="card pad-s stack" style={{ gap: 10, marginTop: 6 }}>
                <span className="body" style={{ fontSize: 14 }}>The evidence is on file. Read it, then confirm it to keep the receipt.</span>
                <span>
                  <span ref={fileBtn} className={`btn${step === 2 ? "" : ""}${filed ? " press" : ""}`}>
                    {filed ? "Filed" : "Confirm and file it"}<Arrow />
                  </span>
                </span>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* AI systems: Rate it (three questions) */}
      <AnimatePresence>
        {rating ? (
          <>
            <motion.div key="scrim2" className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div
              key="rate"
              className="card"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16 }}
              style={{ position: "absolute", left: "50%", top: 70, width: 560, marginLeft: -280, zIndex: 30, padding: 28, display: "flex", flexDirection: "column", gap: 16, borderRadius: 22 }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="logo" style={{ width: 40, height: 40, borderRadius: 10, fontSize: 17 }}>D</span>
                <span className="stack" style={{ gap: 0 }}>
                  <b style={{ fontSize: 18 }}>Rate DeepSeek</b>
                  <span className="sub">1 of 2 · found on 6 devices · not declared</span>
                </span>
                <span style={{ marginLeft: "auto" }}><TimeChip text="About a minute" /></span>
              </span>
              {QUIZ.map((qq, qi) => {
                const answered = step - 5 >= qi;
                const pick = [0, 0, 0][qi];
                return (
                  <div key={qq.q} className="stack" style={{ gap: 8, opacity: step - 5 >= qi - 1 ? 1 : 0.4 }}>
                    <b style={{ fontSize: 14.5 }}>{qi + 1}. {qq.q}</b>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {qq.options.slice(0, qi === 0 ? 3 : qq.options.length).map((o, oi) => (
                        <span key={o} className={`opt${answered && oi === pick ? " on" : ""}`}
                          style={{ width: "auto", minHeight: 38, fontSize: 13.5, padding: "6px 12px" }}>{o}</span>
                      ))}
                    </div>
                  </div>
                );
              })}
              {step === 7 ? (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14, background: "var(--t-green)" }}>
                  <span className="tag green">Minimal</span>
                  <span className="body" style={{ fontSize: 14 }}>No special duties, data rules still apply. Saved to your AI register.</span>
                </motion.div>
              ) : null}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {step === 3 ? (
          <motion.div key="toast" className="toast" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            Filed. Receipt kept on file.
          </motion.div>
        ) : step === 8 ? (
          <motion.div key="toast2" className="toast" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.6 }}>
            Both tools rated. Your AI register is complete.
          </motion.div>
        ) : null}
      </AnimatePresence>

      {pointer ? <Pointer x={pos?.x ?? 900} y={pos?.y ?? 560} visible={!!pos} down={step === 3} /> : null}
    </div>
  );
}

export function LiveEvidenceCheckpointSequence({ rail = true }: { rail?: boolean }) {
  const seq = useSequence(STEPS, 8);
  return (
    <div ref={seq.ref}>
      <ScaledFrame width={W} height={H}>
        <DesktopWindow title="Whiteout AI — Live Evidence">
          <LiveEvidenceCheckpointScreen step={seq.step} pointer={!seq.reduce} />
        </DesktopWindow>
      </ScaledFrame>
      {rail ? <ChapterRail chapters={CHAPTERS} steps={STEPS} seq={seq} accent="#C98A00" /> : null}
    </div>
  );
}

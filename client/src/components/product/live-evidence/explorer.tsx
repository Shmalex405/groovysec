// An explorable Live Evidence: the masthead tabs work. Journey (framework cards
// with mini blooms) → a framework's bloom and steps → AI systems (the register)
// → Kept safe → Share proof. Copy and layout follow the shipped views
// (RoadmapView, FrameworkView, SystemsView, ActivityViews, ProofView); numbers
// follow the app's dev fixtures. It cycles on its own until someone clicks.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { DesktopWindow, ScaledFrame } from "../kit";
import { LiveEvidenceCheckpointScreen } from "./checkpoint-sequence";
import {
  Arrow,
  BackIcon,
  Bloom,
  Masthead,
  MiniBloom,
  STATE,
  type LeState,
  type Spoke,
  type TabKey,
} from "./parts";

const W = 1280;
const H = 860;

const EU: (Spoke & { title: string })[] = [
  { id: "Art. 4", state: "backed", title: "Get your team trained on AI" },
  { id: "Art. 5", state: "backed", title: "Check you are not using AI in banned ways" },
  { id: "Art. 26(1)", state: "yours", title: "File each provider’s instructions for use" },
  { id: "Art. 26(2)", state: "signoff", title: "Name who oversees your high-risk uses" },
  { id: "Art. 26(4)", state: "backed", title: "Control what data goes into AI" },
  { id: "Art. 26(5)", state: "proven", title: "Monitor how your AI is used" },
  { id: "Art. 26(6)", state: "backed", title: "Keep your AI logs for six months" },
  { id: "Art. 26(7)", state: "in_progress", title: "Tell your team before AI is used at work" },
  { id: "Art. 27", state: "todo", title: "Do an impact assessment where it is needed" },
  { id: "Art. 50", state: "todo", title: "Tell people when they are dealing with AI" },
];
const GDPR: Spoke[] = [
  { id: "5(1)(c)", state: "proven" }, { id: "5(1)(f)", state: "proven" }, { id: "25", state: "backed" },
  { id: "28", state: "signoff" }, { id: "30", state: "signoff" }, { id: "32", state: "proven" },
  { id: "33", state: "backed" }, { id: "35", state: "todo" }, { id: "44", state: "missing" },
];
const ISO: Spoke[] = Array.from({ length: 18 }, (_, i) => ({
  id: `ISO-${i}`,
  state: (i < 5 ? "backed" : i < 7 ? "proven" : i < 9 ? "yours" : i < 11 ? "in_progress" : i === 11 ? "signoff" : "todo") as LeState,
}));

function counts(list: Spoke[]) {
  const done = list.filter((s) => STATE[s.state].done).length;
  const sign = list.filter((s) => s.state === "signoff").length;
  return { done, sign, rest: list.length - done - sign, total: list.length };
}

function Hero({ eyebrow, title, lead, back, extra }: { eyebrow: string; title: ReactNode; lead?: string; back?: string; extra?: ReactNode }) {
  return (
    <div className="hero">
      <div className="txt">
        {back ? <span className="crumb" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 700, alignSelf: "flex-start", border: "1px solid var(--line2)", borderRadius: 999, padding: "6px 14px 6px 10px", background: "#fff" }}><BackIcon />{back}</span> : null}
        <span className="micro">{eyebrow}</span>
        <h1>{title}</h1>
        {lead ? <p>{lead}</p> : null}
        {extra}
      </div>
    </div>
  );
}

function FwCard({ name, who, list, next, onOpen, draft = true }: { name: string; who: string; list: Spoke[]; next: string; onOpen?: () => void; draft?: boolean }) {
  const c = counts(list);
  return (
    <button type="button" onClick={onOpen} className="card fwc" style={{ textAlign: "left", cursor: onOpen ? "pointer" : "default", transition: "transform .14s, box-shadow .14s" }}>
      <span className="fwc-top">
        <MiniBloom list={list} />
        <span className="stack" style={{ gap: 4, minWidth: 0 }}>
          <span className="fwc-name">{name}</span>
          <span className="sub">{who}</span>
          {draft ? <span className="tag" style={{ marginTop: 2 }}>Mapping in review</span> : null}
        </span>
      </span>
      <span className="fwc-counts">
        <span className="fwc-chip" style={{ background: "var(--t-green)" }}><b>{c.done}</b><span style={{ color: "#1f5f24" }}>done, on file</span></span>
        <span className="fwc-chip" style={{ background: "var(--t-amber)" }}><b>{c.sign}</b><span style={{ color: "var(--amber2)" }}>need sign-off</span></span>
        <span className="fwc-chip" style={{ background: "var(--t-grey)" }}><b>{c.rest}</b><span style={{ color: "var(--mute)" }}>still to do</span></span>
      </span>
      <span className="fwc-next"><b>Next:</b> {next}</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--blue)", fontWeight: 700, fontSize: 14 }}>Open all {c.total} steps<Arrow /></span>
    </button>
  );
}

function JourneyScreen({ onOpen }: { onOpen: () => void }) {
  return {
    hero: (
      <Hero eyebrow="Your AI compliance journey · 3 frameworks" title={<>Everything asked of you,<br />one step at a time.</>}
        lead="Where live evidence exists, it is filed for you. Where a step needs you, it says exactly what to do." />
    ),
    main: (
      <main className="wrap" style={{ paddingTop: 0 }}>
        <section className="stack">
          <h2 className="micro">Your frameworks · pick one to see every step</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 16 }}>
            <FwCard name="EU AI Act — deployer obligations" who="For businesses that use AI at work." list={EU} next="Name who oversees your high-risk uses" onOpen={onOpen} />
            <FwCard name="GDPR (AI use)" who="How personal data is handled when your team uses AI." list={GDPR} next="Use AI vendors you have an agreement with" />
            <FwCard name="ISO/IEC 42001" who="The management standard for AI. Useful when a large client asks for it." list={ISO} next="Set out who is responsible for AI" />
          </div>
        </section>
      </main>
    ),
  };
}

function FrameworkScreen() {
  const c = counts(EU);
  const cnt = (k: LeState) => EU.filter((s) => s.state === k).length;
  const order: LeState[] = ["proven", "backed", "yours", "signoff", "partial", "in_progress", "todo", "missing"];
  return {
    hero: (
      <Hero eyebrow="EU AI Act — deployer obligations" back="All frameworks"
        title={<>{c.done} steps behind you.<br /><em style={{ fontStyle: "normal", color: "#5d6d85" }}>{c.total - c.done} to go.</em></>}
        lead="For businesses that use AI at work." />
    ),
    main: (
      <main className="wrap" style={{ paddingTop: 0, gap: 20 }}>
        <section className="card" style={{ padding: 28, display: "flex", gap: "24px 44px", alignItems: "center" }}>
          <span style={{ flex: "0 0 270px" }}><Bloom list={EU} /></span>
          <div className="stack" style={{ flex: 1, gap: 12 }}>
            <span className="micro">Regulation (EU) 2024/1689</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 20px", fontSize: 14 }}>
              {order.filter((k) => cnt(k)).map((k) => (
                <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span className="sdot" style={{ width: 18, height: 18, background: STATE[k].dot, border: `2px solid ${STATE[k].border}` }} />
                  {cnt(k)} {STATE[k].label.toLowerCase()}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, paddingTop: 4 }}>
              <span className="btn">Make an evidence pack</span>
              <span className="btn ghost">Open in Compliance Evidence</span>
            </div>
          </div>
        </section>
        <section className="stack" style={{ gap: 8 }}>
          <h2 className="micro">10 steps · pick one for the detail</h2>
          {EU.slice(2, 7).map((s) => (
            <span key={s.id} className="steprow">
              <span className="sdot" style={{ background: STATE[s.state].dot, border: `2px solid ${STATE[s.state].border}` }} />
              <span className="id">{s.id}</span>
              <span className="nm">{s.title}</span>
              <span className="stl" style={{ color: STATE[s.state].tone }}>{STATE[s.state].label}</span>
            </span>
          ))}
        </section>
      </main>
    ),
  };
}

type Tier = "unassessed" | "high" | "limited" | "minimal";
const TIER: Record<Tier, { label: string; tag: string; dot: string; duty: string }> = {
  unassessed: { label: "To rate", tag: "", dot: "#8fa3bd", duty: "Rate it to see its EU AI Act steps" },
  high: { label: "High risk", tag: "red", dot: "#d92d20", duty: "EU AI Act: 5 steps per tool" },
  limited: { label: "Transparency", tag: "amber", dot: "#f5a000", duty: "EU AI Act: 1 step per tool" },
  minimal: { label: "Minimal", tag: "green", dot: "#1b8f42", duty: "No EU AI Act steps" },
};
const TOOLS: { tool: string; provider: string; tier: Tier; use: string | null; people: number; prompts: string; stopped: string }[] = [
  { tool: "Perplexity", provider: "Perplexity", tier: "unassessed", use: null, people: 8, prompts: "310", stopped: "2" },
  { tool: "DeepSeek", provider: "DeepSeek", tier: "unassessed", use: null, people: 6, prompts: "—", stopped: "—" },
  { tool: "ChatGPT", provider: "OpenAI", tier: "high", use: "Deciding about people, like hiring or pay", people: 61, prompts: "9,120", stopped: "121" },
  { tool: "Microsoft 365 Copilot", provider: "Microsoft", tier: "limited", use: "Talking to customers or candidates", people: 40, prompts: "4,082", stopped: "48" },
  { tool: "Claude", provider: "Anthropic", tier: "minimal", use: "Writing, research or notes", people: 33, prompts: "5,210", stopped: "64" },
];

function SystemsScreen() {
  return {
    hero: (
      <Hero eyebrow="AI systems" title="The AI your team really uses."
        lead="5 AI tools turned up on staff devices. 3 are rated and 2 still need a rating." />
    ),
    main: (
      <main className="wrap" style={{ paddingTop: 0 }}>
        <section className="card" style={{ overflow: "hidden" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "22px 24px 16px" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <h2 className="h2">Your AI register</h2>
              <span className="sub">3 rated · 2 to rate · Most people first</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[["All", 5, true], ["To rate", 2], ["High risk", 1], ["Transparency", 1], ["Minimal", 1]].map(([l, n, on]) => (
                <span key={l as string} className={`chip${on ? " on" : ""}`}>{l}<span className="n">{n}</span></span>
              ))}
            </div>
          </div>
          <div className="reg-head"><span>Tool</span><span>Used for</span><span>People</span><span className="r">Prompts · 90 days</span><span className="r">Stopped</span><span /></div>
          {(["unassessed", "high", "limited", "minimal"] as Tier[]).map((tier) => {
            const rows = TOOLS.filter((t) => t.tier === tier);
            return (
              <div key={tier}>
                <div className="reg-grp">
                  <span className="dot" style={{ width: 12, height: 12, background: TIER[tier].dot }} />
                  <span className="h3">{TIER[tier].label}</span>
                  <span className="n">{rows.length}</span>
                  <span className="steps">{TIER[tier].duty}</span>
                </div>
                {rows.map((r) => (
                  <div key={r.tool} className="reg-row">
                    <span className="c-name">
                      <span className="logo" style={{ width: 36, height: 36, borderRadius: 10, fontSize: 15 }}>{r.tool[0]}</span>
                      <span className="stack" style={{ gap: 0 }}>
                        <span className="name">{r.tool}</span>
                        <span className="prov">{r.provider}</span>
                      </span>
                    </span>
                    <span className={`c-use${r.use ? "" : " muted"}`}>{r.use ?? "Not rated yet"}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14 }}>
                      <span className="pbar"><i style={{ width: `${(r.people / 84) * 100}%` }} /></span>{r.people}
                    </span>
                    <span className="r mono" style={{ fontSize: 13.5 }}>{r.prompts}</span>
                    <span className="r mono" style={{ fontSize: 13.5 }}>{r.stopped}</span>
                    <span style={{ display: "flex", justifyContent: "flex-end" }}>
                      {tier === "unassessed" ? <span className="btn sm">Rate</span> : <span className="btn ghost sm">Open</span>}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </section>
      </main>
    ),
  };
}

const WEEKLY = [26, 24, 22, 21, 19, 18, 17, 17, 16, 15, 14, 13, 11];

function Bars({ rows, colour }: { rows: [string, number][]; colour: string }) {
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <div className="stack" style={{ gap: 10 }}>
      {rows.map(([l, v]) => (
        <span key={l} style={{ display: "grid", gridTemplateColumns: "160px 1fr 48px", alignItems: "center", gap: 12, fontSize: 14 }}>
          <span>{l}</span>
          <span style={{ height: 12, borderRadius: 6, background: "#e6edf6", overflow: "hidden" }}><i style={{ display: "block", height: "100%", width: `${(v / max) * 100}%`, background: colour, borderRadius: 6 }} /></span>
          <b className="mono" style={{ textAlign: "right", fontSize: 13.5 }}>{v}</b>
        </span>
      ))}
    </div>
  );
}

function KeptSafeScreen() {
  return {
    hero: (
      <Hero eyebrow="Last 90 days · counts only" title={<>Your team used AI<br />18,412 times.</>} lead="Here is what was caught on the way out." />
    ),
    main: (
      <main className="wrap" style={{ paddingTop: 0, gap: 20 }}>
        <section className="band" style={{ alignItems: "center", padding: 28 }}>
          <div className="stack" style={{ flex: "1 1 300px", gap: 10 }}>
            <h2 className="micro">Stopped before it left</h2>
            <span className="big" style={{ fontSize: 96 }}>233</span>
            <span style={{ fontSize: 17, lineHeight: 1.5, maxWidth: "20em" }}>times sensitive data was stopped before it reached an AI tool.</span>
          </div>
          <div style={{ flex: "1 1 420px" }}>
            <div className="bars">{WEEKLY.map((v, i) => <i key={i} style={{ height: `${(v / 26) * 100}%` }} />)}</div>
            <span className="sub" style={{ display: "block", marginTop: 8, fontSize: 12.5 }}>Stopped per week</span>
          </div>
        </section>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <section className="card pad stack">
            <h2 className="h2">What was caught</h2>
            <Bars rows={[["Personal data (PII)", 96], ["Confidential", 61], ["Finance", 44], ["Source code", 32]]} colour="var(--orange)" />
          </section>
          <section className="card pad stack">
            <h2 className="h2">Where it happened</h2>
            <Bars rows={[["ChatGPT", 121], ["Claude", 64], ["Microsoft 365 Copilot", 48]]} colour="var(--sky)" />
          </section>
        </div>
      </main>
    ),
  };
}

function ProofScreen() {
  const month = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" }).toUpperCase();
  return {
    hero: (
      <Hero eyebrow="For your board, your clients and your insurer" title={<>Show your work,<br />without the homework.</>}
        lead="When someone asks how you use AI, you should not have to dig. Everything here is written from the evidence already on file." />
    ),
    main: (
      <main className="wrap" style={{ paddingTop: 0 }}>
        <div className="cols">
          <section className="stack" style={{ flex: "3 1 480px" }}>
            <h2 className="micro">One page for your board or a client</h2>
            <div className="sheet">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 4 }}>
                <b style={{ fontSize: 16 }}>Acme Corp</b>
                <span className="mono" style={{ fontSize: 12, color: "var(--mute)" }}>AI SUMMARY · {month}</span>
              </div>
              <h2 className="h2" style={{ fontSize: 26 }}>How we use AI, and how we keep it safe</h2>
              <p className="body">Acme Corp tracks its AI use against EU AI Act — deployer obligations and GDPR (AI use).</p>
              <p className="body">AI use is monitored for 79 of 84 active staff (last 7 days).</p>
              <p className="body">In the last 90 days, 18,412 AI prompts were checked against data rules, and 233 were stopped.</p>
              <p className="body">The AI register lists 5 AI tools found on staff devices; 3 are rated by risk.</p>
              <p className="sub">Figures come from live checks of AI use on our devices, provided by Groovy Security.</p>
            </div>
            <div><span className="btn">Copy the summary</span></div>
          </section>
          <section className="stack" style={{ flex: "2 1 340px" }}>
            <h2 className="micro">Evidence packs</h2>
            <div className="card pad stack" style={{ gap: 12 }}>
              <span style={{ display: "flex", justifyContent: "space-between" }}><b>EU AI Act · Q4 pack</b><span className="tag green">Ready</span></span>
              <span className="sub">3 packs completed · next scheduled run 1 Jan</span>
              <span className="btn ghost sm" style={{ alignSelf: "flex-start" }}>Download</span>
            </div>
            <div className="card pad stack" style={{ gap: 10 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="logo" style={{ width: 32, height: 32, fontSize: 14 }}>V</span>
                <span className="stack" style={{ gap: 0 }}><b>Vanta</b><span className="sub" style={{ fontSize: 13 }}>Last push succeeded today</span></span>
                <span className="tag green" style={{ marginLeft: "auto", alignSelf: "center" }}>Connected</span>
              </span>
              <span className="sub" style={{ fontSize: 13 }}>The same controls and evidence, pushed to the tool your auditor already uses.</span>
            </div>
          </section>
        </div>
      </main>
    ),
  };
}


function TeamScreen() {
  const history = Array.from({ length: 30 }, (_, i) => 88 + i * 0.2 + Math.sin(i / 2) * 0.6);
  const max = 100;
  const min = 80;
  const pts = history.map((v, i) => `${i ? "L" : "M"}${(i / 29) * 600} ${120 - ((v - min) / (max - min)) * 120}`).join(" ");
  return {
    hero: (
      <Hero eyebrow="84 active people · last 7 days" title={<>Is everyone<br />covered?</>}
        lead="Counts for the whole organization, never the names of people whose prompts were checked." />
    ),
    main: (
      <main className="wrap" style={{ paddingTop: 0, gap: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 16 }}>
          <div className="card stat"><b>79<small> of 84</small></b><span>people have protection running</span></div>
          <div className="card stat"><b>163</b><span>Desktop Guard, browser and code editor clients reporting</span></div>
          <div className="card stat"><b>84</b><span>devices managed through your MDM</span></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>
          <section className="card pad stack">
            <h2 className="h2">Coverage, day by day</h2>
            <p className="sub">Share of your people with protection running, day by day.</p>
            <svg viewBox="0 0 600 130" style={{ width: "100%", height: 150 }}>
              <path d={`${pts} L600 130 L0 130 Z`} fill="rgba(33,150,243,.12)" />
              <path d={pts} fill="none" stroke="#2196f3" strokeWidth="2.5" />
            </svg>
          </section>
          <section className="card pad stack">
            <h2 className="h2">Protection slips</h2>
            <p className="sub">Last 90 days.</p>
            {[["Protection switched off", "3", "all 3 back on"], ["Tamper attempts", "1", "repaired"], ["Checks that could not finish", "2", "both recovered"]].map(([l, v, n]) => (
              <span key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px dashed var(--line2)", padding: "8px 0" }}>
                <span>{l}<span className="sub" style={{ display: "block", fontSize: 12.5 }}>{n}</span></span>
                <b className="mono">{v}</b>
              </span>
            ))}
          </section>
        </div>
      </main>
    ),
  };
}

function ReachScreen() {
  return {
    hero: (
      <Hero eyebrow="2 work apps connected · last 90 days" title={<>What AI can reach,<br />and what it can do.</>}
        lead="Some AI tools can open your files and act for you. Here is where that is switched on, and every time a risky action waited for a person." />
    ),
    main: (
      <main className="wrap" style={{ paddingTop: 0, gap: 20 }}>
        <section className="band" style={{ padding: 28 }}>
          <div className="stack" style={{ flex: "1 1 300px", gap: 10 }}>
            <h2 className="micro">Paused for a person</h2>
            <span className="big" style={{ fontSize: 96 }}>41</span>
            <span style={{ fontSize: 17, lineHeight: 1.5, maxWidth: "22em" }}>times an AI agent was about to do something risky and waited for a person to say yes or no.</span>
          </div>
          <div className="stack" style={{ flex: "1 1 380px", gap: 10 }}>
            <h3 className="micro">What the agent was about to do</h3>
            {[["Send something outside the company", 18], ["Delete or overwrite", 12], ["Move money", 4]].map(([l, v]) => (
              <span key={l as string} style={{ display: "grid", gridTemplateColumns: "1fr 160px 36px", gap: 12, alignItems: "center", fontSize: 14.5 }}>
                <span>{l}</span>
                <span style={{ height: 12, borderRadius: 6, background: "rgba(255,255,255,.7)", overflow: "hidden" }}><i style={{ display: "block", height: "100%", width: `${((v as number) / 18) * 100}%`, background: "var(--sky)" }} /></span>
                <b className="mono" style={{ textAlign: "right" }}>{v}</b>
              </span>
            ))}
            <span className="sub" style={{ paddingTop: 6 }}>33 approved · 5 denied · 3 timed out · a typical answer in 4 minutes</span>
          </div>
        </section>
        <section className="card pad stack">
          <h2 className="h2">Work apps AI is connected to</h2>
          {[["Google Drive", "412 looked up", "9 withheld", "no changes"], ["Jira", "210 looked up", "2 withheld", "34 changed · 3 held · 1 stopped"]].map(([a, b, c, d]) => (
            <span key={a} className="row" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1.6fr", gap: 12, padding: "10px 2px", borderBottom: "1px dashed var(--line2)", fontSize: 14.5 }}>
              <b>{a}</b><span>{b}</span><span>{c}</span><span>{d}</span>
            </span>
          ))}
        </section>
      </main>
    ),
  };
}

type View = "today" | "roadmap" | "framework" | "systems" | "kept-safe" | "team" | "reach" | "proof";
const CYCLE: View[] = ["today", "roadmap", "framework", "systems", "kept-safe", "team", "reach", "proof"];
const TAB_OF: Record<View, TabKey> = { today: "today", roadmap: "roadmap", framework: "roadmap", systems: "systems", "kept-safe": "kept-safe", team: "team", reach: "reach", proof: "proof" };

export function LiveEvidenceExplorer({ start = "today" }: { start?: "today" | "roadmap" | "framework" | "systems" | "kept-safe" | "team" | "reach" | "proof" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [view, setView] = useState<View>(() => {
    const q = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("le") : null;
    return q && (CYCLE as string[]).includes(q) ? (q as View) : start;
  });
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!inView || reduce || touched) return;
    const t = window.setTimeout(() => setView((v) => CYCLE[(CYCLE.indexOf(v) + 1) % CYCLE.length]), view === "today" || view === "proof" ? 7000 : 5000);
    return () => window.clearTimeout(t);
  }, [view, inView, reduce, touched]);

  const go = (t: TabKey) => {
    setTouched(true);
    const v: View = t === "reports" ? "proof" : (t as View);
    setView(v);
  };

  const body =
    view === "roadmap" ? JourneyScreen({ onOpen: () => { setTouched(true); setView("framework"); } })
      : view === "framework" ? FrameworkScreen()
        : view === "systems" ? SystemsScreen()
          : view === "kept-safe" ? KeptSafeScreen()
            : view === "team" ? TeamScreen()
              : view === "reach" ? ReachScreen()
                : view === "proof" ? ProofScreen() : null;

  return (
    <div ref={ref}>
      <ScaledFrame width={W} height={H}>
        <DesktopWindow title="Whiteout AI — Live Evidence">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="absolute inset-0">
              {view === "today" ? (
                <LiveEvidenceCheckpointScreen step={0} pointer={false} onTab={go} />
              ) : (
                <div className="le-root" style={{ width: W, height: H - 36 }}>
                  <Masthead tab={TAB_OF[view]} badges={{ roadmap: 4, systems: 2 }} onTab={go}>{body?.hero}</Masthead>
                  {body?.main}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </DesktopWindow>
      </ScaledFrame>
      <p className="mt-3 text-center text-xs text-[#6E7B8C]">
        {touched ? "Click the tabs to look around." : "Cycling through the tabs. Click any tab to take over."}
      </p>
    </div>
  );
}

// Live Evidence building blocks, matched to the shipped components in
// frontend-mui/src/pages/live-evidence (Signal.tsx, Bloom.tsx, Receipt.tsx,
// Shell.tsx, levels.ts, labels.ts). Same names, same colours, same copy.
import type { CSSProperties, ReactNode } from "react";
import "../live-evidence.css";

export const MARK = "/icononly_transparent_nobuffer.png";
export const CHECKPOINT_NAME = "AI Compliance Checkpoint";

export type LightKey = "green" | "amber" | "red";

export const LIGHTS: Record<LightKey, { name: string; rule: string; colour: string; ink: string; tint: string; dark: string }> = {
  red: { name: "Action required", rule: "Something urgent, or more than two things", colour: "#d92d20", ink: "#ffffff", tint: "#fde8e6", dark: "#a3261b" },
  amber: { name: "Needs attention", rule: "One or two things to review", colour: "#f5a000", ink: "#2a1a00", tint: "#fff3d6", dark: "#8a5200" },
  green: { name: "All clear", rule: "Nothing needs you", colour: "#1b8f42", ink: "#ffffff", tint: "#e2f6e8", dark: "#17723a" },
};
export const LIGHT_ORDER: LightKey[] = ["red", "amber", "green"];

export function lightLine(light: LightKey, n: number): string {
  if (light === "green") return "Nothing needs you";
  if (light === "red") return "Something needs you now";
  const words = ["No", "One", "Two"];
  return `${words[n] ?? n} thing${n === 1 ? "" : "s"} to review`;
}

export type LeState = "proven" | "backed" | "yours" | "signoff" | "partial" | "in_progress" | "todo" | "missing";

export const STATE: Record<LeState, { label: string; dot: string; border: string; tone: string; done: boolean; spoke: string }> = {
  proven: { label: "Proven automatically", dot: "#2e7d32", border: "#2e7d32", tone: "#1f5f24", done: true, spoke: "#2e7d32" },
  backed: { label: "Backed by evidence, confirmed by you", dot: "#1a5fb4", border: "#1a5fb4", tone: "#1a5fb4", done: true, spoke: "#1a5fb4" },
  yours: { label: "Done by you", dot: "#0f1b2d", border: "#0f1b2d", tone: "#0f1b2d", done: true, spoke: "#0f1b2d" },
  signoff: { label: "Evidence on file, needs your sign-off", dot: "#ffa000", border: "#a05f00", tone: "#8a5200", done: false, spoke: "#ffa000" },
  partial: { label: "Partly proven, some evidence missing", dot: "#fff3dc", border: "#a05f00", tone: "#8a5200", done: false, spoke: "#ffd48a" },
  in_progress: { label: "In progress", dot: "#e7eff9", border: "#1a5fb4", tone: "#1a5fb4", done: false, spoke: "#9cc3ef" },
  todo: { label: "Yours to do", dot: "#ffffff", border: "#8fa3bd", tone: "#51617a", done: false, spoke: "#d3dae5" },
  missing: { label: "No evidence yet", dot: "#ffffff", border: "#c62828", tone: "#a3261b", done: false, spoke: "#f2c4bf" },
};

/* ── icons (parts.tsx) ── */
export function Arrow() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
  );
}
export function ClockIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round"><circle cx="8" cy="8" r="6.2" /><path d="M8 4.8V8l2.2 1.4" /></svg>
  );
}
export function BackIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"><path d="M13 8H3M7 4L3 8l4 4" /></svg>
  );
}

/* ── Signal.tsx ── */
function vars(k: LightKey): CSSProperties {
  const L = LIGHTS[k];
  return { "--c": L.colour, "--ci": L.ink, "--ct": L.tint, "--cd": L.dark } as CSSProperties;
}

export function Lamp({ light, px = 14, on = true }: { light: LightKey; px?: number; on?: boolean }) {
  return <span className={`lamp${on ? " on" : ""}`} style={{ ...vars(light), width: px, height: px }} aria-hidden="true" />;
}

export function MiniSignal({ light, px = 10 }: { light: LightKey; px?: number }) {
  return (
    <span className="minisig" aria-hidden="true">
      {LIGHT_ORDER.map((k) => <Lamp key={k} light={k} px={px} on={k === light} />)}
    </span>
  );
}

export function StatusPill({ light }: { light: LightKey }) {
  return (
    <span className="stpill" style={vars(light)}>
      <Lamp light={light} px={14} />{`${CHECKPOINT_NAME}: ${LIGHTS[light].name}`}
    </span>
  );
}

export function SignalCard({ light, open, checkedAt }: { light: LightKey; open: number; checkedAt: string }) {
  return (
    <section className="signal">
      <div className="sig-head">
        <span className="micro">{CHECKPOINT_NAME}</span>
        <span className="sub" style={{ fontSize: 12.5 }}>Checked {checkedAt}</span>
      </div>
      <ol className="sig-rows">
        {LIGHT_ORDER.map((k) => {
          const on = k === light;
          return (
            <li key={k} className={`sig${on ? " on" : ""}`} style={vars(k)}>
              <Lamp light={k} px={on ? 48 : 36} on={on} />
              <span className="stack" style={{ gap: 2, minWidth: 0 }}>
                <b>{LIGHTS[k].name}</b>
                <span>{on ? lightLine(k, open) : LIGHTS[k].rule}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="sub" style={{ fontSize: 12.5, padding: "0 4px" }}>It changes the moment something needs you.</p>
    </section>
  );
}

/* ── Bloom.tsx ── */
const RINGS: [number, number, number, string][] = [
  [31.5, 9, 2.2, "33,150,243"],
  [23.5, 6.8, 1.7, "76,175,80"],
  [16, 5, 1.3, "255,160,0"],
];
const FAINT = "#d3dae5";
const FAINT_MISSING = "#f2c4bf";

export type Spoke = { id: string; state: LeState };

function spokeKind(s: LeState): "lit" | "dim" | "faint" | "faint_missing" {
  if (STATE[s].done) return "lit";
  if (s === "signoff" || s === "partial" || s === "in_progress") return "dim";
  if (s === "missing") return "faint_missing";
  return "faint";
}

function petalColour(kind: ReturnType<typeof spokeKind>, rgb: string): string {
  if (kind === "lit") return `rgb(${rgb})`;
  if (kind === "dim") return `rgba(${rgb},.42)`;
  if (kind === "faint_missing") return FAINT_MISSING;
  return FAINT;
}

export function Bloom({ list, labels = true }: { list: Spoke[]; labels?: boolean }) {
  const n = list.length || 1;
  const step = 360 / n;
  const done = list.filter((s) => STATE[s.state].done).length;
  return (
    <div className="bloom" role="img" aria-label={`${done} of ${list.length} steps done`}>
      {list.map((s, i) => {
        const a = +(i * step).toFixed(2);
        const kind = spokeKind(s.state);
        return (
          <span key={s.id} aria-hidden="true">
            {RINGS.map(([r, sz, b, rgb], j) => {
              const col = petalColour(kind, rgb);
              return (
                <span key={j} className="pt" style={{
                  width: `${sz}cqw`, height: `${sz}cqw`, margin: `-${sz / 2}cqw 0 0 -${sz / 2}cqw`,
                  borderTop: `${b}cqw solid ${col}`, borderLeft: `${b}cqw solid ${col}`,
                  transform: `rotate(${a}deg) translateY(-${r}cqw) rotate(45deg)`,
                }} />
              );
            })}
            {labels ? (
              <span className="bl" style={{
                color: kind === "lit" ? "#0f1b2d" : "#51617a",
                transform: `translate(-50%,-50%) rotate(${a}deg) translateY(-44cqw) rotate(${-a}deg)`,
              }}>{s.id}</span>
            ) : null}
          </span>
        );
      })}
      <span className="bc"><b>{done}</b><span style={{ color: "#51617a" }}>of {list.length}</span></span>
    </div>
  );
}

export function MiniBloom({ list, px = 112 }: { list: Spoke[]; px?: number }) {
  const n = list.length || 1;
  const R = 36;
  const sz = Math.min(15, ((2 * Math.PI * R) / n) * 0.6);
  const b = Math.max(1.8, sz * 0.28);
  const done = list.filter((s) => STATE[s.state].done).length;
  return (
    <span className="bloom mini" role="img" aria-label={`${done} of ${list.length} steps done`} style={{ width: px }}>
      {list.map((s, i) => {
        const c = STATE[s.state].spoke ?? FAINT;
        const a = ((i * 360) / n).toFixed(2);
        return (
          <span key={s.id} className="pt" aria-hidden="true" style={{
            width: `${sz.toFixed(2)}cqw`, height: `${sz.toFixed(2)}cqw`,
            margin: `-${(sz / 2).toFixed(2)}cqw 0 0 -${(sz / 2).toFixed(2)}cqw`,
            borderTop: `${b.toFixed(2)}cqw solid ${c}`, borderLeft: `${b.toFixed(2)}cqw solid ${c}`,
            transform: `rotate(${a}deg) translateY(-${R}cqw) rotate(45deg)`,
          }} />
        );
      })}
      <span className="bc"><b style={{ fontSize: "19cqw" }}>{done}</b><span style={{ color: "#51617a", fontSize: "10cqw" }}>of {list.length}</span></span>
    </span>
  );
}

export function Legend() {
  const tri = ["#2196f3", "#4caf50", "#ffa000"];
  const sq = (c: string[], op = 1) => (
    <span className="sw" aria-hidden="true" style={{ opacity: op }}>{c.map((x, i) => <i key={i} style={{ background: x }} />)}</span>
  );
  return (
    <div className="legend">
      <span>{sq(tri)}Done, evidence on file</span>
      <span>{sq(tri, 0.45)}Needs a look or your sign-off</span>
      <span>{sq([FAINT, FAINT, FAINT])}Still to do</span>
    </div>
  );
}

/* ── Receipt.tsx ── */
const ROTATION = [-1.2, 0.9, -0.6, 1.1];
export type StampKind = "on_file" | "sign_off" | "not_yet";
const STAMP: Record<StampKind, string[]> = { on_file: ["ON", "FILE"], sign_off: ["SIGN", "OFF"], not_yet: ["NOT", "YET"] };

export function stampClass(stamp: StampKind, state: LeState): string {
  if (stamp === "on_file") return state === "proven" ? "" : "blue";
  return stamp === "sign_off" ? "amber" : "wait";
}

export function Receipt({ refText, title, rows, state, stamp, when, index = 0, stampStyle }: {
  refText: string;
  title: string;
  rows: { label: string; value: string }[];
  state: LeState;
  stamp: StampKind | null;
  when?: ReactNode;
  index?: number;
  stampStyle?: CSSProperties;
}) {
  return (
    <article className="slip" style={{ transform: `rotate(${ROTATION[index % ROTATION.length]}deg)` }}>
      {stamp ? (
        <span className={`stamp ${stampClass(stamp, state)}`} aria-hidden="true" style={stampStyle}>
          <span>{STAMP[stamp][0]}</span><span>{STAMP[stamp][1]}</span>
        </span>
      ) : null}
      <span className="slip-ref">RECEIPT · {refText.toUpperCase()}</span>
      <span className="slip-title">{title}</span>
      <span className="rule" />
      <dl>
        {rows.map((r) => (
          <div className="kv" key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>
        ))}
      </dl>
      <span className="slip-src">{STATE[state].label}{when ? <> · {when}</> : null}</span>
    </article>
  );
}

/* ── Shell.tsx: the masthead ── */
export type TabKey = "today" | "roadmap" | "systems" | "kept-safe" | "team" | "reach" | "reports" | "proof";
const TABS: { key: TabKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "roadmap", label: "Journey" },
  { key: "systems", label: "AI systems" },
  { key: "kept-safe", label: "Kept safe" },
  { key: "team", label: "Your team" },
  { key: "reach", label: "AI reach" },
  { key: "reports", label: "Reports" },
  { key: "proof", label: "Share proof" },
];

export function Brand({ px = 38 }: { px?: number }) {
  return (
    <>
      <img src={MARK} alt="" style={{ width: px, height: px }} />
      <span><b>Live Evidence</b><span className="wordmark">GROOVY SECURITY</span></span>
    </>
  );
}

export function Masthead({ tab, badges = {}, children, watermark = false, onTab }: {
  tab: TabKey;
  badges?: Partial<Record<TabKey, number>>;
  children?: ReactNode;
  watermark?: boolean;
  /** Makes the tabs real buttons (the interactive explorer). */
  onTab?: (t: TabKey) => void;
}) {
  return (
    <header className="top">
      {watermark ? (
        <img src={MARK} alt="" aria-hidden="true"
          style={{ position: "absolute", right: -120, top: 20, width: 540, height: 540, opacity: 0.06 }} />
      ) : null}
      <div className="wrap">
        <nav className="nav">
          <span className="wo"><BackIcon />Whiteout AI</span>
          <span className="brand"><Brand /></span>
          <div className="tabs">
            {TABS.map((t) => {
              const b = badges[t.key];
              const inner = <>{t.label}{b ? <span className="badge">{b}</span> : null}</>;
              return onTab ? (
                <button key={t.key} type="button" className={`t${t.key === tab ? " on" : ""}`}
                  style={{ cursor: "pointer" }} aria-pressed={t.key === tab} onClick={() => onTab(t.key)}>{inner}</button>
              ) : (
                <span key={t.key} className={`t${t.key === tab ? " on" : ""}`}>{inner}</span>
              );
            })}
          </div>
        </nav>
        {children}
      </div>
    </header>
  );
}

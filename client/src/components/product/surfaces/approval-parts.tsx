// The human side of Supervised Autonomy, drawn from the shipping clients:
// - the Desktop Guard approval card (desktop-guard/ui/src/components/ApprovalOverlay.tsx,
//   titles and outcomes from macos/src/AgentApprovalRules.swift)
// - the Touch ID sheet that signs each decision with the Mac's key
// - the Slack DM (backend/app/services/agent_actions/delivery.py _slack_blocks)
// - the phone decision page (backend/app/api/routes/approval_pages.py _STYLE)
// plus the desktop, phone and app chrome they appear in.
import type { CSSProperties, ReactNode } from "react";
import { WhiteoutMark } from "./whiteout-mark";

/* ── Desktop Guard approval card ───────────────────────────────────────── */

const C = {
  ink: "#1c2030",
  muted: "#565d73",
  iris: "#5b5bd6",
  danger: "#b42328",
  dangerLine: "#e5484d",
  success: "#1d6b45",
  amberBg: "#fdf3e2",
  amberInk: "#8a5a12",
  line: "rgba(28,32,48,.12)",
};
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace';
const SANS = "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

export function PauseIcon() {
  return (
    <span aria-hidden="true" style={{ width: 28, height: 28, flex: "0 0 28px", borderRadius: 9, background: C.amberBg, color: C.amberInk, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="6" y="5" width="4" height="14" rx="1" />
        <rect x="14" y="5" width="4" height="14" rx="1" />
      </svg>
    </span>
  );
}

export function DgApprovalCard({
  title,
  summary,
  rows,
  left,
  phase = "ready",
  note,
  outcome,
  pressed,
  approveRef,
  canDecide = true,
}: {
  title: string;
  summary: string;
  rows: { label: string; value: string; mono?: boolean; warn?: boolean }[];
  left?: string;
  phase?: "ready" | "signing" | "sending" | "done";
  note?: string;
  outcome?: "approved" | "denied";
  pressed?: "approve" | "deny";
  approveRef?: React.Ref<HTMLSpanElement>;
  /** False on the requester's own card when someone else must decide: no buttons, no footer. */
  canDecide?: boolean;
}) {
  const btn: CSSProperties = { flex: 1, height: 44, borderRadius: 9, fontSize: 14.5, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", transition: "transform .15s, opacity .2s" };
  const working = phase === "signing" || phase === "sending";
  return (
    <section
      style={{
        width: 400,
        background: "#fff",
        borderRadius: 12,
        boxShadow: "0 1px 2px rgba(28,32,48,.06), 0 8px 24px rgba(28,32,48,.10), 0 24px 60px -12px rgba(28,32,48,.28)",
        border: `1px solid ${C.line}`,
        padding: 20,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        color: C.ink,
        fontFamily: SANS,
        fontSize: 13,
        lineHeight: 1.4,
        textAlign: "left",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <PauseIcon />
        <div style={{ flex: 1, fontSize: 14.5, fontWeight: 600 }}>{title}</div>
        {left && phase !== "done" ? <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", fontSize: 12.5, fontWeight: 600 }}>{left}</span> : null}
        {!working ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8a90a2" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        ) : null}
      </div>
      <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>{summary}</div>
      <div style={{ display: "grid", gridTemplateColumns: "90px 1fr", rowGap: 6, columnGap: 8, fontSize: 13 }}>
        {rows.map((r) => (
          <span key={r.label} style={{ display: "contents" }}>
            <span style={{ color: C.muted }}>{r.label}</span>
            <span style={{ color: r.warn ? C.amberInk : C.ink, fontFamily: r.mono ? MONO : undefined }}>{r.value}</span>
          </span>
        ))}
      </div>
      {phase === "ready" && canDecide ? (
        <div style={{ display: "flex", gap: 10 }}>
          <span style={{ ...btn, border: `1px solid ${C.dangerLine}`, background: "#fff", color: C.danger, transform: pressed === "deny" ? "scale(.96)" : undefined }}>Deny</span>
          <span ref={approveRef} style={{ ...btn, background: C.iris, color: "#fff", transform: pressed === "approve" ? "scale(.96)" : undefined }}>Approve once</span>
        </div>
      ) : null}
      {working ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.muted }}>
          <span aria-hidden="true" style={{ width: 14, height: 14, border: `2px solid ${C.line}`, borderTopColor: C.iris, borderRadius: "50%", display: "inline-block", animation: "wo-spin .8s linear infinite" }} />
          <span>{note}</span>
        </div>
      ) : null}
      {phase === "done" && note ? (
        <div style={{ fontSize: 12.5, fontWeight: 500, color: outcome === "approved" ? C.success : C.danger }}>{note}</div>
      ) : null}
      {phase === "ready" && canDecide ? (
        <div style={{ fontSize: 12, color: C.muted }}>Touch ID or your Mac password confirms each decision, so the agent can't approve for you.</div>
      ) : null}
    </section>
  );
}

/** The macOS presence sheet: "<app> is trying to approve “…” for Whiteout (request A-…)". */
export function TouchIdSheet({ summary, code, scanning }: { summary: string; code: string; scanning: boolean }) {
  return (
    <div style={{ width: 360, borderRadius: 14, background: "rgba(246,246,248,.97)", boxShadow: "0 0 0 .5px rgba(0,0,0,.18), 0 30px 70px -10px rgba(0,0,0,.45)", padding: "22px 22px 16px", fontFamily: SANS, color: "#1d1d1f", textAlign: "center" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
        <span style={{ position: "relative", width: 64, height: 64, borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <WhiteoutMark size={40} style={{ filter: "none" }} />
        </span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1.35 }}>Whiteout Interceptor</div>
      <div style={{ fontSize: 12, lineHeight: 1.4, marginTop: 6, color: "#3a3a3c" }}>
        Whiteout Interceptor is trying to approve “{summary}” for Whiteout (request {code}).
      </div>
      <div style={{ margin: "16px auto 6px", width: 56, height: 56, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: scanning ? "rgba(255,59,48,.08)" : "transparent", transition: "background .3s" }}>
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="#ff3b30" strokeWidth="2.2" strokeLinecap="round" style={{ animation: scanning ? "wo-pulse 1s ease-in-out infinite" : undefined }}>
          <path d="M14 18a10 10 0 0 1 20 0v4" /><path d="M10 28c1-2 1.5-4 1.5-7a12.5 12.5 0 0 1 25 0c0 6-1 10-3 14" /><path d="M19 38c2-4 3-8 3-14a2 2 0 0 1 4 0c0 6-1 11-3 15" /><path d="M24 23c0 7-1 12-4 17" /><path d="M29 26c0 5-.5 9-2 13" />
        </svg>
      </div>
      <div style={{ fontSize: 11.5, color: "#6e6e73" }}>Touch ID or enter your password to allow this.</div>
      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <span style={{ flex: 1, height: 28, borderRadius: 6, background: "#fff", boxShadow: "0 0 0 .5px rgba(0,0,0,.2)", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>Use Password…</span>
        <span style={{ flex: 1, height: 28, borderRadius: 6, background: "#fff", boxShadow: "0 0 0 .5px rgba(0,0,0,.2)", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>Cancel</span>
      </div>
    </div>
  );
}

/* ── macOS chrome ──────────────────────────────────────────────────────── */

export function MacDesktop({ app, children }: { app: string; children: ReactNode }) {
  return (
    <div className="relative w-full h-full overflow-hidden rounded-[14px] text-left" style={{ background: "radial-gradient(120% 90% at 85% 0%, #fde7c8 0%, rgba(253,231,200,0) 45%), linear-gradient(160deg, #cfe5fb 0%, #e8f1fb 45%, #dfe9f5 100%)", fontFamily: SANS, boxShadow: "0 0 0 1px rgba(15,27,45,.10), 0 24px 60px -18px rgba(15,27,45,.35)" }}>
      <div className="absolute top-0 left-0 right-0 h-7 flex items-center gap-5 px-4 text-[13px] z-30" style={{ background: "rgba(255,255,255,.55)", backdropFilter: "blur(20px)", color: "#1d1d1f" }}>
        <svg width="13" height="15" viewBox="0 0 17 20" fill="#1d1d1f" aria-hidden="true"><path d="M13.6 10.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9C3.3 5 1.7 6 .8 7.6c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.2-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1-2.8-4.3zM11.1 3.3c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z" /></svg>
        <b className="font-semibold">{app}</b>
        <span>File</span><span>Edit</span><span>View</span><span>Window</span><span>Help</span>
        <span className="ml-auto flex items-center gap-4">
          <img src="/icononly_transparent_nobuffer.png" alt="" className="w-4 h-4" />
          <svg width="16" height="12" viewBox="0 0 16 12" fill="#1d1d1f" aria-hidden="true"><path d="M8 2.5c2.4 0 4.6.9 6.2 2.5l1.1-1.1A10.3 10.3 0 0 0 8 1C5.2 1 2.6 2.1.7 3.9L1.8 5A8.8 8.8 0 0 1 8 2.5zm0 3c1.6 0 3 .6 4.1 1.6l1.1-1.1A7.3 7.3 0 0 0 8 4a7.3 7.3 0 0 0-5.2 2l1.1 1.1C5 6.1 6.4 5.5 8 5.5zM8 8.5c.8 0 1.5.3 2 .8L8 11.3 6 9.3c.5-.5 1.2-.8 2-.8z" /></svg>
          <span>Tue 10:14</span>
        </span>
      </div>
      {children}
    </div>
  );
}

export function MacWindow({ title, x, y, w, h, children, dim = false, style }: { title: string; x: number; y: number; w: number; h: number; children: ReactNode; dim?: boolean; style?: CSSProperties }) {
  return (
    <div className="absolute flex flex-col overflow-hidden rounded-[11px] bg-white" style={{ left: x, top: y, width: w, height: h, boxShadow: dim ? "0 0 0 .5px rgba(0,0,0,.2), 0 10px 30px -8px rgba(0,0,0,.2)" : "0 0 0 .5px rgba(0,0,0,.25), 0 22px 60px -10px rgba(0,0,0,.35)", filter: dim ? "saturate(.85)" : undefined, transition: "filter .4s, box-shadow .4s", ...style }}>
      <div className="relative flex items-center h-8 px-3 flex-none" style={{ background: "#f3f3f5", borderBottom: "1px solid #e2e2e6" }}>
        <span className="flex gap-2" aria-hidden="true">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="block w-3 h-3 rounded-full" style={{ background: dim ? "#d6d6da" : c }} />)}
        </span>
        <span className="absolute left-1/2 -translate-x-1/2 text-[12.5px] font-semibold" style={{ color: "#4a4a50" }}>{title}</span>
      </div>
      <div className="relative flex-1 min-h-0">{children}</div>
    </div>
  );
}

/* ── iPhone ────────────────────────────────────────────────────────────── */

export function Phone({ children, time = "10:14", dark = false, backTo }: { children: ReactNode; time?: string; dark?: boolean; backTo?: string }) {
  return (
    <div style={{ width: 390, height: 844, borderRadius: 58, padding: 12, background: "#111214", boxShadow: "0 0 0 2px #2c2d30, 0 40px 80px -20px rgba(0,0,0,.6)" }}>
      <div className="relative w-full h-full overflow-hidden" style={{ borderRadius: 46, background: "#fff", fontFamily: SANS }}>
        <div className="absolute top-0 left-0 right-0 h-[50px] flex items-center justify-between px-8 z-20 text-[15px] font-semibold" style={{ color: dark ? "#fff" : "#000" }}>
          <span className="relative">
            {time}
            {/* iOS's "◀ Slack": this app was opened from another one */}
            {backTo ? <span className="absolute left-0 top-[17px] text-[11px] font-semibold whitespace-nowrap" style={{ color: "#0a84ff" }}>◀ {backTo}</span> : null}
          </span>
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
            <svg width="25" height="12" viewBox="0 0 25 12" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="21" height="11" rx="3.5" opacity=".4" /><rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" stroke="none" /><path d="M23 4v4" strokeWidth="1.5" opacity=".4" /></svg>
          </span>
        </div>
        <div className="absolute top-[11px] left-1/2 -translate-x-1/2 w-[120px] h-[34px] rounded-full bg-black z-30" />
        {children}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[134px] h-[5px] rounded-full z-30" style={{ background: dark ? "#fff" : "#000", opacity: 0.85 }} />
      </div>
    </div>
  );
}

export function ChatIcon({ size = 38 }: { size?: number }) {
  return (
    <span className="flex items-center justify-center flex-none" style={{ width: size, height: size, borderRadius: size * 0.24, background: "#4a154b" }} aria-hidden="true">
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h16v11H9l-5 4z" /></svg>
    </span>
  );
}

/* ── Slack DM (delivery.py _slack_blocks) ─────────────────────────────── */

export function SlackApprovalMessage({ code, who, agent, what, rule, mins, onTimeout = "denied", buttonRef, pressed }: {
  code: string;
  who: string;
  agent: string;
  what: string;
  rule: string;
  mins: number;
  onTimeout?: string;
  buttonRef?: React.Ref<HTMLSpanElement>;
  pressed?: boolean;
}) {
  return (
    <div className="flex gap-2.5 px-4 py-3 text-[15px] leading-[1.45]" style={{ color: "#1d1c1d" }}>
      <span className="flex items-center justify-center w-9 h-9 rounded-lg flex-none bg-white" style={{ boxShadow: "0 0 0 1px #e8e8e8" }}>
        <img src="/icononly_transparent_nobuffer.png" alt="" className="w-6 h-6" />
      </span>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <b>Whiteout AI</b>
          <span className="px-1 rounded text-[10px] font-bold" style={{ background: "#e8e8e8", color: "#616061" }}>APP</span>
          <span className="text-[12px]" style={{ color: "#616061" }}>10:14 AM</span>
        </div>
        <p className="mt-0.5"><b>Approval needed · {code}</b><br />{who}'s {agent} wants to: <b>{what}</b></p>
        <p className="mt-1 text-[13px]" style={{ color: "#616061" }}>Rule: {rule} · expires in {mins} min, then {onTimeout}</p>
        <span ref={buttonRef} className="inline-flex items-center mt-2 h-9 px-4 rounded-md text-[14px] font-bold text-white" style={{ background: "#007a5a", transform: pressed ? "scale(.95)" : undefined, transition: "transform .15s" }}>
          Review and decide
        </span>
        <p className="mt-2 text-[12.5px]" style={{ color: "#616061" }}>No prompt text or arguments are sent here. The link is yours alone and works once.</p>
      </div>
    </div>
  );
}

/* ── Phone decision page (approval_pages.py) ──────────────────────────── */

export function DecisionPage({ chip, code, mins, summary, rows, note, approver, state = "ready", approveRef, pressed, footer }: {
  chip: string;
  code: string;
  mins: number;
  summary: string;
  rows: [string, string][];
  note?: string;
  approver: string;
  state?: "ready" | "approved";
  approveRef?: React.Ref<HTMLSpanElement>;
  pressed?: boolean;
  /** The line under the buttons; defaults to the web page's. */
  footer?: string;
}) {
  const S = { ink: "#1c2030", muted: "#565d73" };
  return (
    <div className="h-full" style={{ background: "#f4f6f9", color: S.ink, fontSize: 16, lineHeight: 1.5 }}>
      <div style={{ maxWidth: 440, margin: "0 auto", padding: "24px 16px 40px" }}>
        <div className="flex items-center gap-2.5 mb-5">
          <span className="flex items-center justify-center text-white font-bold" style={{ width: 28, height: 28, borderRadius: 9, background: "#5b5bd6" }}>W</span>
          <strong>Whiteout AI</strong>
        </div>
        {state === "approved" ? (
          <div style={{ background: "#fff", border: "1px solid rgba(28,32,48,.10)", borderRadius: 12, padding: "18px 16px" }}>
            <h1 style={{ fontSize: 23, lineHeight: 1.25, margin: "0 0 8px", fontWeight: 700 }}>Approved</h1>
            <p>The agent has been told it can go ahead, once. Your decision is on record.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 9px", borderRadius: 999, background: "#fdeceb", color: "#b42328" }}>{chip}</span>
              <span style={{ marginLeft: "auto", color: S.muted, font: "13px ui-monospace,Menlo,monospace" }}>{code} · {mins} min left</span>
            </div>
            <h1 style={{ fontSize: 23, lineHeight: 1.25, margin: "14px 0 16px", fontWeight: 700 }}>Approve: {summary}?</h1>
            <div style={{ background: "#fff", border: "1px solid rgba(28,32,48,.10)", borderRadius: 12, padding: "14px 16px", display: "grid", gridTemplateColumns: "88px 1fr", rowGap: 10, fontSize: 15 }}>
              {rows.map(([k, v]) => (
                <span key={k} style={{ display: "contents" }}>
                  <span style={{ color: S.muted }}>{k}</span>
                  <span>{v}</span>
                </span>
              ))}
            </div>
            <label style={{ display: "block", margin: "18px 0 6px", fontSize: 14, fontWeight: 500 }}>Note (optional)</label>
            <div style={{ border: "1px solid rgba(28,32,48,.18)", borderRadius: 9, padding: 10, fontSize: 15, minHeight: 64, background: "#fff", color: note ? S.ink : "#8a90a2" }}>{note || "Why you decided"}</div>
            <span ref={approveRef} className="flex items-center justify-center" style={{ height: 52, marginTop: 12, borderRadius: 12, fontSize: 16, fontWeight: 600, background: "#5b5bd6", color: "#fff", transform: pressed ? "scale(.97)" : undefined, transition: "transform .15s" }}>Approve once</span>
            <span className="flex items-center justify-center" style={{ height: 52, marginTop: 12, borderRadius: 12, fontSize: 16, fontWeight: 600, border: "1px solid #e5484d", background: "#fff", color: "#b42328" }}>Deny</span>
            <p style={{ marginTop: 16, color: S.muted, fontSize: 13, textAlign: "center" }}>{footer ?? `For ${approver} · this link works once · expires, then denied`}</p>
          </>
        )}
      </div>
    </div>
  );
}

/** A finger-tap ripple for phone scenes. */
export function Tap({ x, y, show }: { x: number; y: number; show: boolean }) {
  return show ? (
    <span aria-hidden="true" className="absolute z-40 pointer-events-none" style={{ left: x - 22, top: y - 22, width: 44, height: 44, borderRadius: "50%", background: "rgba(91,91,214,.25)", boxShadow: "0 0 0 2px rgba(91,91,214,.45)", animation: "wo-ripple .9s ease-out .15s both" }} />
  ) : null;
}

// The admin Dashboard (/admin, frontend-mui pages/admin/Admin.tsx), running:
// prompts arrive every couple of seconds from every surface, the tiles, the
// outcomes chart and the "where prompts were checked" rows move with them.
// Shapes and labels follow the dev fixtures in utils/devMock.ts.
import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { DesktopWindow, ScaledFrame } from "../kit";
import { AdminShell, Card, DATA_CLASS, OUTCOME, PageHeader, Segmented, SecondaryButton, StatTile, T } from "./shell";

const W = 1280;
const H = 860;

const SURFACES = [
  { label: "Browser extension", n: 210, b: 18 },
  { label: "Desktop Guard", n: 96, b: 8 },
  { label: "IDE extensions", n: 74, b: 6 },
  { label: "Whiteout Chat", n: 24, b: 3 },
  { label: "Infrastructure agents", n: 8, b: 2 },
];
const CAUGHT: [string, number][] = [["PII", 14], ["Security", 9], ["Finance", 6], ["PHI", 4], ["Legal", 2], ["Code", 2]];

// 30 days of outcomes, deterministic
const DAYS = Array.from({ length: 30 }, (_, i) => {
  const wave = Math.sin(i / 2.2) * 2.2 + Math.sin(i / 5.1) * 1.6;
  const weekend = i % 7 === 5 || i % 7 === 6;
  const allowed = Math.max(4, Math.round((weekend ? 6 : 13) + wave + i * 0.12));
  return { allowed, blocked: Math.max(0, Math.round(allowed * 0.09 + Math.cos(i) * 0.8)), audit: Math.max(0, Math.round(1.6 + Math.sin(i / 3) * 1.2)) };
});

function useTicker(active: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setN((v) => v + 1), 2300);
    return () => window.clearInterval(id);
  }, [active]);
  return n;
}

function OutcomesChart({ days, extra }: { days: typeof DAYS; extra: { allowed: number; blocked: number } }) {
  const data = days.map((d, i) => (i === days.length - 1 ? { ...d, allowed: d.allowed + extra.allowed, blocked: d.blocked + extra.blocked } : d));
  const w = 560;
  const h = 200;
  const max = Math.max(...data.map((d) => d.allowed)) * 1.15;
  const x = (i: number) => (i / (data.length - 1)) * w;
  const y = (v: number) => h - (v / max) * h;
  const line = (k: "allowed" | "blocked" | "audit") => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(d[k]).toFixed(1)}`).join(" ");
  const totals = data.reduce((a, d) => ({ allowed: a.allowed + d.allowed, blocked: a.blocked + d.blocked, audit: a.audit + d.audit }), { allowed: 0, blocked: 0, audit: 0 });
  return (
    <Card className="flex flex-col" style={{ padding: "20px 22px" }}>
      <div className="flex items-baseline justify-between">
        <div>
          <div className="text-[15px] font-semibold" style={{ color: T.ink }}>Prompt outcomes</div>
          <div className="text-[12.5px]" style={{ color: T.subtle }}>Daily · last 30 days</div>
        </div>
        <div className="flex gap-3.5 text-[12.5px]" style={{ color: T.muted }}>
          {[["Allowed", OUTCOME.allowed, totals.allowed], ["Audit only", OUTCOME.auditOnly, totals.audit], ["Blocked", OUTCOME.blocked, totals.blocked]].map(([l, c, v]) => (
            <span key={l as string} className="flex items-center gap-1.5">
              <i className="block w-2.5 h-2.5 rounded-[3px]" style={{ background: c as string }} />{l} <b style={{ fontFamily: T.mono, fontWeight: 500, color: T.ink }}>{v as number}</b>
            </span>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${w} ${h + 22}`} className="w-full mt-4" style={{ height: 222 }}>
        {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={0} x2={w} y1={h - h * f} y2={h - h * f} stroke="#EEF0F4" />)}
        <line x1={0} x2={w} y1={h} y2={h} stroke={T.axis} />
        <path d={`${line("allowed")} L${w} ${h} L0 ${h} Z`} fill={OUTCOME.allowed} opacity={0.1} />
        <path d={line("allowed")} fill="none" stroke={OUTCOME.allowed} strokeWidth={2} />
        <path d={line("audit")} fill="none" stroke={OUTCOME.auditOnly} strokeWidth={2} />
        <path d={line("blocked")} fill="none" stroke={OUTCOME.blocked} strokeWidth={2} />
        <circle cx={x(data.length - 1)} cy={y(data[data.length - 1].allowed)} r={4} fill={OUTCOME.allowed} stroke="#fff" strokeWidth={2} />
        {[0, 7, 14, 21, 29].map((i) => (
          <text key={i} x={i === 29 ? w : x(i)} textAnchor={i === 29 ? "end" : "start"} y={h + 16} fontSize={11} fill={T.subtle} fontFamily="Inter">
            {i === 29 ? "Today" : new Date(Date.now() - (29 - i) * 86_400_000).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </text>
        ))}
      </svg>
    </Card>
  );
}

function Ring({ allowed, blocked, audit }: { allowed: number; blocked: number; audit: number }) {
  const total = allowed + blocked;
  const r = 74;
  const c = 2 * Math.PI * r;
  const share = blocked / total;
  return (
    <Card className="flex flex-col" style={{ padding: "20px 22px" }}>
      <div className="text-[15px] font-semibold" style={{ color: T.ink }}>Protection</div>
      <div className="text-[12.5px]" style={{ color: T.subtle }}>Last 30 days</div>
      <div className="flex items-center gap-5 mt-3">
        <svg width="172" height="172" viewBox="0 0 172 172" className="flex-none">
          <circle cx="86" cy="86" r={r} fill="none" stroke={OUTCOME.allowed} strokeWidth={12} />
          <circle cx="86" cy="86" r={r} fill="none" stroke={OUTCOME.blocked} strokeWidth={12}
            strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 86 86)" style={{ transition: "stroke-dasharray .6s" }} />
          <text x="86" y="84" textAnchor="middle" fontSize="30" fontWeight="600" fill={T.ink} fontFamily="Inter">{blocked}</text>
          <text x="86" y="106" textAnchor="middle" fontSize="12" fill={T.subtle} fontFamily="Inter">blocked · {Math.round(share * 100)}%</text>
        </svg>
        <div className="flex flex-col gap-2.5 text-[13px] flex-1">
          {[["Allowed", OUTCOME.allowed, allowed, `${((allowed / total) * 100).toFixed(1)}%`], ["Blocked", OUTCOME.blocked, blocked, `${(share * 100).toFixed(1)}%`], ["Audit only", OUTCOME.auditOnly, audit, ""]].map(([l, col, v, p]) => (
            <span key={l as string} className="flex items-center gap-2">
              <i className="block w-2.5 h-2.5 rounded-[3px]" style={{ background: col as string }} />
              <span className="flex-1 whitespace-nowrap">{l}</span>
              <b style={{ fontFamily: T.mono, fontWeight: 500, color: T.ink }}>{v as number}</b>
              <span className="w-11 text-right" style={{ color: T.subtle }}>{p}</span>
            </span>
          ))}
          <span className="pt-2 text-[12.5px] whitespace-nowrap" style={{ color: T.subtle, borderTop: "1px solid #EEF0F4" }}>Sent anyway after a block · <b style={{ fontFamily: T.mono, fontWeight: 500, color: T.ink }}>9</b></span>
        </div>
      </div>
    </Card>
  );
}

function Ranked({ title, sub, rows }: { title: string; sub: string; rows: { label: string; n: number; b?: number; color?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.n));
  return (
    <Card style={{ padding: "18px 22px" }}>
      <div className="text-[15px] font-semibold" style={{ color: T.ink }}>{title}</div>
      <div className="text-[12.5px] mb-3" style={{ color: T.subtle }}>{sub}</div>
      <div className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <div key={r.label} className="grid items-center gap-3 text-[13px]" style={{ gridTemplateColumns: "150px 1fr 64px" }}>
            <span className="flex items-center gap-2 truncate">
              {r.color ? <i className="block w-2 h-2 rounded-full flex-none" style={{ background: r.color }} /> : null}{r.label}
            </span>
            <span className="flex h-2 rounded-full overflow-hidden" style={{ background: "#EEF0F4" }}>
              <span style={{ width: `${((r.n - (r.b ?? 0)) / max) * 100}%`, background: r.b !== undefined ? OUTCOME.allowed : T.iris, transition: "width .6s" }} />
              {r.b !== undefined ? <span style={{ width: `${(r.b / max) * 100}%`, background: OUTCOME.blocked, transition: "width .6s" }} /> : null}
            </span>
            <span className="text-right" style={{ fontFamily: T.mono, color: T.ink }}>{r.b !== undefined ? `${r.n} · ${r.b}` : r.n}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function DashboardScreen({ tick }: { tick: number }) {
  // every tick a prompt lands; every fourth is blocked; they rotate through the surfaces
  const extra = useMemo(() => ({ allowed: tick - Math.floor(tick / 4), blocked: Math.floor(tick / 4) }), [tick]);
  const surfaces = SURFACES.map((s, i) => {
    const hits = Math.floor((tick + (4 - i)) / 5) + (i === 0 ? Math.floor(tick / 3) : 0);
    return { ...s, n: s.n + hits, b: s.b + (i === 0 ? Math.floor(tick / 4) : 0) };
  });
  const prompts = 412 + tick;
  const risky = 37 + extra.blocked;
  const now = new Date();
  const updated = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return (
    <AdminShell active="Dashboard" sidebar={{ sections: ["Governance", "Coverage", "Activity", "Agents"] }} contentStyle={{ paddingTop: 24 }}>
      <PageHeader
        title="Dashboard"
        subtitle="AI usage, policy outcomes and coverage across your organization."
        actions={
          <>
            <SecondaryButton>All groups ▾</SecondaryButton>
            <Segmented options={["7d", "30d", "90d"]} value="30d" />
            <SecondaryButton>
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full animate-ping" style={{ background: OUTCOME.allowed, opacity: 0.5 }} />
                <span className="relative w-2 h-2 rounded-full" style={{ background: OUTCOME.allowed }} />
              </span>
              Updated {updated}
            </SecondaryButton>
          </>
        }
      />
      <div className="grid grid-cols-4 gap-4 mb-4">
        <StatTile label="Prompts" window="30 days" value={prompts.toLocaleString()} delta={<span className="text-[12px] font-semibold" style={{ color: T.muted }}>▲ 9.1%</span>}
          caption="vs prior 30 days · 5,321 all time" spark={[8, 10, 9, 12, 11, 14, 13, 15, 14, 17, 16, 18 + (tick % 3)]} />
        <StatTile label="Risky prompts" window="30 days" value={risky} delta={<span className="text-[12px] font-semibold" style={{ color: T.muted }}>No change</span>}
          caption={`${Math.round((risky / prompts) * 100)}% of prompts · 208 all time`} spark={[3, 2, 4, 3, 3, 5, 2, 4, 3, 4, 3, 4]} sparkColor={OUTCOME.blocked} />
        <StatTile label="Sent anyway" window="30 days" value={9} delta={<span className="text-[12px] font-semibold" style={{ color: "#18794E" }}>▼ 12.5%</span>}
          caption="overrides after a block" spark={[2, 1, 2, 1, 1, 0, 1, 1, 0, 1, 0, 1]} sparkColor={T.muted} />
        <StatTile label="People" window="now" value={84} delta={<span className="text-[12px] font-semibold" style={{ color: T.muted }}>79 active</span>}
          caption="in 7 groups · active = used AI in 7 days" spark={[60, 64, 66, 70, 71, 73, 75, 76, 77, 78, 79, 79]} />
      </div>
      <div className="grid gap-4 mb-4" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <OutcomesChart days={DAYS} extra={extra} />
        <Ring allowed={375 + extra.allowed} blocked={risky} audit={51} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Ranked title="Where prompts were checked" sub="Count · blocked" rows={surfaces.map((s) => ({ label: s.label, n: s.n, b: s.b }))} />
        <Ranked title="What was caught" sub="Blocked prompts by data class"
          rows={CAUGHT.map(([l, n], i) => ({ label: l, n: n + (i === 0 ? Math.floor(tick / 4) : 0), color: DATA_CLASS[l] }))} />
      </div>
    </AdminShell>
  );
}

export function DashboardLive({ rail = true }: { rail?: boolean }) {
  void rail;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  const reduce = useReducedMotion();
  const tick = useTicker(!!inView && !reduce);
  return (
    <div ref={ref}>
      <ScaledFrame width={W} height={H}>
        <DesktopWindow title="Whiteout AI">
          <DashboardScreen tick={tick} />
        </DesktopWindow>
      </ScaledFrame>
    </div>
  );
}

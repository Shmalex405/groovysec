// The Whiteout AI admin console, drawn from frontend-mui: tokens from
// shared-theme/themePrimitives.ts and components/charts/colors.ts, the sidebar
// from components/nav (navTree.ts, FeaturedNavButton.tsx), and the shared pieces
// (PageHeader, StatTile, StatusChip, tags) every admin page is built from.
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const T = {
  canvas: "#EEF0F4",
  card: "#FFFFFF",
  head: "#F8F9FB",
  inset: "#F9FAFC",
  iris: "#5B5BD6",
  irisText: "#5753C6",
  ink: "#1C2030",
  body: "#333A4E",
  secondary: "#565D73",
  muted: "#4A5268",
  subtle: "#6B7389",
  axis: "#D8DCE6",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  sans: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif",
  cardShadow:
    "0 0 0 1px rgba(0,0,45,.09), 0 1px 0 rgba(0,9,50,.08), 0 1px 3px rgba(0,9,50,.08), inset 0 -1px 0 rgba(0,0,0,.05)",
};

export const OUTCOME = {
  allowed: "#30A46C",
  blocked: "#E5484D",
  flagged: "#CC7419",
  held: "#5B5BD6",
  sentAnyway: "#4A5268",
  auditOnly: "#C9B38A",
};

export const DATA_CLASS: Record<string, string> = {
  PII: "#3E63DD",
  PHI: "#D6409F",
  Code: "#B07D28",
  GDPR: "#8E4EC6",
  Finance: "#30A46C",
  Legal: "#12A594",
  Security: "#E5484D",
  Confidential: "#5D647A",
};

type Tone = "success" | "warning" | "error" | "neutral" | "primary" | "info";
const TONES: Record<Tone, [string, string, string]> = {
  success: ["#E6F4EC", "#18794E", "#30A46C"],
  warning: ["#FBF0DC", "#8A5300", "#D29A2E"],
  error: ["#FDECEC", "#C62A2F", "#E5484D"],
  neutral: ["#EEF0F4", "#4A5268", "#8B92A6"],
  primary: ["#EEEEFC", "#4B47B8", "#5B5BD6"],
  info: ["#EBF1FD", "#3451B2", "#3E63DD"],
};

/** Flat status pill: 22px, 12/500, a 6px dot. */
export function StatusChip({ tone, children, dot = true, style }: { tone: Tone; children: ReactNode; dot?: boolean; style?: CSSProperties }) {
  const [bg, fg, d] = TONES[tone];
  return (
    <span
      className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded-full text-[12px] font-medium whitespace-nowrap"
      style={{ background: bg, color: fg, ...style }}
    >
      {dot ? <i className="block w-1.5 h-1.5 rounded-full" style={{ background: d }} /> : null}
      {children}
    </span>
  );
}

/** Source / data-class tag: 20px, radius 6, 11.5/500. */
export function Tag({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span
      className="inline-flex items-center h-5 px-1.5 rounded-md text-[11.5px] font-medium whitespace-nowrap"
      style={{ background: "#F1F2F6", color: T.muted, ...style }}
    >
      {children}
    </span>
  );
}

export function Card({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn("rounded-xl bg-white", className)} style={{ boxShadow: T.cardShadow, ...style }}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-6 mb-5">
      <div>
        <h1 className="text-[24px] font-bold leading-tight" style={{ color: T.ink, letterSpacing: "-0.02em" }}>{title}</h1>
        <p className="mt-1 text-[14px] leading-normal max-w-[760px]" style={{ color: T.secondary }}>{subtitle}</p>
      </div>
      {actions ? <div className="flex items-end gap-2.5 flex-none">{actions}</div> : null}
    </div>
  );
}

export function Segmented({ options, value }: { options: string[]; value: string }) {
  return (
    <span className="inline-flex p-0.5 rounded-lg" style={{ background: "#E6E8EE" }}>
      {options.map((o) => (
        <span
          key={o}
          className="inline-flex items-center h-7 px-2.5 rounded-md text-[13px]"
          style={
            o === value
              ? { background: "#fff", color: "#1C2024", fontWeight: 600, boxShadow: "0 0 0 1px rgba(0,0,45,.09), 0 1px 2px rgba(0,9,50,.08)" }
              : { color: T.secondary }
          }
        >
          {o}
        </span>
      ))}
    </span>
  );
}

export function SecondaryButton({ children }: { children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white text-[13px] font-semibold whitespace-nowrap"
      style={{ boxShadow: "0 0 0 1px #D2D5DD", color: T.ink }}
    >
      {children}
    </span>
  );
}

/* ── Sidebar ───────────────────────────────────────────────────────────── */

const NAV: { section?: string; items: string[] }[] = [
  { items: ["Dashboard", "Integrations"] },
  { section: "Governance", items: ["Policies", "Groups", "Prompt Review", "Policy Approvals", "Compliance Evidence"] },
  { section: "Coverage", items: ["Enrollment", "Managed Devices", "Infrastructure", "Automations", "AI Footprint", "Custom AI Apps"] },
  { section: "Activity", items: ["AI Activity", "IDE Activity", "AI Connector", "MCP Activity", "Token Usage"] },
  { section: "Agents", items: ["Overview", "Sessions", "Approvals", "Action Policies", "Injection Defense"] },
  { section: "People", items: ["People", "Devices"] },
];

function NavIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#6B7389" strokeWidth="1.5" aria-hidden="true">
      <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" />
    </svg>
  );
}

export function Sidebar({
  active,
  light = "amber",
  open = 2,
  counts = {},
  sections,
}: {
  active: string;
  light?: "green" | "amber" | "red" | null;
  open?: number;
  counts?: Record<string, number>;
  /** Limit the tree to these sections (the screen is shorter than the app). */
  sections?: string[];
}) {
  const dot = light === "green" ? "#30A46C" : light === "red" ? "#D92D20" : "#D29A2E";
  const line = light === "green" ? "All clear" : light === "red" ? `Action required · ${open}` : light === "amber" ? `Needs attention · ${open}` : "Frameworks and proof";
  const tree = NAV.filter((g) => !g.section || !sections || sections.includes(g.section));
  return (
    <aside className="flex flex-col w-[260px] flex-none h-full overflow-hidden" style={{ background: "#F7F8FA", borderRight: "1px solid rgba(0,0,45,.08)", fontFamily: T.sans }}>
      <div className="flex items-center gap-2 h-[52px] pl-[18px] pr-3 flex-none">
        <img src="/icononly_transparent_nobuffer.png" alt="" className="w-[22px] h-[22px]" />
        <span className="text-[15px] font-bold" style={{ color: T.ink, letterSpacing: "-0.01em" }}>Whiteout AI</span>
        <span className="text-[12px]" style={{ color: T.subtle }}>Admin</span>
      </div>
      <div className="px-3 flex flex-col gap-2.5">
        <span className="flex items-center gap-2 h-8 px-2.5 rounded-[9px] bg-white text-[13px]" style={{ border: "1px solid #E3E5EB", color: T.subtle }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="7" cy="7" r="4.5" /><path d="M10.5 10.5L14 14" /></svg>
          Search pages
          <span className="ml-auto text-[11.5px] px-1 rounded" style={{ color: "#8B92A6", border: "1px solid #E3E5EB" }}>⌘K</span>
        </span>
        {/* FeaturedNavButton */}
        <span
          className="relative flex items-center gap-2.5 h-[52px] px-2.5 rounded-xl bg-white"
          style={{
            border: "1.5px solid transparent",
            background: "linear-gradient(#fff,#fff) padding-box, linear-gradient(100deg,#2196f3,#4caf50 52%,#ffa000) border-box",
            boxShadow: "0 1px 2px rgba(28,32,48,.06),0 4px 14px rgba(28,32,48,.07)",
          }}
        >
          <img src="/icononly_transparent_nobuffer.png" alt="" className="w-7 h-7" />
          <span className="flex flex-col min-w-0">
            <span className="text-[14.5px] font-semibold leading-tight" style={{ color: T.ink }}>Live Evidence</span>
            <span className="flex items-center gap-1.5 text-[12px]" style={{ color: T.muted }}>
              {light ? <i className="block w-[7px] h-[7px] rounded-full" style={{ background: dot }} /> : null}
              {line}
            </span>
          </span>
          <svg className="ml-auto" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#8A92A6" strokeWidth="1.6" strokeLinecap="round"><path d="M5 11L11 5M6 5h5v5" /></svg>
        </span>
        <span className="block h-px" style={{ background: "rgba(154,161,180,.22)" }} />
      </div>
      <nav className="px-3 pt-1 flex flex-col gap-2.5 overflow-hidden">
        {tree.map((g, gi) => (
          <div key={gi} className="flex flex-col">
            {g.section ? (
              <span className="px-2.5 pb-1 text-[11px] font-semibold uppercase" style={{ color: T.subtle, letterSpacing: "0.06em" }}>{g.section}</span>
            ) : null}
            {g.items.map((it) => {
              const on = it === active;
              const n = counts[it];
              return (
                <span
                  key={it}
                  className="flex items-center gap-2.5 h-[30px] px-2.5 rounded-lg text-[13.5px]"
                  style={on ? { background: "#EBEBFB", color: "#4B47B8", fontWeight: 600 } : { color: "#3A4156", fontWeight: 500 }}
                >
                  <NavIcon />
                  {it}
                  {n ? (
                    <span className="ml-auto inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-semibold text-white" style={{ background: "#E5484D" }}>{n}</span>
                  ) : null}
                </span>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}

export function TopBar({ bell = 3 }: { bell?: number }) {
  return (
    <div className="flex items-center justify-end gap-3 h-[52px] px-6 flex-none" style={{ background: T.canvas, borderBottom: "1px solid rgba(0,0,45,.08)" }}>
      <span className="text-[13px] font-semibold" style={{ color: "#3A4156" }}>Chat</span>
      <span className="relative flex items-center justify-center w-8 h-8 rounded-lg">
        <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="#4A5268" strokeWidth="1.6"><path d="M5 8a5 5 0 0 1 10 0v4l1.5 2.5h-13L5 12z" /><path d="M8 17a2 2 0 0 0 4 0" /></svg>
        {bell ? (
          <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold text-white" style={{ background: "#E5484D" }}>{bell}</span>
        ) : null}
      </span>
      <span className="flex items-center justify-center w-7 h-7 rounded-full" style={{ background: "rgba(91,91,214,.15)" }}>
        <img src="/icononly_transparent_nobuffer.png" alt="" className="w-4 h-4" />
      </span>
    </div>
  );
}

/** The whole console: sidebar + top bar + a scrolling content column. */
export function AdminShell({
  active,
  children,
  sidebar,
  bell,
  contentStyle,
}: {
  active: string;
  children: ReactNode;
  sidebar?: Partial<Parameters<typeof Sidebar>[0]>;
  bell?: number;
  contentStyle?: CSSProperties;
}) {
  return (
    <div className="flex w-full h-full overflow-hidden text-left" style={{ background: T.canvas, fontFamily: T.sans, color: T.body }}>
      <Sidebar active={active} {...sidebar} />
      <div className="flex flex-col flex-1 min-w-0">
        <TopBar bell={bell} />
        <div className="relative flex-1 min-h-0 overflow-hidden px-8 pt-7" style={contentStyle}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** StatTile: label, mono value, delta, caption. */
export function StatTile({
  label,
  window,
  value,
  delta,
  caption,
  spark,
  sparkColor = T.iris,
}: {
  label: string;
  window?: string;
  value: ReactNode;
  delta?: ReactNode;
  caption?: ReactNode;
  spark?: number[];
  sparkColor?: string;
}) {
  return (
    <Card className="flex flex-col" style={{ padding: "16px 18px 14px", minHeight: 132 }}>
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-medium" style={{ color: T.muted }}>{label}</span>
        {window ? <span className="text-[12px]" style={{ color: T.subtle }}>{window}</span> : null}
      </div>
      <div className="flex items-baseline gap-2 mt-1.5">
        <span className="text-[28px] font-medium leading-none" style={{ fontFamily: T.mono, color: T.ink, fontVariantNumeric: "tabular-nums" }}>{value}</span>
        {delta}
      </div>
      {caption ? <span className="mt-1.5 text-[12.5px]" style={{ color: T.subtle }}>{caption}</span> : null}
      {spark ? <Sparkline values={spark} color={sparkColor} /> : null}
    </Card>
  );
}

export function Sparkline({ values, color, height = 28 }: { values: number[]; color: string; height?: number }) {
  const max = Math.max(...values, 1);
  const w = 100;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, height - (v / max) * (height - 4) - 2]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="w-full mt-auto pt-2" style={{ height: height + 8 }} aria-hidden="true">
      <path d={`${d} L${w} ${height} L0 ${height} Z`} fill={color} opacity={0.1} />
      <path d={d} fill="none" stroke={color} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

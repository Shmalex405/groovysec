// Small pieces shared by the admin product sequences (agents, AI Footprint, AI
// Connector), drawn from frontend-mui's shared components: buttons
// (customizations/inputs.tsx), StatStrip, ChartCard / ChartLegend / RankedList,
// tabs, tables, LogoTile, SignalTag and the Snackbar. Tokens from
// shared-theme/themePrimitives.ts.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { T } from "./shell";

/* ── Tokens ────────────────────────────────────────────────────────────── */

export const TN = {
  success: { bg: "#E6F4EC", fg: "#18794E", dot: "#30A46C", ring: "#C4E5D2" },
  warning: { bg: "#FBF0DC", fg: "#8A5300", dot: "#D29A2E", ring: "#EFD9AE" },
  error: { bg: "#FDECEC", fg: "#C62A2F", dot: "#E5484D", ring: "#F4C9CB" },
  neutral: { bg: "#EEF0F4", fg: "#4A5268", dot: "#8B92A6", ring: "#DDE0E8" },
  primary: { bg: "#EEEEFC", fg: "#4B47B8", dot: "#5B5BD6", ring: "#D6D6F6" },
  info: { bg: "#EBF1FD", fg: "#3451B2", dot: "#3E63DD", ring: "#CBD8F8" },
} as const;
export type ToneKey = keyof typeof TN;

export const HAIR = { card: "rgba(0,0,45,.08)", row: "rgba(0,0,45,.06)", rail: "rgba(0,0,45,.10)" };

export const ELEV = {
  overlay:
    "0 0 0 1px rgba(0,0,0,.08), 0 1px 1px rgba(0,0,0,.02), 0 4px 8px -4px rgba(0,0,0,.04), 0 16px 24px -8px rgba(0,0,0,.06)",
  dialog:
    "0 0 0 1px rgba(0,0,0,.08), 0 1px 1px rgba(0,0,0,.02), 0 8px 16px -4px rgba(0,0,0,.04), 0 24px 32px -8px rgba(0,0,0,.06)",
  floating: "0 0 0 1px rgba(0,0,45,.10), 0 12px 32px rgba(16,20,32,.16), 0 2px 6px rgba(16,20,32,.06)",
  drawer: "0 0 0 1px rgba(0,0,45,.09), -12px 0 32px rgba(16,20,32,.12)",
  tile: "inset 0 0 0 1px rgba(0,9,50,.12), 0 1px 1px rgba(0,9,50,.05)",
};

const SECONDARY_SHADOW = "0 0 0 1px #D2D5DD, 0 1px 2px rgba(28,32,48,.10), inset 0 -1px 0 rgba(0,0,0,.08)";
const PRIMARY_SHADOW = "0 1px 2px rgba(40,40,120,.30), inset 0 -1px 0 rgba(0,0,0,.18), inset 0 1px 0 rgba(255,255,255,.18)";

/** The modal scrim (themePrimitives `scrim`). */
export const SCRIM = "rgba(17,19,28,.32)";

/* ── Icons (Material Rounded paths, as the app uses) ───────────────────── */

export const I = {
  check: "M9 16.17 5.53 12.7a.996.996 0 0 0-1.41 0c-.39.39-.39 1.02 0 1.41l4.18 4.18c.39.39 1.02.39 1.41 0L20.29 7.71c.39-.39.39-1.02 0-1.41a.996.996 0 0 0-1.41 0z",
  close: "M18.3 5.71a.996.996 0 0 0-1.41 0L12 10.59 7.11 5.7A.996.996 0 1 0 5.7 7.11L10.59 12 5.7 16.89a.996.996 0 1 0 1.41 1.41L12 13.41l4.89 4.89a.996.996 0 1 0 1.41-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4",
  warning: "M12 5.99 19.53 19H4.47zM2.74 18c-.77 1.33.19 3 1.73 3h15.06c1.54 0 2.5-1.67 1.73-3L13.73 4.99c-.77-1.33-2.69-1.33-3.46 0zM11 11v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1m0 5h2v2h-2z",
  refresh: "M17.65 6.35c-1.63-1.63-3.94-2.57-6.48-2.31-3.67.37-6.69 3.35-7.1 7.02C3.52 15.91 7.27 20 12 20c3.19 0 5.93-1.87 7.21-4.56.32-.67-.16-1.44-.9-1.44-.37 0-.72.2-.88.53-1.13 2.43-3.84 3.97-6.8 3.31-2.22-.49-4.01-2.3-4.48-4.52C5.31 9.44 8.26 6 12 6c1.66 0 3.14.69 4.22 1.78l-1.51 1.51c-.63.63-.19 1.71.7 1.71H19c.55 0 1-.45 1-1V6.41c0-.89-1.08-1.34-1.71-.71z",
  expand: "M15.88 9.29 12 13.17 8.12 9.29a.996.996 0 1 0-1.41 1.41l4.59 4.59c.39.39 1.02.39 1.41 0l4.59-4.59c.39-.39.39-1.02 0-1.41-.39-.38-1.03-.39-1.42 0",
  more: "M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2",
  add: "M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1",
  arrowDown: "M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z",
  download: "M16.59 9H15V4c0-.55-.45-1-1-1h-4c-.55 0-1 .45-1 1v5H7.41c-.89 0-1.34 1.08-.71 1.71l4.59 4.59c.39.39 1.02.39 1.41 0l4.59-4.59c.63-.63.19-1.71-.7-1.71M5 19c0 .55.45 1 1 1h12c.55 0 1-.45 1-1s-.45-1-1-1H6c-.55 0-1 .45-1 1",
};

export function Icon({ d, size = 16, color = "currentColor", style }: { d: string; size?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true" style={{ flex: "none", ...style }}>
      <path d={d} />
    </svg>
  );
}

export function SearchGlyph({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="#6B7389" strokeWidth="1.6" aria-hidden="true" style={{ flex: "none" }}>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </svg>
  );
}

export function LaptopGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#4A5268" strokeWidth="1.5" aria-hidden="true" style={{ flex: "none" }}>
      <rect x="3" y="3.5" width="10" height="7" rx="1.2" />
      <path d="M1.5 12.5h13" strokeLinecap="round" />
    </svg>
  );
}

/* ── Buttons ───────────────────────────────────────────────────────────── */

type BtnVariant = "contained" | "outlined" | "text" | "tonal";

/** MUI Button, Soft raised: 32px (28 small), 13/600, radius 8. */
export function Btn({
  variant = "outlined",
  tone = "primary",
  size = "medium",
  start,
  end,
  pressed = false,
  disabled = false,
  btnRef,
  style,
  children,
}: {
  variant?: BtnVariant;
  tone?: ToneKey;
  size?: "small" | "medium";
  start?: ReactNode;
  end?: ReactNode;
  pressed?: boolean;
  disabled?: boolean;
  btnRef?: Ref<HTMLSpanElement>;
  style?: CSSProperties;
  children: ReactNode;
}) {
  let look: CSSProperties;
  if (disabled) {
    look =
      variant === "tonal"
        ? { color: "#8D94A6", background: "#F1F2F5", boxShadow: "inset 0 0 0 1px rgba(0,0,45,.06)" }
        : variant === "text"
          ? { color: "#9AA1B4" }
          : { color: "#8D94A6", background: "#E3E6EC", boxShadow: "inset 0 0 0 1px rgba(0,0,45,.06)" };
  } else if (variant === "contained") {
    look = { color: "#fff", background: pressed ? "#4645BE" : "#5B5BD6", boxShadow: PRIMARY_SHADOW };
  } else if (variant === "tonal") {
    const t = TN[tone];
    look = {
      color: t.fg,
      background: t.bg,
      boxShadow: pressed ? `inset 0 0 0 1px ${t.ring}, inset 0 1px 2px rgba(0,0,0,.06)` : `inset 0 0 0 1px ${t.ring}`,
      filter: pressed ? "brightness(.96)" : undefined,
    };
  } else if (variant === "text") {
    look = { color: "#3A4156", background: pressed ? "rgba(0,0,45,.07)" : "transparent" };
  } else {
    look = { color: T.ink, background: pressed ? "#F1F2F6" : "#fff", boxShadow: SECONDARY_SHADOW };
  }
  return (
    <span
      ref={btnRef}
      className="inline-flex items-center justify-center whitespace-nowrap select-none"
      style={{
        minHeight: size === "small" ? 28 : 32,
        padding: size === "small" ? (variant === "text" ? "0 8px" : "0 10px") : variant === "text" ? "0 10px" : "0 12px",
        gap: 6,
        borderRadius: 8,
        fontSize: size === "small" ? 12.5 : 13,
        fontWeight: 600,
        lineHeight: 1.2,
        transform: pressed ? "scale(.97)" : undefined,
        transition: "transform 120ms ease, background-color 120ms ease, box-shadow 120ms ease, color 120ms ease",
        ...look,
        ...style,
      }}
    >
      {start}
      {children}
      {end}
    </span>
  );
}

/** Iris links are always underlined (ChartLink). */
export function IrisLink({ children, arrow = true, style }: { children: ReactNode; arrow?: boolean; style?: CSSProperties }) {
  return (
    <span
      className="whitespace-nowrap"
      style={{ fontSize: 13, fontWeight: 500, color: T.irisText, textDecoration: "underline", textUnderlineOffset: 2, ...style }}
    >
      {children}
      {arrow ? " →" : ""}
    </span>
  );
}

/** The 32px square ⋯ button (Settings and help). */
export function IconBtn({ d, btnRef, pressed }: { d: string; btnRef?: Ref<HTMLSpanElement>; pressed?: boolean }) {
  return (
    <span
      ref={btnRef}
      className="inline-flex items-center justify-center"
      style={{ width: 32, height: 32, borderRadius: 8, background: pressed ? "#F1F2F6" : "#fff", boxShadow: SECONDARY_SHADOW, color: T.ink }}
    >
      <Icon d={d} size={18} />
    </span>
  );
}

/* ── Placing popovers ──────────────────────────────────────────────────── */

/**
 * Where an element sits inside `root`, in the screen's own (unscaled) pixels,
 * from layout offsets: no wait for the scale or for animations, so a menu can
 * open on the frame it's needed (a frozen ?step=N frame included).
 */
export function useSpot(
  rootRef: React.RefObject<HTMLElement>,
  targetRef: React.RefObject<HTMLElement> | null,
  deps: unknown[],
  offset: { x: number; y: number } = { x: 0.5, y: 0.5 },
) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const root = rootRef.current;
      const el = targetRef?.current;
      if (!root || !el) return setPos(null);
      let x = 0;
      let y = 0;
      let n: HTMLElement | null = el;
      while (n && n !== root) {
        x += n.offsetLeft;
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      if (n !== root) return setPos(null);
      setPos({ x: x + el.offsetWidth * offset.x, y: y + el.offsetHeight * offset.y });
    };
    measure();
    const id = window.setTimeout(measure, 420);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return pos;
}

/* ── Counting numbers ──────────────────────────────────────────────────── */

/**
 * A number that counts to its new value (700 ms, ease-out). `instant` jumps
 * (used when a loop restarts). The first render shows the value as is, so a
 * frozen frame (?step=N) never shows a half-counted number.
 */
export function Tick({ value, instant = false, format }: { value: number; instant?: boolean; format?: (n: number) => string }) {
  const [shown, setShown] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    last.current = value;
    if (from === value) return;
    if (instant) {
      setShown(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const run = (t: number) => {
      const k = Math.min(1, (t - t0) / 700);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(from + (value - from) * e);
      if (k < 1) raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(raf);
      setShown(value);
    };
  }, [value, instant]);
  const n = Math.round(shown);
  return <>{format ? format(n) : n.toLocaleString("en-US")}</>;
}

/* ── StatStrip (one card, N cells split by hairlines) ──────────────────── */

export interface StripItem {
  key: string;
  label: ReactNode;
  value: ReactNode;
  note?: ReactNode;
  tone?: "default" | "error" | "warning" | "success";
  extra?: ReactNode;
}

const VALUE_COLOR = { default: "#1C2030", error: TN.error.fg, warning: TN.warning.fg, success: TN.success.fg };

export function StatStrip({ items, style }: { items: StripItem[]; style?: CSSProperties }) {
  return (
    <div
      className="grid bg-white overflow-hidden"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`, borderRadius: 12, boxShadow: T.cardShadow, ...style }}
    >
      {items.map((it) => (
        <div
          key={it.key}
          className="flex flex-col min-w-0"
          style={{ gap: 4, padding: "14px 16px", boxShadow: `-1px 0 0 ${HAIR.card}, 0 -1px 0 ${HAIR.card}` }}
        >
          <span style={{ fontSize: 12.5, color: "#565D73", lineHeight: 1.4 }}>{it.label}</span>
          <span
            style={{
              fontFamily: T.mono,
              fontVariantNumeric: "tabular-nums",
              fontSize: 24,
              fontWeight: 500,
              lineHeight: 1.15,
              color: VALUE_COLOR[it.tone ?? "default"],
              transition: "color 300ms",
            }}
          >
            {it.value}
          </span>
          {it.extra}
          {it.note ? <span style={{ fontSize: 12, color: "#6B7389", lineHeight: 1.45 }}>{it.note}</span> : null}
        </div>
      ))}
    </div>
  );
}

/** Mono, tabular numerals inside running text. */
export function Num({ children }: { children: ReactNode }) {
  return <span style={{ fontFamily: T.mono, fontVariantNumeric: "tabular-nums" }}>{children}</span>;
}

/* ── Tabs (MUI Tabs: 40px, 14px, selected ink 600 + 2px iris bar) ──────── */

export function PageTabs({
  tabs,
  value,
  gap = 0,
  padX = 12,
  tabRefs,
}: {
  tabs: { key: string; label: ReactNode }[];
  value: string;
  /** Gap between tabs (AI Footprint: 24px, no side padding). */
  gap?: number;
  padX?: number;
  tabRefs?: Record<string, Ref<HTMLSpanElement> | undefined>;
}) {
  return (
    <div className="flex items-end" style={{ gap, borderBottom: `1px solid ${HAIR.rail}`, minHeight: 40 }}>
      {tabs.map((t) => {
        const on = t.key === value;
        return (
          <span
            key={t.key}
            ref={tabRefs?.[t.key]}
            className="relative inline-flex items-center whitespace-nowrap"
            style={{ padding: `10px ${padX}px`, fontSize: 14, fontWeight: on ? 600 : 500, color: on ? T.ink : "#565D73", lineHeight: "20px" }}
          >
            {t.label}
            {on ? (
              <motion.span
                layoutId={`tab-bar-${tabs.map((x) => x.key).join("-")}`}
                className="absolute left-0 right-0 bottom-[-1px] h-[2px] rounded-[1px]"
                style={{ background: T.iris }}
                transition={{ duration: 0.3 }}
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
}

/* ── Tables (MUI Table, Soft raised) ───────────────────────────────────── */

export const TH: CSSProperties = {
  background: "#F8F9FB",
  color: "#565D73",
  fontWeight: 600,
  fontSize: 12,
  lineHeight: 1.4,
  padding: "9px 10px",
  whiteSpace: "nowrap",
  overflow: "hidden",
};

export const TD: CSSProperties = {
  color: "#333A4E",
  fontSize: 13,
  lineHeight: 1.45,
  padding: "6px 10px",
  minWidth: 0,
  overflow: "hidden",
  fontVariantNumeric: "tabular-nums",
};

export function Checkbox({ checked = false }: { checked?: boolean }) {
  return (
    <span
      className="inline-flex items-center justify-center"
      style={{
        width: 16,
        height: 16,
        borderRadius: 4,
        background: checked ? T.iris : "#fff",
        boxShadow: checked ? "none" : "inset 0 0 0 1.5px #B9BECB",
      }}
    >
      {checked ? <Icon d={I.check} size={13} color="#fff" /> : null}
    </span>
  );
}

/* ── Chips and tags ────────────────────────────────────────────────────── */

/** LogoTile's monogram (a logo that isn't available draws this). */
export function LogoTile({ name, size = 30, radius = 8 }: { name: string; size?: number; radius?: number }) {
  const words = name.replace(/[^A-Za-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const mono = words.length === 0 ? "?" : words.length === 1 ? words[0].slice(0, 2).toUpperCase() : (words[0][0] + words[1][0]).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center flex-none select-none"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: "#fff",
        boxShadow: ELEV.tile,
        color: "#4A5268",
        fontSize: Math.max(9, Math.round(size * 0.34)),
        fontWeight: 700,
        letterSpacing: "-0.01em",
        lineHeight: 1,
      }}
    >
      {mono}
    </span>
  );
}

const SIGNAL = {
  neutral: { bg: "#F1F2F6", fg: "#4A5268" },
  error: { bg: TN.error.bg, fg: TN.error.fg },
  warning: { bg: TN.warning.bg, fg: TN.warning.fg },
  success: { bg: TN.success.bg, fg: TN.success.fg },
};

/** SignalTag: Running, Network, MCP, "1 vuln" (20px, radius 6, 11.5/500). */
export function SignalTag({ label, tone = "neutral" }: { label: ReactNode; tone?: keyof typeof SIGNAL }) {
  const c = SIGNAL[tone];
  return (
    <span
      className="inline-flex items-center flex-none whitespace-nowrap"
      style={{ height: 20, padding: "0 6px", borderRadius: 6, fontSize: 11.5, fontWeight: 500, lineHeight: 1, background: c.bg, color: c.fg }}
    >
      {label}
    </span>
  );
}

/** A status pill that cross-fades when its label changes. */
export function Pill({ tone, label, dot = true }: { tone: ToneKey; label: string; dot?: boolean }) {
  const t = TN[tone];
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={label}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.28 }}
        className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded-full text-[12px] font-medium whitespace-nowrap"
        style={{ background: t.bg, color: t.fg }}
      >
        {dot ? <i className="block w-1.5 h-1.5 rounded-full" style={{ background: t.dot }} /> : null}
        {label}
      </motion.span>
    </AnimatePresence>
  );
}

/* ── Chart card bits (ChartCard, ChartLegend, RankedList) ──────────────── */

export function ChartCardShell({
  title,
  subtitle,
  actions,
  children,
  style,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div className="flex flex-col min-w-0 bg-white" style={{ borderRadius: 12, boxShadow: T.cardShadow, padding: "20px 22px", gap: 14, ...style }}>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <div style={{ fontSize: 15, fontWeight: 600, color: T.ink, lineHeight: 1.4, letterSpacing: "-0.005em" }}>{title}</div>
          {subtitle ? <div style={{ fontSize: 12.5, color: "#6B7389", marginTop: 1 }}>{subtitle}</div> : null}
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function Legend({ items }: { items: { label: string; color: string; total?: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center m-0 p-0 list-none" style={{ columnGap: 16, rowGap: 6, fontSize: 12.5, lineHeight: 1.4 }}>
      {items.map((it) => (
        <li key={it.label} className="flex items-center whitespace-nowrap" style={{ gap: 6, color: "#565D73" }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: it.color, flex: "none" }} />
          {it.label}
          {it.total ? <b style={{ fontWeight: 600, color: T.ink, fontVariantNumeric: "tabular-nums" }}>{it.total}</b> : null}
        </li>
      ))}
    </ul>
  );
}

/** RankedList, inline layout: label | stacked bar on one shared scale | value. */
export function RankedRows({
  rows,
  labelWidth = 150,
  barHeight = 8,
}: {
  rows: { key: string; label: string; segments: { value: number; color: string }[]; value: string }[];
  labelWidth?: number;
  barHeight?: number;
}) {
  const max = Math.max(1, ...rows.map((r) => r.segments.reduce((s, x) => s + x.value, 0)));
  return (
    <div className="flex flex-col" style={{ gap: 0 }}>
      {rows.map((r) => (
        <div key={r.key} className="grid items-center" style={{ gridTemplateColumns: `${labelWidth}px minmax(0,1fr) 48px`, columnGap: 12, padding: "5px 0" }}>
          <span className="truncate" style={{ fontSize: 13, color: "#565D73" }}>{r.label}</span>
          <span className="flex min-w-0" style={{ gap: 2, height: barHeight }}>
            {r.segments
              .filter((s) => s.value > 0)
              .map((s, i) => (
                <span key={i} className="block h-full rounded-full" style={{ width: `${(s.value / max) * 100}%`, minWidth: 3, background: s.color }} />
              ))}
          </span>
          <span className="text-right" style={{ fontSize: 13, color: T.ink, fontVariantNumeric: "tabular-nums" }}>{r.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Snackbar ──────────────────────────────────────────────────────────── */

/** The MUI Snackbar (bottom centre, ink surface, radius 12). */
export function Toast({ id, children }: { id: string | null; children?: ReactNode }) {
  return (
    <div className="absolute inset-x-0 bottom-6 z-40 flex justify-center pointer-events-none">
      <AnimatePresence>
        {id ? (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
            style={{
              maxWidth: 620,
              background: "#1C2030",
              color: "#F4F6F9",
              borderRadius: 12,
              boxShadow: ELEV.floating,
              padding: "12px 18px",
              fontSize: 13.5,
              lineHeight: 1.45,
            }}
          >
            {children}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** A page notice: the Snackbar holding a tinted, filled Alert (AI Footprint). */
export function AlertToast({ id, tone = "success", children }: { id: string | null; tone?: "success" | "info" | "warning"; children?: ReactNode }) {
  const t = TN[tone];
  return (
    <div className="absolute inset-x-0 bottom-6 z-40 flex justify-center pointer-events-none">
      <AnimatePresence>
        {id ? (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
            className="flex items-center"
            style={{
              maxWidth: 560,
              gap: 12,
              background: t.bg,
              color: t.fg,
              border: `1px solid ${t.ring}`,
              borderRadius: 12,
              boxShadow: ELEV.overlay,
              padding: "10px 12px 10px 16px",
              fontSize: 14,
              lineHeight: 1.45,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill={t.dot} aria-hidden="true" style={{ flex: "none" }}>
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m-2.71 14.29L5.7 12.7a.996.996 0 1 1 1.41-1.41L10 14.17l6.88-6.88a.996.996 0 1 1 1.41 1.41l-7.59 7.59c-.38.39-1.02.39-1.41 0" />
            </svg>
            <span className="flex-1">{children}</span>
            <Icon d={I.close} size={18} color={t.fg} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ── Fields ────────────────────────────────────────────────────────────── */

/** A search field drawn without a fieldset (fieldShadow). */
export function SearchField({ placeholder, width }: { placeholder: string; width: number }) {
  return (
    <span
      className="inline-flex items-center gap-2 bg-white"
      style={{ width, height: 32, padding: "0 10px", borderRadius: 8, boxShadow: "0 0 0 1px #D2D5DD, inset 0 1px 1px rgba(0,0,45,.04)", fontSize: 13, color: "#8B92A6" }}
    >
      <SearchGlyph />
      <span className="truncate">{placeholder}</span>
    </span>
  );
}

/** FilterSelect: "Label: value ▾" as a 32px secondary control. */
export function FilterChip({ label, value }: { label: string; value: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 whitespace-nowrap bg-white"
      style={{ height: 32, padding: "0 8px 0 10px", borderRadius: 8, boxShadow: SECONDARY_SHADOW, fontSize: 13, color: "#565D73" }}
    >
      {label}: <b style={{ fontWeight: 600, color: T.ink }}>{value}</b>
      <Icon d={I.expand} size={16} color="#6B7389" />
    </span>
  );
}

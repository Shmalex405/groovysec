// Shared kit for the product visuals: a frame that renders a screen at its real
// design size and scales it to fit, desktop-app and browser window chrome, and a
// small timeline engine that plays a sequence while it is on screen.
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/* ── ScaledFrame ─────────────────────────────────────────────────────────
   The screens are laid out at a fixed design width (the size the real app
   renders at) and scaled down as one picture, so type and spacing keep their
   true proportions at any viewport width. */
export function ScaledFrame({
  width,
  height,
  children,
  className,
}: {
  width: number;
  height: number;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / width);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div
      ref={ref}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          visibility: scale ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ── Window chrome ─────────────────────────────────────────────────────── */

function TrafficLights() {
  return (
    <span className="flex gap-2" aria-hidden="true">
      <i className="block w-3 h-3 rounded-full bg-[#ff5f57]" />
      <i className="block w-3 h-3 rounded-full bg-[#febc2e]" />
      <i className="block w-3 h-3 rounded-full bg-[#28c840]" />
    </span>
  );
}

/** The Whiteout AI admin app is a desktop app (Electron), so its screens sit in a desktop window. */
export function DesktopWindow({
  title = "Whiteout AI",
  children,
  style,
}: {
  title?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className="flex flex-col w-full h-full overflow-hidden rounded-[14px] bg-white"
      style={{
        boxShadow: "0 0 0 1px rgba(15,27,45,.10), 0 24px 60px -18px rgba(15,27,45,.35)",
        ...style,
      }}
    >
      <div className="relative flex items-center h-9 px-4 bg-[#e9edf3] border-b border-[#d5dce6] flex-none">
        <TrafficLights />
        <span
          className="absolute left-1/2 -translate-x-1/2 text-[13px] font-semibold text-[#4f607a]"
          style={{ fontFamily: "Inter, system-ui, sans-serif" }}
        >
          {title}
        </span>
      </div>
      <div className="relative flex-1 min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/** A Chromium-style browser window with the Whiteout extension pinned in the toolbar. */
export function BrowserWindow({
  url,
  tab,
  tabIcon,
  children,
  extensionActive = false,
}: {
  url: string;
  tab: string;
  tabIcon?: ReactNode;
  children: ReactNode;
  extensionActive?: boolean;
}) {
  return (
    <div
      className="flex flex-col w-full h-full overflow-hidden rounded-[14px] bg-white"
      style={{
        boxShadow: "0 0 0 1px rgba(15,27,45,.10), 0 24px 60px -18px rgba(15,27,45,.35)",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div className="flex items-end h-10 px-3 gap-3 bg-[#dfe3ea] flex-none">
        <span className="pb-3"><TrafficLights /></span>
        <span className="flex items-center gap-2 h-8 px-3 rounded-t-lg bg-white text-[12.5px] text-[#2b3a52] min-w-[200px]">
          {tabIcon}
          <span className="truncate">{tab}</span>
        </span>
      </div>
      <div className="flex items-center gap-3 h-11 px-4 bg-white border-b border-[#e3e7ee] flex-none">
        <span className="flex gap-3 text-[#8a96a8]" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M10 3L5 8l5 5" /></svg>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 3l5 5-5 5" /></svg>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M13 8a5 5 0 1 1-1.5-3.5M13 3v2.5h-2.5" /></svg>
        </span>
        <span className="flex-1 flex items-center gap-2 h-8 px-4 rounded-full bg-[#f1f3f6] text-[13px] text-[#2b3a52]">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#5b6b82" strokeWidth="1.8"><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
          {url}
        </span>
        <span
          className={cn(
            "relative flex items-center justify-center w-8 h-8 rounded-full transition-colors",
            extensionActive ? "bg-[#e3eefd]" : "bg-transparent",
          )}
          title="Whiteout AI"
        >
          <img src="/icononly_transparent_nobuffer.png" alt="" className="w-5 h-5" />
        </span>
      </div>
      <div className="relative flex-1 min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/* ── Sequence engine ───────────────────────────────────────────────────── */

export interface SeqStep {
  /** How long this frame holds, in ms. */
  ms: number;
  /** Which chapter (caption) this frame belongs to. */
  chapter: number;
}

/**
 * Plays steps in a loop while the sequence is in view. Reduced-motion users get
 * a single still frame (`still`) and no timers.
 */
export function useSequence(steps: SeqStep[], still: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  // ?step=N freezes every sequence on frame N (for screenshots and review).
  const frozen = useState(() => {
    if (typeof window === "undefined") return null;
    const v = new URLSearchParams(window.location.search).get("step");
    return v === null ? null : Math.min(Math.max(0, Number(v) || 0), steps.length - 1);
  })[0];
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || !inView || paused || frozen !== null) return;
    const t = window.setTimeout(() => setStep((s) => (s + 1) % steps.length), steps[step].ms);
    return () => window.clearTimeout(t);
  }, [step, inView, reduce, paused, steps, frozen]);

  const shown = frozen !== null ? frozen : reduce ? still : step;
  return {
    ref,
    step: shown,
    chapter: steps[shown].chapter,
    playing: !!inView && !reduce && !paused,
    reduce: !!reduce,
    paused,
    setPaused,
    /** Jump to the first frame of a chapter. */
    goChapter: (c: number) => {
      const i = steps.findIndex((s) => s.chapter === c);
      if (i >= 0) setStep(i);
    },
  };
}

/**
 * The caption rail under a sequence: numbered chapters, the current one lit
 * with a progress bar that fills over the chapter's duration.
 */
export function ChapterRail({
  chapters,
  steps,
  seq,
  accent = "#1A5FB4",
}: {
  chapters: string[];
  steps: SeqStep[];
  seq: ReturnType<typeof useSequence>;
  accent?: string;
}) {
  const chapterMs = chapters.map((_, c) =>
    steps.filter((s) => s.chapter === c).reduce((n, s) => n + s.ms, 0),
  );
  return (
    <ol className="grid gap-2 mt-4" style={{ gridTemplateColumns: `repeat(${chapters.length}, minmax(0, 1fr))` }}>
      {chapters.map((label, c) => {
        const on = c === seq.chapter;
        const past = c < seq.chapter;
        return (
          <li key={label}>
            <button
              type="button"
              onClick={() => seq.goChapter(c)}
              className="group w-full text-left"
              aria-current={on ? "step" : undefined}
            >
              <span className="block h-[3px] rounded-full bg-[#0F1B2D]/10 overflow-hidden">
                <span
                  key={on ? `on-${seq.step}-${c}` : `off-${c}`}
                  className="block h-full rounded-full"
                  style={{
                    background: accent,
                    width: past || (on && seq.reduce) ? "100%" : on ? "0%" : "0%",
                    animation:
                      on && seq.playing
                        ? `chapter-fill ${chapterMs[c]}ms linear forwards`
                        : undefined,
                  }}
                />
              </span>
              <span
                className={cn(
                  "hidden sm:flex gap-2 mt-2 text-[12.5px] leading-snug transition-colors",
                  on ? "text-[#0F1B2D] font-medium" : "text-[#6E7B8C] group-hover:text-[#0F1B2D]",
                )}
              >
                <span className="font-mono text-[11px] pt-px opacity-70">{String(c + 1).padStart(2, "0")}</span>
                <span>{label}</span>
              </span>
            </button>
          </li>
        );
      })}
      <li className="sm:hidden" style={{ gridColumn: "1 / -1" }}>
        <span className="flex gap-2 text-[13px] text-[#0F1B2D] font-medium">
          <span className="font-mono text-[11px] pt-px opacity-70">{String(seq.chapter + 1).padStart(2, "0")}</span>
          {chapters[seq.chapter]}
        </span>
      </li>
    </ol>
  );
}

/**
 * Where an element sits inside a scaled screen, in the screen's own (unscaled)
 * pixels, so a pointer can glide to a real button rather than a guessed spot.
 */
export function useAnchor(
  rootRef: React.RefObject<HTMLElement>,
  targetRef: React.RefObject<HTMLElement> | null,
  deps: unknown[],
  offset: { x: number; y: number } = { x: 0.5, y: 0.6 },
) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const measure = () => {
      const root = rootRef.current;
      const el = targetRef?.current;
      if (!root || !el) return setPos(null);
      const r = root.getBoundingClientRect();
      const t = el.getBoundingClientRect();
      const scale = r.width / root.offsetWidth || 1;
      setPos({
        x: (t.left - r.left + t.width * offset.x) / scale,
        y: (t.top - r.top + t.height * offset.y) / scale,
      });
    };
    // wait a frame so layout and entering animations have settled
    const id = window.setTimeout(measure, 380);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return pos;
}

/** A fake pointer that glides to a point in the scaled screen. */
export function Pointer({ x, y, down = false, visible = true }: { x: number; y: number; down?: boolean; visible?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="absolute z-50 pointer-events-none"
      style={{
        left: 0,
        top: 0,
        transform: `translate(${x}px, ${y}px) scale(${down ? 0.86 : 1})`,
        transition: "transform 700ms cubic-bezier(.4,.1,.2,1), opacity 300ms",
        opacity: visible ? 1 : 0,
      }}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35))" }}>
        <path d="M5 3l14 7.5-6.2 1.6L10 18.5z" fill="#0f1b2d" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

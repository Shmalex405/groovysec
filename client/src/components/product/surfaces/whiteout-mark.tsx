// The Whiteout mark as the browser extension and Desktop Guard draw it for the
// logo scan indicator (browser-extension/content_script.js GROOVYSEC_LOGO_*):
// six quads turned through twelve 30° steps, one fill per quad per tone.
import type { CSSProperties } from "react";

const QUADS: Record<string, [number, number][]> = {
  ol: [[15.86, -73.66], [17.92, -81.18], [0, -99.1], [0, -89.52]],
  od: [[-17.93, -81.18], [-15.87, -73.66], [0, -89.52], [0, -99.1]],
  ml: [[10.83, -55.33], [12.9, -62.85], [0, -75.74], [0, -66.16]],
  md: [[-12.9, -62.85], [-10.84, -55.33], [0, -66.16], [0, -75.74]],
  il: [[5.83, -37.08], [7.89, -44.6], [0, -52.49], [0, -42.9]],
  id: [[-7.89, -44.6], [-5.83, -37.08], [0, -42.9], [0, -52.48]],
};
const KEYS = ["ol", "od", "ml", "md", "il", "id"] as const;

export type MarkTone = "brand" | "green" | "red" | "amber" | "slate";
export const TONES: Record<MarkTone, string[]> = {
  brand: ["#0199d2", "#08548f", "#6aab16", "#097408", "#e89920", "#c46b01"],
  green: ["#6aab16", "#097408", "#8fc54a", "#3d8f12", "#b5d98a", "#6aab16"],
  red: ["#f04438", "#b42318", "#f97066", "#d92d20", "#fda29b", "#f04438"],
  amber: ["#e89920", "#c46b01", "#f5b546", "#dc8a0e", "#f8d08a", "#e89920"],
  slate: ["#98a2b3", "#667085", "#c0c6d0", "#8a94a6", "#d0d5dd", "#98a2b3"],
};
export const TIME_INK: Record<MarkTone, string> = {
  brand: "#08548f",
  green: "#097408",
  red: "#b42318",
  amber: "#b54708",
  slate: "#475467",
};

const PATHS: Record<string, string> = Object.fromEntries(
  KEYS.map((key) => {
    let d = "";
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      const c = Math.cos(a);
      const s = Math.sin(a);
      d += QUADS[key].map(([x, y], j) => `${j ? "L" : "M"}${(x * c - y * s).toFixed(2)} ${(x * s + y * c).toFixed(2)}`).join(" ") + "Z";
    }
    return [key, d];
  }),
);

export function WhiteoutMark({
  tone = "brand",
  size = 52,
  spin = false,
  time,
  style,
}: {
  tone?: MarkTone;
  size?: number;
  /** Turning while a check runs: one turn every 2.4 s. */
  spin?: boolean;
  /** "2.1s" in the middle once a verdict lands (the inner ring makes room). */
  time?: string;
  style?: CSSProperties;
}) {
  const fills = TONES[tone];
  return (
    <span className="relative inline-block flex-none" style={{ width: size, height: size, ...style }}>
      <svg
        viewBox="-100 -100 200 200"
        width={size}
        height={size}
        aria-hidden="true"
        style={{
          display: "block",
          overflow: "visible",
          filter: "drop-shadow(0 2px 5px rgba(0,0,0,.28))",
          animation: spin ? "wo-spin 2.4s linear infinite" : undefined,
        }}
      >
        {KEYS.map((k, i) => (
          <path
            key={k}
            d={PATHS[k]}
            style={{
              fill: fills[i],
              transition: `fill .45s ease ${i >= 4 ? 0.1 : i >= 2 ? 0.05 : 0}s, opacity .4s ease .2s`,
              opacity: time && i >= 4 ? 0 : 1,
              animation: spin ? `wo-pulse 1.2s ease-in-out ${Math.floor(i / 2) * 0.2}s infinite` : undefined,
            }}
          />
        ))}
      </svg>
      {time ? (
        <span
          className="absolute inset-0 flex items-center justify-center"
          style={{
            font: "700 12px system-ui, -apple-system, sans-serif",
            letterSpacing: "-0.2px",
            color: TIME_INK[tone],
            textShadow: "0 0 2px #fff,0 0 3px #fff,0 0 6px rgba(255,255,255,.95)",
            fontSize: Math.max(9, size * 0.23),
            animation: "wo-time .5s cubic-bezier(.34,1.56,.64,1) .3s both",
          }}
        >
          {time}
        </span>
      ) : null}
    </span>
  );
}

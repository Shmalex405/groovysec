// Prices in dollars or euros. Billing sells both at the same numbers
// (ai-governance-platform backend/app/services/billing/catalog.py: Standard
// $20 / €20 and Plus $40 / €40; a company picks USD or EUR at sign-up and it
// stays fixed), so the site shows the same figures with the visitor's symbol.
//
// The default comes from ?currency=usd|eur (for links sales sends), else the
// visitor's time zone: a European zone outside the UK, Russia, Belarus and
// Turkey, or the Canaries, Madeira or the Azores, shows euros. Nothing is
// stored: a pick on the switch lasts for the visit.
import { useSyncExternalStore } from "react";

export type Currency = "usd" | "eur";

const SYMBOL: Record<Currency, string> = { usd: "$", eur: "€" };

const NOT_EURO = new Set([
  "Europe/London", "Europe/Belfast", "Europe/Guernsey", "Europe/Isle_of_Man", "Europe/Jersey",
  "Europe/Moscow", "Europe/Kirov", "Europe/Volgograd", "Europe/Samara", "Europe/Saratov",
  "Europe/Ulyanovsk", "Europe/Astrakhan", "Europe/Kaliningrad", "Europe/Minsk", "Europe/Istanbul",
]);
const EURO_ATLANTIC = new Set(["Atlantic/Canary", "Atlantic/Madeira", "Atlantic/Azores"]);

function detect(): Currency {
  try {
    const asked = new URLSearchParams(window.location.search).get("currency")?.toLowerCase();
    if (asked === "usd" || asked === "eur") return asked;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    if ((tz.startsWith("Europe/") && !NOT_EURO.has(tz)) || EURO_ATLANTIC.has(tz)) return "eur";
  } catch {
    // No Intl or no window: dollars.
  }
  return "usd";
}

let current: Currency = typeof window === "undefined" ? "usd" : detect();
const listeners = new Set<() => void>();

export function setCurrency(next: Currency) {
  if (next === current) return;
  current = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useCurrency(): Currency {
  return useSyncExternalStore(subscribe, () => current, () => "usd" as Currency);
}

/** "$20", "€30,000", or with compact "€30K". */
export function money(amount: number, currency: Currency, compact = false): string {
  const n = compact && amount >= 1000 && amount % 1000 === 0 ? `${amount / 1000}K` : amount.toLocaleString("en-US");
  return `${SYMBOL[currency]}${n}`;
}

/** The $ / € switch. */
export function CurrencySwitch({ className = "" }: { className?: string }) {
  const c = useCurrency();
  const opt = (k: Currency, label: string) => (
    <button
      key={k}
      type="button"
      aria-pressed={c === k}
      onClick={() => setCurrency(k)}
      className={`px-3.5 py-1 rounded-full transition-colors ${
        c === k ? "bg-[#0F1B2D] text-white" : "text-[#51617A] hover:text-[#0F1B2D]"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Show prices in"
      className={`inline-flex rounded-full border border-[#0F1B2D]/12 bg-white/80 p-1 text-[13px] font-medium ${className}`}
    >
      {opt("usd", "$ USD")}
      {opt("eur", "€ EUR")}
    </div>
  );
}

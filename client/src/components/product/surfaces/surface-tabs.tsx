// Tabs over a product sequence: one scene per surface, the same product.
import { useState, type ComponentType, type ReactNode } from "react";
import { AppWindow, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { DesktopRedactionSequence, RedactionSequence } from "./redaction-sequence";

export type SurfaceTab = {
  key: string;
  label: string;
  sub: string;
  icon: ComponentType<{ className?: string }>;
  render: () => ReactNode;
};

export function SurfaceTabs({ tabs, initial, label }: { tabs: SurfaceTab[]; initial?: string; label: string }) {
  const [tab, setTab] = useState(initial ?? tabs[0].key);
  const active = tabs.find((t) => t.key === tab) ?? tabs[0];
  return (
    <div>
      <div role="tablist" aria-label={label} className={cn("grid gap-2 mb-5", tabs.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {tabs.map((t) => {
          const on = t.key === active.key;
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-3 text-left border transition-colors",
                on ? "border-[#1A5FB4]/40 bg-[#1A5FB4]/[0.08]" : "border-[#0F1B2D]/10 bg-white hover:bg-[#0F1B2D]/[0.03]",
              )}
            >
              <Icon className={cn("w-5 h-5 flex-none", on ? "text-[#1A5FB4]" : "text-[#6E7B8C]")} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#0F1B2D]">{t.label}</span>
                <span className="hidden sm:block text-xs text-[#6E7B8C] truncate">{t.sub}</span>
              </span>
            </button>
          );
        })}
      </div>
      {/* keyed so a switch starts the new scene from its first step */}
      <div key={active.key}>{active.render()}</div>
    </div>
  );
}

/** "In the flow": the same block card in the browser and in a desktop app. */
export function FlowShowcase({ initial = "browser" }: { initial?: "browser" | "desktop" }) {
  return (
    <SurfaceTabs
      label="Where Whiteout checks prompts"
      initial={initial}
      tabs={[
        { key: "browser", label: "In the browser", sub: "Code, HR and patient data in ChatGPT · browser extension", icon: Globe, render: () => <RedactionSequence /> },
        { key: "desktop", label: "In desktop apps", sub: "Finance, deals and HR in ChatGPT and Claude · Desktop Guard", icon: AppWindow, render: () => <DesktopRedactionSequence /> },
      ]}
    />
  );
}

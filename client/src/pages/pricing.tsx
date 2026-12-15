// Pricing: where plans start, the same product at every size, and where it
// runs. Starting points only ("from $20", "from $30,000 a year, 200 users
// included", over 1,000 a private quote): no per-person rate and no calculator,
// because pricing keeps improving at scale and a published rate becomes a
// "you said this on your website" line. Figures from the "Plans & Deployment
// Options" one-pager (November 2026). Indicative: the order form is the price.
// Customer-held data on shared plans: docs/feature-specs/shared-tier-customer-held-data.md
// (its wording rules: a security feature, no absolutes, the customer's AWS cost
// isn't part of the pitch).
// Dollars or euros at the same figures (billing sells both; see lib/currency):
// euros by default for European visitors, a $ / € switch above the plans.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, BadgeCheck, Check, Cloud, Cpu, Database, FileText, KeyRound, Server, Users, WifiOff } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { GradientButton } from "@/components/ui/gradient-button";
import { PageTransition, ScrollReveal } from "@/components/motion";
import { usePageMeta } from "@/lib/use-page-meta";
import { CurrencySwitch, money, useCurrency } from "@/lib/currency";
import { PageHero } from "@/components/site/page-hero";
import { CtaBand, SectionHeader } from "@/components/site/sections";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";


const ORBIT: TimelineItem[] = [
  { id: 1, icon: Users, title: "Standard", content: "Every prompt and file checked before it reaches an AI tool. For teams from five people, with your own database and key.", category: "SHARED", relatedIds: [2], status: "completed", energy: 80, tags: ["Monthly", "Per user"] },
  { id: 2, icon: FileText, title: "Plus", content: "Standard, plus the Whiteout AI Connector, so AI can work with your documents and sensitive content is held back.", category: "SHARED", relatedIds: [1, 3], status: "completed", energy: 88, tags: ["Monthly", "AI Connector"] },
  { id: 3, icon: Server, title: "Groovy-Hosted", content: "Servers, checking engine and database of your own, run for you by Groovy. 200 people included.", category: "YOUR OWN", relatedIds: [2, 4], status: "completed", energy: 94, tags: ["Annual", "Yours alone"] },
  { id: 4, icon: Cloud, title: "Client-Hosted", content: "The whole platform inside your own AWS account, run by your team. Built for regulated data.", category: "YOUR OWN", relatedIds: [3], status: "completed", energy: 92, tags: ["Annual", "Your AWS"] },
];

// The one-pager's "On every plan" rows.
const EVERY_PLAN = [
  "A database and encryption key for your company alone",
  // Not "self-hosted": on shared plans Groovy hosts the engine. The point is
  // that it's ours, and no third-party AI does the compliance checking.
  "Checked by our own Whiteout AI engine. Nothing goes to a third-party AI to be judged",
  "All 54 expert-written policies across 8 kinds of sensitive data",
  "Prompts and files checked before they reach 40+ AI tools",
  "Browser, Mac and Windows desktop apps, and coding tools",
  "Block, warn, or send a cleaned-up version of a risky prompt",
  "A full record of AI use, with compliance evidence",
];

function Note({ children }: { children: ReactNode }) {
  return <a href="#pricing-note" className="text-[#6E7B8C] font-normal ml-0.5" aria-label="See the pricing note">{children}</a>;
}

/** Where pricing starts: two columns, nothing else. */
function Plans() {
  const c = useCurrency();
  const col = (label: string, price: string, unit: string, lines: string[]) => (
    <div className="p-8 lg:p-10">
      <p className="microlabel-muted">{label}</p>
      <p className="mt-4 text-[#0F1B2D] leading-none">
        <span className="text-base text-[#51617A] mr-1.5">From</span>
        <span className="text-4xl lg:text-5xl font-semibold tracking-tight">{price}</span>
        <Note>*</Note>
      </p>
      <p className="mt-2 text-[15px] text-[#51617A]">{unit}</p>
      <ul className="mt-6 space-y-2.5">
        {lines.map((l) => (
          <li key={l} className="flex gap-2.5 text-[15.5px] text-[#0F1B2D] leading-snug">
            <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-[#1A5FB4] flex-none" />
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <ScrollReveal>
      <div className="card-surface rounded-2xl grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#0F1B2D]/10">
        {col("Shared plans", money(20, c), "per user, per month", [
          "Standard, or Plus with the AI Connector",
          "From five people, monthly, no setup fee",
          "Your data hosted by us, or in your own AWS account",
        ])}
        {col("A deployment of your own", money(30000, c), "per year, 200 users included", [
          "Groovy-Hosted, or Client-Hosted in your AWS account",
          "The AI Connector included",
          "Over 1,000 people: enterprise pricing, by private quote",
        ])}
      </div>
    </ScrollReveal>
  );
}

/** Five people or five thousand. */
function SameAtEverySize() {
  return (
    <ScrollReveal>
      <div className="card-surface rounded-2xl p-8 lg:p-10">
        <ul className="grid md:grid-cols-2 gap-x-10 gap-y-3.5">
          {EVERY_PLAN.map((t) => (
            <li key={t} className="flex gap-3 text-[16px] text-[#0F1B2D] leading-snug">
              <Check className="w-[18px] h-[18px] mt-0.5 flex-none text-[#2E7D32]" strokeWidth={3} />
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-8 pt-6 border-t border-[#0F1B2D]/10 flex gap-3 text-[16px] text-[#0F1B2D] leading-snug">
          <Cloud className="w-[18px] h-[18px] mt-0.5 flex-none text-[#1A5FB4]" />
          <span><b className="font-semibold">From five people up,</b> you can keep your data in your own AWS account, under a key you own.</span>
        </p>
      </div>
    </ScrollReveal>
  );
}

const WHERE: { label: string; cells: string[] }[] = [
  { label: "Checking engine and servers", cells: ["Shared, run by Groovy", "Yours alone, run by Groovy", "Yours alone, in your AWS account"] },
  { label: "Your database and key", cells: ["Yours alone, hosted by Groovy or in your AWS account", "Yours alone, hosted by Groovy", "In your AWS account"] },
  { label: "Who runs it", cells: ["Groovy", "Groovy", "Your team"] },
];

/** Where it runs and who holds the data: one clean table, Client-Hosted marked. */
function WhereItRuns() {
  const c = useCurrency();
  const rows = [
    ...WHERE,
    { label: "Starts at", cells: [`${money(20, c)} per user, per month`, `${money(30000, c)} per year`, `${money(30000, c)} per year`] },
  ];
  const head = ["Shared", "Groovy-Hosted", "Client-Hosted"];
  const hi = 2;
  return (
    <ScrollReveal>
      <div className="card-surface rounded-2xl overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-[#0F1B2D]/10">
              <th className="p-5 lg:px-7 w-[26%]" />
              {head.map((h, i) => (
                <th key={h} className={`p-5 lg:px-7 align-bottom ${i === hi ? "bg-[#1A5FB4]/[0.06]" : ""}`}>
                  {i === hi ? <span className="block mb-1.5 text-[10.5px] font-bold tracking-[0.14em] text-[#1A5FB4]">MOST PRIVATE</span> : null}
                  <span className="text-[17px] font-semibold text-[#0F1B2D]">{h}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={r.label} className={ri < rows.length - 1 ? "border-b border-[#0F1B2D]/10" : ""}>
                <th scope="row" className="p-5 lg:px-7 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#6E7B8C] align-top">{r.label}</th>
                {r.cells.map((c, i) => (
                  <td key={i} className={`p-5 lg:px-7 text-[15.5px] text-[#0F1B2D] leading-snug align-top ${i === hi ? "bg-[#1A5FB4]/[0.06] font-medium" : ""}`}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ScrollReveal>
  );
}

/** Customer-held data on a shared plan, and Client-Hosted: the two ways the data stays in the customer's AWS account. */
function YourAccount() {
  const inside: [typeof Server, string][] = [
    [Server, "Servers"],
    [Cpu, "Checking engine"],
    [Database, "Database"],
    [KeyRound, "Your key"],
  ];
  return (
    <div className="grid lg:grid-cols-2 gap-5">
      <ScrollReveal>
        <div className="card-surface rounded-2xl p-8 lg:p-10 h-full">
          <p className="microlabel" style={{ color: "#1A5FB4" }}>On a shared plan</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F1B2D]">Your data, in your own AWS account</h3>
          <p className="mt-3 text-[16px] text-[#51617A] leading-relaxed">
            Keep every stored copy of your prompts and AI activity in your own AWS account, sealed with a key you own and can withdraw. Our shared engine checks content in memory and keeps no copy.
          </p>
          <div className="mt-6 flex items-stretch gap-3">
            <div className="w-28 rounded-xl border border-[#0F1B2D]/10 bg-[#F4F7FB] p-2.5 flex flex-col items-center justify-center text-center gap-1.5">
              <img src="/icononly_transparent_nobuffer.png" alt="" className="w-7 h-7" />
              <p className="text-[12px] font-semibold text-[#0F1B2D] leading-tight">Shared engine</p>
              <p className="text-[11px] text-[#6E7B8C] leading-tight">Checks in memory</p>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 text-[#6E7B8C]">
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-center leading-tight">Private<br />link</span>
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="flex-1 rounded-xl border-2 border-dashed border-[#1A5FB4]/40 p-3.5">
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#1A5FB4]"><Cloud className="w-3.5 h-3.5" /> Your AWS account</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {([[Database, "Database"], [FileText, "Files"], [KeyRound, "Your key"]] as [typeof Server, string][]).map(([Icon, t]) => (
                  <div key={t} className="rounded-lg bg-[#F4F7FB] border border-[#0F1B2D]/10 px-2.5 py-2.5 flex items-center gap-2">
                    <Icon className="w-4 h-4 flex-none text-[#0F1B2D]" />
                    <span className="text-[13.5px] font-medium text-[#0F1B2D] leading-tight">{t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <ul className="mt-6 space-y-3">
            {[
              [Database, "Your database and file storage, in your account"],
              [KeyRound, "Your key. Withdraw our access at any time"],
              [Check, "The same price as every shared plan"],
            ].map(([Icon, t]) => {
              const I = Icon as typeof Check;
              return (
                <li key={t as string} className="flex gap-3 text-[16px] text-[#0F1B2D] leading-snug">
                  <I className="w-[18px] h-[18px] mt-0.5 flex-none text-[#1A5FB4]" strokeWidth={2.5} />
                  {t as string}
                </li>
              );
            })}
          </ul>
        </div>
      </ScrollReveal>
      <ScrollReveal>
        <div className="card-surface rounded-2xl p-8 lg:p-10 h-full" style={{ borderColor: "rgba(26,95,180,.35)" }}>
          <p className="microlabel" style={{ color: "#1A5FB4" }}>Client-Hosted</p>
          <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F1B2D]">The whole platform, inside your AWS account</h3>
          <div className="mt-6 flex items-stretch gap-3">
            <div className="flex-1 rounded-xl border-2 border-dashed border-[#1A5FB4]/40 p-3.5">
              <p className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#1A5FB4]"><Cloud className="w-3.5 h-3.5" /> Your AWS account</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {inside.map(([Icon, t]) => (
                  <div key={t} className="rounded-lg bg-[#F4F7FB] border border-[#0F1B2D]/10 px-2.5 py-2.5 flex items-center gap-2">
                    <Icon className="w-4 h-4 flex-none text-[#0F1B2D]" />
                    <span className="text-[13.5px] font-medium text-[#0F1B2D] leading-tight">{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 text-[#6E7B8C]">
              <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-center leading-tight">Licence<br />check</span>
              <ArrowRight className="w-4 h-4" />
            </div>
            <div className="w-24 rounded-xl border border-[#0F1B2D]/10 bg-[#F4F7FB] p-2.5 flex flex-col items-center justify-center text-center gap-1.5">
              <img src="/icononly_transparent_nobuffer.png" alt="" className="w-7 h-7" />
              <p className="text-[12px] font-semibold text-[#0F1B2D] leading-tight">Groovy Security</p>
            </div>
          </div>
          <ul className="mt-6 space-y-3">
            {[
              [BadgeCheck, "Groovy sees a licence check and your seat count. Numbers, never names"],
              [WifiOff, "Or nothing at all: air-gapped installs never call home"],
              [KeyRound, "Your key, your team. Installed from a signed release"],
            ].map(([Icon, t]) => {
              const I = Icon as typeof Check;
              return (
                <li key={t as string} className="flex gap-3 text-[16px] text-[#0F1B2D] leading-snug">
                  <I className="w-[18px] h-[18px] mt-0.5 flex-none text-[#1A5FB4]" strokeWidth={2.5} />
                  {t as string}
                </li>
              );
            })}
          </ul>
        </div>
      </ScrollReveal>
    </div>
  );
}

export default function Pricing() {
  usePageMeta(
    "Whiteout AI Pricing — From $20 Per User, Less Past 200",
    "Whiteout AI starts at $20 per user per month. A deployment of your own starts at $30,000 a year with 200 users and the AI Connector included. Run it shared, hosted by Groovy, or inside your own AWS account.",
  );
  const c = useCurrency();
  return (
    <PageTransition>
      <AuroraBackground variant="bluegreen" className="min-h-screen">
        <Navigation />
        <PageHero
          badge="Pricing"
          title={
            <>
              Start at {money(20, c)}.
              <span className="block">Grow Past 200.</span>
              <span className="block">
                <span className="text-[#1A5FB4]">Pay Less Per Person.</span>
              </span>
            </>
          }
          lead={`Five people or five thousand, every plan gets the same engine, all 54 expert-written policies and a database and key of your own. Past 200 people, a deployment of your own starts at ${money(30000, c)} a year.`}
          actions={
            <>
              <Link href="/demo">
                <GradientButton variant="blue">Get your price <ArrowRight className="w-4 h-4 ml-2" /></GradientButton>
              </Link>
              <Link href="/tour">
                <GradientButton variant="white">See what you get</GradientButton>
              </Link>
            </>
          }
          orbit={ORBIT}
        />

        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader eyebrow="Pricing" title="Where it starts" />
            <div className="-mt-4 mb-6 flex justify-center">
              <CurrencySwitch />
            </div>
            <Plans />
            <p className="mt-6 text-center">
              <a
                href={`/Whiteout_AI_Plans_and_Deployment_Options${c === "eur" ? "_EUR" : ""}.pdf?v=2026-12-15`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[15px] font-medium text-[#1A5FB4] hover:underline underline-offset-4"
              >
                <FileText className="w-4 h-4" />
                Every plan and deployment option on one page (PDF)
              </a>
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Five people or five thousand"
              title="The same Whiteout at every size"
              lead="Nothing that keeps you safe sits behind a bigger plan."
            />
            <SameAtEverySize />
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Where it runs"
              title="Your data, held where you decide"
              lead="Shared and run by us, servers of your own, or the whole platform inside your AWS account."
            />
            <WhereItRuns />
            <div className="mt-5">
              <YourAccount />
            </div>
          </div>
          <p id="pricing-note" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 text-[13px] text-[#6E7B8C] scroll-mt-24">
            * Prices shown are indicative and mark where plans start. Your price is confirmed in your order form, and depends on your deployment, region and how your teams use it. Prices are in US dollars or euros, your choice, and exclude tax and VAT. Shared plans have a 5-user minimum and no setup fee. A deployment of your own is annual and starts with 200 users included; over 1,000 users, pricing is a private quote. Support and onboarding are quoted separately. AWS bills anything in your own AWS account to you.
          </p>
        </section>

        <CtaBand title="Get your exact price in one call" body="Tell us how many people use AI, which tools they use and where your data should live. We'll size it with you." />
        <Footer />
      </AuroraBackground>
    </PageTransition>
  );
}

// Two sequences for "Agents, supervised", beyond the admin console. In both,
// the person who decides is not the person whose agent asked:
// 1. Computer: Jordan's Claude Code pauses on a production change. Jordan's
//    own Desktop Guard card says it's waiting on the approver group (no
//    buttons: Jordan can't approve it). Emma, an approver, is writing a doc;
//    Desktop Guard's inbox (GET /approvals?scope=mine, every 15 s) puts the
//    card over it; Touch ID signs the decision; Jordan's agent continues, once.
// 2. Phone: Jordan's Claude Desktop, through the Whiteout connector, wants to
//    post outside the company; Emma gets a Slack DM on their phone, reviews
//    the request in the Whiteout AI app and approves; the post goes out.
// Messages the agent sees come from evaluate.message_for_agent and
// approvals.decided_message; card, Slack and page copy from the clients
// (AgentApprovalRules.cardTitle / outcomeText, delivery.py, approval_pages.py).
import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChapterRail, Pointer, ScaledFrame, useAnchor, useSequence, type SeqStep } from "../kit";
import {
  ChatIcon,
  DecisionPage,
  DgApprovalCard,
  MacDesktop,
  MacWindow,
  Phone,
  SlackApprovalMessage,
  Tap,
  TouchIdSheet,
} from "./approval-parts";

const W = 1280;
const H = 860;

/** Whose screen this is: a caption over the scene, not product UI. */
function DeviceTag({ name, role, initials, color, style }: { name: string; role: string; initials: string; color: string; style?: React.CSSProperties }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.35 }}
      className="absolute z-[60] flex items-center gap-2.5 rounded-full pl-1.5 pr-4 py-1.5"
      style={{ background: "rgba(15,27,45,.88)", color: "#fff", boxShadow: "0 10px 24px -10px rgba(15,27,45,.6)", fontFamily: "Inter, system-ui, sans-serif", ...style }}
    >
      <span className="w-8 h-8 rounded-full flex items-center justify-center text-[12.5px] font-bold" style={{ background: color }}>{initials}</span>
      <span className="text-[15px] font-semibold whitespace-nowrap">
        {name}
        <span className="font-normal" style={{ color: "rgba(255,255,255,.7)" }}> · {role}</span>
      </span>
    </motion.div>
  );
}

const JORDAN = { initials: "JR", color: "#1A5FB4" };
const EMMA = { initials: "EW", color: "#5B5BD6" };

/* ════════════════════ 1. A teammate's coding agent, approved on your Mac ════════════════════ */

const IDE_CHAPTERS = [
  "Jordan's Claude Code pauses on a production change",
  "The request pops up on Emma's Mac, mid-task",
  "Emma approves once, confirmed with Touch ID",
  "Jordan's agent continues, once",
];
const IDE_STEPS: SeqStep[] = [
  { ms: 2400, chapter: 0 }, // 0 Jordan: Claude Code runs; hook running
  { ms: 3200, chapter: 0 }, // 1 Jordan: held; Jordan's own card waits on the approver group
  { ms: 1500, chapter: 1 }, // 2 Emma's Mac: writing a doc
  { ms: 2900, chapter: 1 }, // 3 the card slides in over it; pointer to Approve once
  { ms: 2200, chapter: 2 }, // 4 Touch ID sheet
  { ms: 1600, chapter: 2 }, // 5 Emma's card: approved
  { ms: 3800, chapter: 3 }, // 6 Jordan: approved, apply runs
];

const MONO = "'JetBrains Mono', ui-monospace, Menlo, monospace";

function TermLine({ children, color = "#3b3b3b", indent = 0 }: { children: React.ReactNode; color?: string; indent?: number }) {
  return <div style={{ color, paddingLeft: indent * 14, whiteSpace: "pre-wrap" }}>{children}</div>;
}

function VsCode({ step }: { step: number }) {
  const held = step >= 1;
  const approved = step >= 6;
  return (
    <div className="flex h-full text-[12.5px]" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      {/* activity bar + explorer */}
      <div className="w-11 flex-none flex flex-col items-center gap-4 pt-3" style={{ background: "#f8f8f8", borderRight: "1px solid #e5e5e5" }}>
        {[0, 1, 2, 3].map((i) => <span key={i} className="w-5 h-5 rounded" style={{ background: i === 0 ? "#c7c7cc" : "#dedee2" }} />)}
      </div>
      <div className="w-[190px] flex-none py-2" style={{ background: "#f8f8f8", borderRight: "1px solid #e5e5e5", color: "#3b3b3b" }}>
        <div className="px-3 pb-1 text-[11px] font-semibold tracking-wide" style={{ color: "#6b6b6b" }}>EXPLORER</div>
        {["▾ infra", "  ▾ prod", "      main.tf", "      network.tf", "      variables.tf", "  ▸ staging", "▸ services", "  README.md"].map((f, i) => (
          <div key={i} className="px-3 py-[3px] whitespace-pre" style={{ background: i === 3 ? "#e4e6f1" : undefined }}>{f}</div>
        ))}
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-8 flex items-end px-2 gap-1 flex-none" style={{ background: "#f8f8f8", borderBottom: "1px solid #e5e5e5" }}>
          <span className="px-3 h-7 flex items-center bg-white text-[12px]" style={{ borderTop: "1px solid #5b5bd6" }}>network.tf</span>
        </div>
        <div className="flex-1 min-h-0 px-4 py-3 bg-white" style={{ fontFamily: MONO, fontSize: 12, lineHeight: 1.6, color: "#1f1f1f" }}>
          {[
            ['resource "aws_security_group_rule" "api_ingress" {', "#0000ff"],
            ['  type              = "ingress"', "#1f1f1f"],
            ["  from_port         = 443", "#1f1f1f"],
            ['  cidr_blocks       = ["10.20.0.0/16"]', "#1f1f1f"],
            ["}", "#0000ff"],
          ].map(([t, c], i) => (
            <div key={i} className="flex gap-4"><span style={{ color: "#a0a0a0", width: 16, textAlign: "right" }}>{i + 12}</span><span style={{ color: c }}>{t}</span></div>
          ))}
        </div>
        {/* terminal panel */}
        <div className="flex-none h-[360px] flex flex-col" style={{ borderTop: "1px solid #e5e5e5" }}>
          <div className="h-8 flex items-center gap-5 px-4 text-[11px] font-semibold tracking-wide flex-none" style={{ color: "#6b6b6b" }}>
            <span>PROBLEMS</span><span>OUTPUT</span><span style={{ color: "#1f1f1f", borderBottom: "1px solid #5b5bd6", paddingBottom: 4 }}>TERMINAL</span>
            <span className="ml-auto font-normal" style={{ fontFamily: MONO }}>claude</span>
          </div>
          <div className="flex-1 min-h-0 px-4 pb-3 overflow-hidden" style={{ fontFamily: MONO, fontSize: 12, lineHeight: 1.6 }}>
            <TermLine color="#6b6b6b">{"> Apply the networking changes in infra/prod. The plan looked clean."}</TermLine>
            <div className="h-2" />
            <TermLine><span style={{ color: "#16a34a" }}>⏺</span> The plan adds 2 security group rules and updates 1 listener. Applying now.</TermLine>
            <div className="h-2" />
            <TermLine><span style={{ color: "#16a34a" }}>⏺</span> <b>Bash</b>(terraform -chdir=infra/prod apply -auto-approve)</TermLine>
            {!held ? (
              <TermLine indent={1} color="#6b6b6b">⎿  Running PreToolUse hook…</TermLine>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <TermLine indent={1} color="#9a6700">⎿  Whiteout: this action needs approval before it can run.</TermLine>
                <TermLine indent={2} color="#9a6700">Request A-8M2R · Run terraform apply in prod-us-east</TermLine>
                <TermLine indent={2} color="#9a6700">Waiting on: approver group · expires in 15 min</TermLine>
              </motion.div>
            )}
            {approved ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
                <TermLine indent={1} color="#16a34a">⎿  Whiteout: request A-8M2R was approved. Go ahead.</TermLine>
                <TermLine indent={2} color="#3b3b3b">aws_security_group_rule.api_ingress: Creation complete after 2s</TermLine>
                <TermLine indent={2} color="#3b3b3b">aws_lb_listener.api: Modifications complete after 4s</TermLine>
                <TermLine indent={2} color="#16a34a">Apply complete! Resources: 2 added, 1 changed, 0 destroyed.</TermLine>
                <div className="h-2" />
                <TermLine><span style={{ color: "#16a34a" }}>⏺</span> Applied. Both rules are live and the listener now forwards to the new target group.</TermLine>
              </motion.div>
            ) : held ? (
              <TermLine indent={1} color="#6b6b6b"><span style={{ animation: "wo-pulse 1.2s ease-in-out infinite" }}>✻ Waiting for approval…</span></TermLine>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function DocApp() {
  return (
    <div className="h-full bg-white px-16 py-10 text-[15px] leading-[1.7]" style={{ color: "#1d1d1f", fontFamily: "Georgia, 'Times New Roman', serif" }}>
      <div className="text-[26px] font-bold mb-4" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>Q1 platform roadmap</div>
      <p className="mb-3">Our first priority this quarter is moving the public API behind the new load balancer, so partner traffic stops sharing capacity with internal tools.</p>
      <p className="mb-3">Second, we finish the move to managed databases in both regions and retire the last self-run Postgres cluster.</p>
      <p>Third, every coding agent the team uses runs with Whiteout's action rules on, so production changes always have a person<span className="inline-block w-[2px] h-[1.1em] align-[-3px] bg-[#1d1d1f] ml-px" style={{ animation: "wo-caret 1s steps(1) infinite" }} /></p>
    </div>
  );
}

const IDE_SUMMARY = "Run terraform apply in prod-us-east";
const IDE_WHY = { label: "Why", value: "Production changes need a platform lead" };
const IDE_CONTROL = { label: "Control", value: "Bash · terraform -chdir=infra/prod apply" };
const IDE_REQUEST = { label: "Request", value: "A-8M2R", mono: true };

function SlideIn({ id, children, style }: { id: string; children: React.ReactNode; style: React.CSSProperties }) {
  return (
    <motion.div key={id} className="absolute z-40" style={style}
      initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
      {children}
    </motion.div>
  );
}

export function IdeApprovalScreen({ step, pointer = true }: { step: number; pointer?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const approveRef = useRef<HTMLSpanElement>(null);
  const onEmma = step >= 2 && step <= 5;
  const pos = useAnchor(rootRef, step === 3 ? approveRef : null, [step]);
  return (
    <div ref={rootRef} className="relative w-full h-full">
      <AnimatePresence initial={false}>
        {onEmma ? (
          <motion.div key="emma" className="absolute inset-0" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
            <MacDesktop app="Pages">
              <MacWindow title="Q1 platform roadmap" x={150} y={52} w={820} h={720}>
                <DocApp />
              </MacWindow>
              <AnimatePresence>
                {step >= 3 ? (
                  <SlideIn id="emma-card" style={{ right: 24, top: 44 }}>
                    <DgApprovalCard
                      title="An agent is waiting for your approval"
                      summary={IDE_SUMMARY}
                      rows={[IDE_WHY, IDE_CONTROL, IDE_REQUEST]}
                      left="14:38"
                      phase={step === 3 ? "ready" : step === 4 ? "signing" : "done"}
                      note={step === 4 ? "Confirm with Touch ID…" : "Approved — the agent continues."}
                      outcome="approved"
                      pressed={step === 3 ? undefined : "approve"}
                      approveRef={approveRef}
                    />
                  </SlideIn>
                ) : null}
              </AnimatePresence>
              <AnimatePresence>
                {step === 4 ? (
                  <motion.div key="touch" className="absolute z-50" style={{ left: "50%", top: 150, marginLeft: -180 }}
                    initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
                    <TouchIdSheet summary={IDE_SUMMARY} code="A-8M2R" scanning />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </MacDesktop>
          </motion.div>
        ) : (
          <motion.div key="jordan" className="absolute inset-0" initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}>
            <MacDesktop app="Code">
              <MacWindow title="network.tf — acme-infra" x={28} y={44} w={980} h={740}>
                <VsCode step={step} />
              </MacWindow>
              <AnimatePresence>
                {step >= 1 ? (
                  <SlideIn id="jordan-card" style={{ right: 24, top: 44 }}>
                    <DgApprovalCard
                      title="Claude Code is waiting for approval"
                      summary={IDE_SUMMARY}
                      rows={[IDE_WHY, IDE_CONTROL, { label: "Waiting on", value: "approver group" }, IDE_REQUEST]}
                      left="14:56"
                      canDecide={false}
                      phase={step >= 6 ? "done" : "ready"}
                      note="Approved — the agent continues."
                      outcome="approved"
                    />
                  </SlideIn>
                ) : null}
              </AnimatePresence>
            </MacDesktop>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        {onEmma ? (
          <DeviceTag key="t-emma" name="Emma's Mac" role="approving Jordan's request" {...EMMA} style={{ left: 24, bottom: 22 }} />
        ) : (
          <DeviceTag key="t-jordan" name="Jordan's Mac" role="runs the agent" {...JORDAN} style={{ left: 24, bottom: 22 }} />
        )}
      </AnimatePresence>
      {pointer ? <Pointer x={pos?.x ?? 700} y={pos?.y ?? 520} visible={!!pos} /> : null}
    </div>
  );
}

export function IdeApprovalSequence({ rail = true }: { rail?: boolean }) {
  const seq = useSequence(IDE_STEPS, 3);
  return (
    <div ref={seq.ref}>
      <ScaledFrame width={W} height={H}>
        <IdeApprovalScreen step={seq.step} pointer={!seq.reduce} />
      </ScaledFrame>
      {rail ? <ChapterRail chapters={IDE_CHAPTERS} steps={IDE_STEPS} seq={seq} accent="#5B5BD6" /> : null}
    </div>
  );
}

/* ════════════════════ 2. A teammate's desktop app, approved from your phone ════════════════════ */

const PHONE_CHAPTERS = [
  "Jordan's Claude Desktop wants to post outside the company",
  "Emma, the approver, gets a Slack message on their phone",
  "Emma reviews the request and approves it once",
  "Jordan's post goes out, exactly as approved",
];
const PHONE_STEPS: SeqStep[] = [
  { ms: 2400, chapter: 0 }, // 0 user asks; tool running
  { ms: 2800, chapter: 0 }, // 1 held; lock-screen notification
  { ms: 2600, chapter: 1 }, // 2 Slack DM, tap Review and decide
  { ms: 2900, chapter: 2 }, // 3 decision page, note typed, tap Approve once
  { ms: 1900, chapter: 2 }, // 4 Approved
  { ms: 3600, chapter: 3 }, // 5 Claude Desktop posts
];

function ClaudeDesktop({ step }: { step: number }) {
  const held = step >= 1;
  const posted = step >= 5;
  return (
    <div className="flex h-full" style={{ fontFamily: "Inter, system-ui, sans-serif", color: "#1f1e1d", background: "#faf9f5" }}>
      <aside className="w-[200px] flex-none p-3 text-[13px] flex flex-col gap-1" style={{ background: "#f3f1ea", borderRight: "1px solid #e8e5dc" }}>
        <span className="h-8 px-2 flex items-center font-medium">+ New chat</span>
        <span className="mt-3 px-2 text-[11.5px]" style={{ color: "#8a877e" }}>Recents</span>
        {["Launch recap", "Partner FAQ draft", "Q1 hiring plan"].map((t, i) => (
          <span key={t} className="h-8 px-2 flex items-center rounded-md truncate" style={{ background: i === 0 ? "#e9e6dc" : undefined }}>{t}</span>
        ))}
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-11 flex items-center px-5 text-[13.5px] font-medium flex-none" style={{ borderBottom: "1px solid #ece9e0" }}>Launch recap</div>
        <div className="flex-1 min-h-0 overflow-hidden px-8 pt-5 flex flex-col gap-4 text-[14.5px] leading-[1.6]">
          <div className="self-end max-w-[78%] rounded-2xl px-4 py-2.5" style={{ background: "#ebe8df" }}>
            Post the launch recap in #acme-shared so the Acme team sees it.
          </div>
          <div>I'll post the recap to #acme-shared.</div>
          <div className="rounded-xl text-[12.5px]" style={{ border: "1px solid #e4e1d7", background: "#fff" }}>
            <div className="flex items-center gap-2 px-3 py-2">
              <img src="/icononly_transparent_nobuffer.png" alt="" className="w-4 h-4" />
              <span style={{ fontFamily: MONO }}>slack_post_message</span>
              <span style={{ color: "#8a877e" }}>Whiteout AI</span>
              <span className="ml-auto font-medium" style={{ color: !held ? "#8a877e" : posted ? "#16a34a" : "#9a6700" }}>
                {!held ? "Running…" : posted ? "✓ Posted" : "Needs approval · A-7F2Q"}
              </span>
            </div>
            {held && !posted ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-3 py-2.5 text-[12px] leading-[1.55]" style={{ borderTop: "1px solid #eeebe2", fontFamily: MONO, color: "#9a6700", background: "#fffbeb" }}>
                Whiteout: this action needs approval before it can run.<br />
                &nbsp;&nbsp;Request A-7F2Q · Post 1 message to #acme-shared (Slack Connect)<br />
                &nbsp;&nbsp;Waiting on: emma.williams@acme.com · expires in 15 min
              </motion.div>
            ) : null}
          </div>
          {held && !posted ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
              This post goes outside the company, so it needs Emma's approval first. Request A-7F2Q is waiting; I'll post it as soon as it's approved.
            </motion.div>
          ) : null}
          {posted ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
              <div className="self-end max-w-[78%] rounded-2xl px-4 py-2.5" style={{ background: "#ebe8df" }}>Emma approved it. Go ahead.</div>
              <div>Posted to #acme-shared. Request A-7F2Q was approved once, so this exact message went out and nothing else.</div>
            </motion.div>
          ) : null}
        </div>
        <div className="flex-none px-8 pb-5">
          <div className="rounded-2xl px-4 py-3 text-[14px]" style={{ background: "#fff", border: "1px solid #e4e1d7", color: "#8a877e" }}>Reply to Claude…</div>
        </div>
      </div>
    </div>
  );
}

function LockScreen({ notify }: { notify: boolean }) {
  return (
    <div className="absolute inset-0" style={{ background: "linear-gradient(170deg, #2b4a7a 0%, #5b6fa8 45%, #c99a7a 100%)" }}>
      <div className="absolute top-[86px] left-0 right-0 text-center text-white">
        <div className="text-[17px] font-semibold opacity-90">Tuesday 15 December</div>
        <div className="text-[86px] font-semibold leading-none mt-1 tracking-tight">10:14</div>
      </div>
      <AnimatePresence>
        {notify ? (
          <motion.div key="n" initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="absolute left-3 right-3 top-[300px] rounded-[22px] px-3.5 py-3 flex gap-3" style={{ background: "rgba(245,245,247,.82)", backdropFilter: "blur(20px)" }}>
            <ChatIcon size={38} />
            <div className="min-w-0 text-[14px] leading-[1.3]" style={{ color: "#1d1d1f" }}>
              <div className="flex justify-between"><b>Whiteout AI</b><span className="text-[12px]" style={{ color: "#6e6e73" }}>now</span></div>
              <div>Approval needed · A-7F2Q: Post 1 message to #acme-shared (Slack Connect)</div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function SlackDm({ pressedRef, pressed }: { pressedRef: React.Ref<HTMLSpanElement>; pressed: boolean }) {
  return (
    <div className="absolute inset-0 bg-white pt-[50px]">
      <div className="h-12 flex items-center gap-2 px-4 text-[16px] font-bold" style={{ borderBottom: "1px solid #ececec" }}>
        <span style={{ color: "#1264a3" }}>‹</span> Whiteout AI
      </div>
      <div className="pt-2">
        <SlackApprovalMessage code="A-7F2Q" who="jordan.reyes@acme.com" agent="Claude Desktop via the Whiteout connector"
          what="Post 1 message to #acme-shared (Slack Connect)" rule="Posts outside the company need a lead" mins={14}
          buttonRef={pressedRef} pressed={pressed} />
      </div>
    </div>
  );
}

export function PhoneApprovalScreen({ step }: { step: number }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLSpanElement>(null);
  const approveRef = useRef<HTMLSpanElement>(null);
  const tapTarget = step === 2 ? reviewRef : step === 3 ? approveRef : null;
  const tap = useAnchor(rootRef, tapTarget, [step]);
  return (
    <div ref={rootRef} className="relative w-full h-full">
      <MacDesktop app="Claude">
        <MacWindow title="Claude" x={28} y={44} w={800} h={740}>
          <ClaudeDesktop step={step} />
        </MacWindow>
        <div className="absolute z-30" style={{ right: 40, top: 42, transform: "scale(.87)", transformOrigin: "top right" }}>
          <Phone dark={step <= 1} backTo={step >= 3 && step <= 4 ? "Slack" : undefined}>
            <AnimatePresence mode="wait" initial={false}>
              {step <= 1 || step === 5 ? (
                <motion.div key="lock" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <LockScreen notify={step === 1} />
                </motion.div>
              ) : step === 2 ? (
                <motion.div key="slack" className="absolute inset-0" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                  <SlackDm pressedRef={reviewRef} pressed={false} />
                </motion.div>
              ) : (
                <motion.div key="page" className="absolute inset-0 pt-[50px]" style={{ background: "#f4f6f9" }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                  {/* the Whiteout AI app, opened from the Slack message: no browser chrome */}
                  <div className="absolute inset-x-0 bottom-0 top-[52px] overflow-hidden">
                    <DecisionPage
                      chip="External send" code="A-7F2Q" mins={14}
                      summary="Post 1 message to #acme-shared (Slack Connect)"
                      rows={[
                        ["Asked by", "jordan.reyes@acme.com's Claude Desktop via the Whiteout connector"],
                        ["Rule", "Posts outside the company need a lead"],
                        ["Action", "slack_post_message · 1 message, 1,240 characters"],
                      ]}
                      note="Read the recap. Fine to share with Acme."
                      approver="emma.williams@acme.com"
                      footer="Signed in as emma.williams@acme.com · expires, then denied"
                      state={step === 4 ? "approved" : "ready"}
                      approveRef={approveRef}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Phone>
        </div>
      </MacDesktop>
      <DeviceTag name="Jordan's Mac" role="runs the agent" {...JORDAN} style={{ left: 24, bottom: 22 }} />
      <DeviceTag name="Emma's phone" role="approver" {...EMMA} style={{ right: 40, bottom: 22 }} />
      {tap ? <Tap x={tap.x} y={tap.y} show /> : null}
    </div>
  );
}

export function PhoneApprovalSequence({ rail = true }: { rail?: boolean }) {
  const seq = useSequence(PHONE_STEPS, 3);
  return (
    <div ref={seq.ref}>
      <ScaledFrame width={W} height={H}>
        <PhoneApprovalScreen step={seq.step} />
      </ScaledFrame>
      {rail ? <ChapterRail chapters={PHONE_CHAPTERS} steps={PHONE_STEPS} seq={seq} accent="#5B5BD6" /> : null}
    </div>
  );
}

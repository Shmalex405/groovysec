import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { RefreshCw } from "lucide-react";
import { PageTransition } from "@/components/motion";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { usePageMeta } from "@/lib/use-page-meta";
import {
  HISTORY_DAYS,
  NOTICES_FRESH_MS,
  RateLimitError,
  SERVICES,
  cachedNotices,
  checkService,
  loadNotices,
  loadUpdates,
  maintenancePhase,
  reportedHealth,
  worse,
  type CheckResult,
  type Health,
  type Notice,
  type NoticeSnapshot,
  type Update,
} from "@/lib/status";

const CHECK_EVERY_MS = 2 * 60_000;
const NOTICES_EVERY_MS = 5 * 60_000;
const DAY_MS = 24 * 60 * 60_000;

// ── Formatting ──────────────────────────────────────────────────────────

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function formatDateTime(value: string | number): string {
  return dateTimeFormat.format(new Date(value));
}

function formatDuration(fromIso: string, toIso: string): string {
  const minutes = Math.max(1, Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} h ${minutes % 60} min`;
  return `${Math.round(hours / 24)} days`;
}

// ── Look ────────────────────────────────────────────────────────────────

type Tone = "green" | "amber" | "red" | "blue" | "grey";

const TONE: Record<Tone, { text: string; dot: string; soft: string }> = {
  green: { text: "text-[#2E7D32]", dot: "bg-[#2E7D32]", soft: "bg-[#2E7D32]/[0.06] border-[#2E7D32]/25" },
  amber: { text: "text-[#A05F00]", dot: "bg-[#A05F00]", soft: "bg-[#A05F00]/[0.06] border-[#A05F00]/25" },
  red: { text: "text-[#B3261E]", dot: "bg-[#B3261E]", soft: "bg-[#B3261E]/[0.06] border-[#B3261E]/25" },
  blue: { text: "text-[#1A5FB4]", dot: "bg-[#1A5FB4]", soft: "bg-[#1A5FB4]/[0.06] border-[#1A5FB4]/25" },
  grey: { text: "text-[#6E7B8C]", dot: "bg-[#6E7B8C]", soft: "bg-[#0F1B2D]/[0.03] border-[#0F1B2D]/10" },
};

const HEALTH_LOOK: Record<Health | "checking", { label: string; tone: Tone }> = {
  operational: { label: "Operational", tone: "green" },
  degraded: { label: "Degraded", tone: "amber" },
  down: { label: "Down", tone: "red" },
  responding: { label: "Responding", tone: "blue" },
  unknown: { label: "Unknown", tone: "grey" },
  checking: { label: "Checking…", tone: "grey" },
};

function Badge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap ${TONE[tone].text}`}>
      <span className={`w-2 h-2 rounded-full ${TONE[tone].dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}

function Chip({ children, tone = "grey" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium ${TONE[tone].soft} ${TONE[tone].text}`}
    >
      {children}
    </span>
  );
}

/**
 * Issue and comment text from GitHub. React escapes everything; raw HTML in
 * the Markdown is dropped (skipHtml) and never rendered, images aren't loaded,
 * and react-markdown's default URL filter removes javascript: and similar links.
 */
function NoticeText({ text }: { text: string }) {
  return (
    <div className="prose prose-sm prose-slate max-w-none prose-headings:text-[#0F1B2D] prose-a:text-[#1A5FB4] prose-strong:text-[#0F1B2D] prose-p:text-[#51617A] prose-li:text-[#51617A] prose-p:leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        disallowedElements={["img"]}
        unwrapDisallowed
        components={{
          // A link whose URL the filter removed is shown as plain text.
          a: ({ node: _node, href, children, ...props }) =>
            href ? (
              <a {...props} href={href} target="_blank" rel="noopener noreferrer nofollow">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

// ── Notices ─────────────────────────────────────────────────────────────

function useUpdates(notice: Notice, enabled: boolean) {
  const [state, setState] = useState<{ updates: Update[] | null; failed: boolean }>({ updates: null, failed: false });
  useEffect(() => {
    if (!enabled || notice.commentCount === 0) return;
    let cancelled = false;
    loadUpdates(notice)
      .then((updates) => !cancelled && setState({ updates, failed: false }))
      .catch(() => !cancelled && setState({ updates: null, failed: true }));
    return () => {
      cancelled = true;
    };
  }, [notice, enabled]);
  return state;
}

function NoticeCard({ notice, now, autoUpdates }: { notice: Notice; now: number; autoUpdates: boolean }) {
  const [showUpdates, setShowUpdates] = useState(autoUpdates);
  const { updates, failed } = useUpdates(notice, showUpdates);

  let status: { label: string; tone: Tone };
  if (notice.kind === "incident") {
    status = notice.open
      ? { label: notice.impact ?? "Investigating", tone: reportedHealth(notice) === "down" ? "red" : "amber" }
      : { label: "Resolved", tone: "green" };
  } else {
    const phase = maintenancePhase(notice, now);
    status = {
      scheduled: { label: "Scheduled", tone: "blue" as Tone },
      "in-progress": { label: "In progress", tone: "blue" as Tone },
      done: { label: "Completed", tone: "green" as Tone },
      cancelled: { label: "Cancelled", tone: "grey" as Tone },
    }[phase];
  }

  let when: string;
  if (notice.kind === "maintenance") {
    const start = notice.start !== null ? formatDateTime(notice.start) : notice.startText;
    const end = notice.end !== null ? formatDateTime(notice.end) : notice.endText;
    const announced = `announced ${formatDateTime(notice.createdAt)}`;
    when = start ? `${start}${end ? ` to ${end}` : ""} · ${announced}` : `Posted ${formatDateTime(notice.createdAt)}`;
  } else if (notice.open || !notice.closedAt) {
    when = `Posted ${formatDateTime(notice.createdAt)}`;
  } else {
    when = `Posted ${formatDateTime(notice.createdAt)} · resolved ${formatDateTime(notice.closedAt)} (after ${formatDuration(
      notice.createdAt,
      notice.closedAt
    )})`;
  }

  // Newest update first, then the original notice.
  const ordered = updates ? [...updates].reverse() : [];

  return (
    <article className="rounded-xl border border-[#0F1B2D]/10 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
        <h3 className="text-base font-semibold text-[#0F1B2D] break-words min-w-0">{notice.title}</h3>
        <Chip tone={status.tone}>{status.label}</Chip>
      </div>
      <p className="text-xs text-[#6E7B8C] mb-3">{when}</p>
      {notice.services.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {notice.services.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
      )}

      {ordered.length > 0 && (
        <ol className="space-y-4 border-l border-[#0F1B2D]/10 pl-4 mb-4">
          {ordered.map((u) => (
            <li key={u.id}>
              <p className="text-xs font-medium text-[#6E7B8C] mb-1">Update · {formatDateTime(u.createdAt)}</p>
              <NoticeText text={u.body} />
            </li>
          ))}
        </ol>
      )}

      {notice.details && (
        <div>
          {ordered.length > 0 && (
            <p className="text-xs font-medium text-[#6E7B8C] mb-1">
              {notice.kind === "incident" ? "First posted" : "Announced"} · {formatDateTime(notice.createdAt)}
            </p>
          )}
          <NoticeText text={notice.details} />
        </div>
      )}

      {notice.commentCount > 0 && !showUpdates && (
        <button
          type="button"
          onClick={() => setShowUpdates(true)}
          className="mt-3 text-sm text-[#1A5FB4] hover:text-[#164F96] underline"
        >
          Show updates
        </button>
      )}
      {showUpdates && failed && (
        <p className="mt-3 text-sm text-[#6E7B8C]">Updates couldn’t be loaded right now. Try again later.</p>
      )}
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-[#0F1B2D] mb-4">{title}</h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-[#0F1B2D]/15 px-5 py-4 text-sm text-[#51617A]">{children}</p>
  );
}

// ── Page ────────────────────────────────────────────────────────────────

type NoticeError = { rateLimited: boolean; resetAt: number | null };

export default function Status() {
  usePageMeta(
    "System Status",
    "Live status of Groovy Security's Whiteout AI services, with incidents and planned maintenance."
  );

  const [checks, setChecks] = useState<Record<string, CheckResult>>({});
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<number | null>(null);
  const [snapshot, setSnapshot] = useState<NoticeSnapshot | null>(() => cachedNotices());
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [noticeError, setNoticeError] = useState<NoticeError | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const busy = useRef(false);
  const rateLimitedUntil = useRef(0);

  const runChecks = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setChecking(true);
    try {
      await Promise.all(
        SERVICES.map(async (service) => {
          const result = await checkService(service);
          setChecks((prev) => ({ ...prev, [service.id]: result }));
        })
      );
      setLastChecked(Date.now());
    } finally {
      busy.current = false;
      setChecking(false);
      setNow(Date.now());
    }
  }, []);

  const runNotices = useCallback(async () => {
    if (Date.now() < rateLimitedUntil.current) return;
    setNoticesLoading(true);
    try {
      setSnapshot(await loadNotices());
      setNoticeError(null);
    } catch (err) {
      if (err instanceof RateLimitError) {
        rateLimitedUntil.current = err.resetAt ?? Date.now() + 15 * 60_000;
        setNoticeError({ rateLimited: true, resetAt: err.resetAt });
      } else {
        setNoticeError({ rateLimited: false, resetAt: null });
      }
    } finally {
      setNoticesLoading(false);
    }
  }, []);

  const refresh = useCallback(() => {
    void runChecks();
    void runNotices();
  }, [runChecks, runNotices]);

  useEffect(() => {
    refresh();
    const visible = () => document.visibilityState === "visible";
    const checkTimer = window.setInterval(() => visible() && void runChecks(), CHECK_EVERY_MS);
    const noticeTimer = window.setInterval(() => visible() && void runNotices(), NOTICES_EVERY_MS);
    const clock = window.setInterval(() => setNow(Date.now()), 60_000);
    const onVisible = () => {
      if (visible()) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(checkTimer);
      window.clearInterval(noticeTimer);
      window.clearInterval(clock);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh, runChecks, runNotices]);

  const notices = snapshot?.notices ?? [];

  const { activeIncidents, maintenance, history } = useMemo(() => {
    const since = now - HISTORY_DAYS * DAY_MS;
    const sortTime = (n: Notice) => (n.kind === "maintenance" && n.start !== null ? n.start : Date.parse(n.createdAt));
    return {
      activeIncidents: notices
        .filter((n) => n.kind === "incident" && n.open)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
      maintenance: notices
        .filter((n) => n.kind === "maintenance" && n.open)
        .sort((a, b) => (a.start ?? Infinity) - (b.start ?? Infinity)),
      history: notices
        .filter((n) => !n.open && Date.parse(n.closedAt ?? n.createdAt) >= since)
        .sort((a, b) => sortTime(b) - sortTime(a)),
    };
  }, [notices, now]);

  // A service named in an open incident shows at least the reported impact,
  // whatever this browser's own check sees.
  const rows = SERVICES.map((service) => {
    const live = checks[service.id];
    const incidents = activeIncidents.filter((n) => n.services.includes(service.name));
    const reported = incidents.reduce<Health>((h, n) => worse(h, reportedHealth(n)), "operational");
    const inMaintenance = maintenance.some(
      (n) => n.services.includes(service.name) && maintenancePhase(n, now) === "in-progress"
    );
    const shown: Health | "checking" = live ? worse(live.health, reported) : reported !== "operational" ? reported : "checking";
    return { service, live, incidents, inMaintenance, shown };
  });

  const liveDone = SERVICES.every((s) => checks[s.id]);
  const anyMaintenanceNow = maintenance.some((n) => maintenancePhase(n, now) === "in-progress");

  let banner: { title: string; text: string; tone: Tone };
  if (activeIncidents.length > 0) {
    const severe = activeIncidents.some((n) => reportedHealth(n) === "down");
    banner = {
      title: activeIncidents.length === 1 ? "Incident in progress" : `${activeIncidents.length} incidents in progress`,
      text: "Details and updates are below.",
      tone: severe ? "red" : "amber",
    };
  } else if (anyMaintenanceNow) {
    banner = { title: "Maintenance in progress", text: "Details are under Planned maintenance.", tone: "blue" };
  } else if (!liveDone) {
    banner = { title: "Checking services…", text: "Your browser is checking each service now.", tone: "grey" };
  } else if (rows.every((r) => r.shown === "unknown")) {
    banner = { title: "Your browser is offline", text: "Reconnect to check the services.", tone: "grey" };
  } else if (rows.some((r) => r.shown === "down")) {
    banner = {
      title: "Some services aren’t answering",
      text: "This is what your browser sees right now. When we confirm an outage, we post it here.",
      tone: "red",
    };
  } else if (rows.some((r) => r.shown === "degraded")) {
    banner = {
      title: "Some services are slow or reporting a problem",
      text: "This is what your browser sees right now. When we confirm an incident, we post it here.",
      tone: "amber",
    };
  } else if (rows.every((r) => r.shown === "operational")) {
    banner = { title: "All systems operational", text: "No incidents reported.", tone: "green" };
  } else {
    banner = { title: "All services are answering", text: "No incidents reported.", tone: "blue" };
  }

  const anyResponding = rows.some((r) => r.live?.health === "responding");

  return (
    <PageTransition>
      <Navigation />
      <main className="min-h-screen text-[#0F1B2D] px-4 sm:px-6 pt-32 pb-20">
        <div className="max-w-4xl mx-auto text-center mb-10">
          <h1 className="text-4xl font-bold text-[#0F1B2D]">System Status</h1>
          <p className="text-[#51617A] mt-3">
            Live checks of Groovy Security’s services, with incidents and planned maintenance.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-12 text-left">
          {/* Overall */}
          <div
            className={`rounded-xl border px-5 py-4 flex items-start gap-3 ${TONE[banner.tone].soft}`}
            role="status"
            aria-live="polite"
          >
            <span className={`mt-1.5 w-3 h-3 rounded-full shrink-0 ${TONE[banner.tone].dot}`} aria-hidden="true" />
            <div>
              <p className={`font-semibold ${TONE[banner.tone].text}`}>{banner.title}</p>
              <p className="text-sm text-[#51617A] mt-0.5">{banner.text}</p>
            </div>
          </div>

          {activeIncidents.length > 0 && (
            <Section title="Active incidents">
              <div className="space-y-4">
                {activeIncidents.map((n) => (
                  <NoticeCard key={n.number} notice={n} now={now} autoUpdates />
                ))}
              </div>
            </Section>
          )}

          {/* Services */}
          <Section title="Services">
            <div className="rounded-xl border border-[#0F1B2D]/10 bg-white divide-y divide-[#0F1B2D]/10">
              {rows.map(({ service, live, incidents, inMaintenance, shown }) => (
                <div key={service.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F1B2D]">{service.name}</p>
                    <p className="text-sm text-[#51617A]">{service.description}</p>
                    {incidents.map((n) => (
                      <p key={n.number} className="text-sm text-[#A05F00] mt-1">
                        Incident: {n.title}
                      </p>
                    ))}
                    {inMaintenance && <p className="text-sm text-[#1A5FB4] mt-1">Maintenance in progress</p>}
                    {live && <p className="text-xs text-[#6E7B8C] mt-1">{live.detail}</p>}
                  </div>
                  <div className="sm:pt-0.5">
                    <Badge {...HEALTH_LOOK[shown]} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-[#6E7B8C]">
              <span>
                {lastChecked ? `Last checked ${timeFormat.format(new Date(lastChecked))}` : "Not checked yet"}
                {" · checks again every 2 minutes while this page is open"}
              </span>
              <button
                type="button"
                onClick={refresh}
                disabled={checking}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#0F1B2D]/15 bg-white px-3 py-1.5 text-sm font-medium text-[#0F1B2D] hover:border-[#1A5FB4]/40 hover:text-[#1A5FB4] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} aria-hidden="true" />
                {checking ? "Checking…" : "Refresh"}
              </button>
            </div>
            <p className="mt-3 text-sm text-[#51617A]">
              These checks run in your browser when you open this page, so they show what your network can reach.
              Each region’s check asks Groovy Security’s own Whiteout AI deployment there whether it is up. Customer
              deployments are separate: if one has a problem, we post an incident here and email its administrators.
              Client hosted deployments run in the customer’s own cloud account and aren’t checked here.
              {anyResponding &&
                " “Responding” means the server answered, but this page can’t yet read its health report, so it can’t tell whether everything behind it is working."}
            </p>
          </Section>

          {/* Planned maintenance */}
          <Section title="Planned maintenance">
            {maintenance.length > 0 ? (
              <div className="space-y-4">
                {maintenance.map((n) => (
                  <NoticeCard key={n.number} notice={n} now={now} autoUpdates />
                ))}
              </div>
            ) : (
              <Empty>{snapshot ? "No maintenance scheduled." : noticesLoading ? "Loading…" : "Not available right now."}</Empty>
            )}
          </Section>

          {/* History */}
          <Section title={`Past ${HISTORY_DAYS} days`}>
            {history.length > 0 ? (
              <div className="space-y-4">
                {history.map((n) => (
                  <NoticeCard key={n.number} notice={n} now={now} autoUpdates={false} />
                ))}
              </div>
            ) : (
              <Empty>
                {snapshot
                  ? `No incidents or maintenance in the past ${HISTORY_DAYS} days.`
                  : noticesLoading
                    ? "Loading…"
                    : "Not available right now."}
              </Empty>
            )}
            {noticeError && (
              <p className="mt-3 text-sm text-[#A05F00]">
                {noticeError.rateLimited
                  ? `Incident and maintenance notices couldn’t be refreshed: the hourly limit for reading them from your network has been reached.${
                      noticeError.resetAt ? ` They refresh again after ${timeFormat.format(new Date(noticeError.resetAt))}.` : ""
                    }`
                  : "Incident and maintenance notices couldn’t be loaded right now."}
                {snapshot && ` Showing notices as of ${formatDateTime(snapshot.fetchedAt)}.`}
              </p>
            )}
            {snapshot && !noticeError && Date.now() - snapshot.fetchedAt > NOTICES_FRESH_MS * 10 && (
              <p className="mt-3 text-sm text-[#6E7B8C]">Notices as of {formatDateTime(snapshot.fetchedAt)}.</p>
            )}
          </Section>

          {/* Commitments */}
          <Section title="How we keep you informed">
            <ul className="list-disc pl-5 space-y-2 text-[#51617A]">
              <li>
                We announce planned maintenance, and other changes that may affect customers, at least 48 hours ahead,
                here and by email to administrators.
              </li>
              <li>
                When we confirm an outage, we post it here and email the administrators of affected customers within 4
                hours, with updates at least daily until it is resolved.
              </li>
              <li>Emergency changes are communicated as soon as practical.</li>
            </ul>
            <p className="mt-4 text-sm text-[#51617A]">
              More detail is in the{" "}
              <a
                href="/docs/admin-guides/security/service-status"
                className="text-[#1A5FB4] underline hover:text-[#164F96]"
              >
                documentation
              </a>
              . To report a problem, contact{" "}
              <a href="mailto:support@groovysec.com" className="text-[#1A5FB4] underline hover:text-[#164F96]">
                support@groovysec.com
              </a>
              .
            </p>
          </Section>
        </div>
      </main>
      <Footer />
    </PageTransition>
  );
}

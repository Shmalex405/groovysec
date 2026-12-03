/**
 * Data for the public status page (/status, client/src/pages/status.tsx).
 *
 * Nothing here is generated or committed on a schedule. The page works it all
 * out in the visitor's browser:
 *
 *   - Live checks: the browser asks each service's own public endpoint. Only
 *     Groovy-owned hostnames, never a customer's.
 *   - Notices: incidents and planned maintenance are GitHub Issues in
 *     STATUS_REPO with the labels below, read through GitHub's public REST API.
 *     Only collaborators can apply labels, and only issues and comments written
 *     by the owner, members or collaborators are shown, because an issue
 *     template applies its label for anyone who uses it.
 */

/** Where notices are posted. The only place the repository is named. */
export const STATUS_REPO = "Shmalex405/groovysec";
export const INCIDENT_LABEL = "status-incident";
export const MAINTENANCE_LABEL = "status-maintenance";
const TRUSTED_AUTHORS = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);
export const HISTORY_DAYS = 90;

// ── Live checks ─────────────────────────────────────────────────────────

/**
 * The service names are also the "Affected services" options in
 * .github/ISSUE_TEMPLATE/status-*.yml. Keep the two lists the same, or a
 * notice won't mark its service.
 */
export const SERVICE_NAMES = {
  us: "Whiteout AI (United States)",
  eu: "Whiteout AI (European Union)",
  updates: "Admin app updates",
  website: "Website and documentation",
} as const;

type CheckKind =
  /** JSON health report: { ok: true } or { status: "ok" }. */
  | "health"
  /** The admin app's update manifest (YAML with a version line). */
  | "update-feed"
  /** This site itself, same origin. */
  | "same-origin";

export type ServiceDef = {
  id: keyof typeof SERVICE_NAMES;
  name: string;
  description: string;
  url: string;
  kind: CheckKind;
};

export const SERVICES: ServiceDef[] = [
  {
    id: "us",
    name: SERVICE_NAMES.us,
    description: "Groovy Security’s own Whiteout AI deployment in the United States region.",
    url: "https://groovysec.api.whiteout.groovysec.com/health",
    kind: "health",
  },
  {
    id: "eu",
    name: SERVICE_NAMES.eu,
    description: "Groovy Security’s own Whiteout AI deployment in the European Union region.",
    url: "https://groovy-security.eu.api.whiteout.groovysec.com/health",
    kind: "health",
  },
  {
    id: "updates",
    name: SERVICE_NAMES.updates,
    description: "Where the Whiteout AI admin app downloads its updates.",
    url: "https://updates.groovysec.com/latest/latest.yml",
    kind: "update-feed",
  },
  {
    id: "website",
    name: SERVICE_NAMES.website,
    description: "groovysec.com, including the documentation.",
    url: "/",
    kind: "same-origin",
  },
];

/**
 * operational / degraded / down: the page could read the answer.
 * responding: the server answered, but doesn't let this page read the answer
 *   (no CORS for groovysec.com), so the page can't say more than that.
 * unknown: the browser is offline.
 */
export type Health = "operational" | "degraded" | "down" | "responding" | "unknown";

export type CheckResult = {
  health: Health;
  detail: string;
  checkedAt: number;
};

const CHECK_TIMEOUT_MS = 8_000;
const SLOW_MS = 3_000;
const RETRY_DELAY_MS = 1_500;

class TimeoutError extends Error {}

async function timedFetch(url: string, init: RequestInit): Promise<{ res: Response; ms: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  const started = performance.now();
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    return { res, ms: performance.now() - started };
  } catch (err) {
    if (controller.signal.aborted) throw new TimeoutError();
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

/** Judge an answer the page is allowed to read. */
async function judge(service: ServiceDef, res: Response, ms: number): Promise<Omit<CheckResult, "checkedAt">> {
  if (res.status >= 500) {
    return { health: "down", detail: `The service answered with an error (HTTP ${res.status}).` };
  }
  if (!res.ok) {
    return { health: "degraded", detail: `The service answered with HTTP ${res.status}.` };
  }
  if (service.kind === "health") {
    let healthy = false;
    try {
      // Only this one flag is read. Nothing else from the report is shown.
      const body: unknown = await res.json();
      if (body && typeof body === "object") {
        const report = body as { ok?: unknown; status?: unknown };
        healthy = report.ok === true || report.status === "ok";
      }
    } catch {
      healthy = false;
    }
    if (!healthy) return { health: "degraded", detail: "The service reports a problem." };
  } else if (service.kind === "update-feed") {
    const text = await res.text();
    if (!/^version:\s*\S/m.test(text)) {
      return { health: "degraded", detail: "The update feed answered but lists no update." };
    }
  }
  if (ms > SLOW_MS) {
    return { health: "degraded", detail: `Slow to answer (${seconds(ms)}).` };
  }
  return { health: "operational", detail: `Answered in ${Math.round(ms)} ms.` };
}

async function checkOnce(service: ServiceDef): Promise<Omit<CheckResult, "checkedAt">> {
  const readable: RequestInit =
    service.kind === "same-origin"
      ? { method: "HEAD", mode: "same-origin", cache: "no-store" }
      : { method: "GET", mode: "cors", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer" };
  try {
    const { res, ms } = await timedFetch(service.url, readable);
    return await judge(service, res, ms);
  } catch (err) {
    if (err instanceof TimeoutError) {
      return { health: "down", detail: `No answer within ${seconds(CHECK_TIMEOUT_MS)}.` };
    }
    if (service.kind === "same-origin") {
      return { health: "down", detail: "No answer from the server." };
    }
  }
  // The readable request failed without timing out: either the service didn't
  // answer, or it answered without allowing groovysec.com to read the answer
  // (CORS). An opaque "no-cors" request tells the two apart: it succeeds when
  // the server sent any HTTP response at all, even an error. So it proves the
  // server is answering, not that it is healthy, and the page says only that.
  try {
    await timedFetch(service.url, {
      method: "GET",
      mode: "no-cors",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
    });
    return {
      health: "responding",
      detail: "The server answered. It doesn’t yet let this page read its health report, so this check can’t tell more.",
    };
  } catch (err) {
    if (err instanceof TimeoutError) {
      return { health: "down", detail: `No answer within ${seconds(CHECK_TIMEOUT_MS)}.` };
    }
    return { health: "down", detail: "No answer from the server." };
  }
}

/** Check a service; a failed check is tried once more before it counts. */
export async function checkService(service: ServiceDef): Promise<CheckResult> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { health: "unknown", detail: "Your browser is offline.", checkedAt: Date.now() };
  }
  let result = await checkOnce(service);
  if (result.health === "down") {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    result = await checkOnce(service);
  }
  return { ...result, checkedAt: Date.now() };
}

const HEALTH_RANK: Record<Health, number> = {
  operational: 0,
  responding: 1,
  unknown: 1,
  degraded: 2,
  down: 3,
};

export function worse(a: Health, b: Health): Health {
  return HEALTH_RANK[b] > HEALTH_RANK[a] ? b : a;
}

// ── Notices (GitHub Issues) ─────────────────────────────────────────────

export type Update = {
  id: number;
  body: string;
  createdAt: string;
};

export type Notice = {
  number: number;
  kind: "incident" | "maintenance";
  title: string;
  /** The issue body without the structured fields below. */
  details: string;
  open: boolean;
  /** "cancelled" is a maintenance closed as not planned. */
  closedAs: "completed" | "cancelled" | null;
  createdAt: string;
  closedAt: string | null;
  updatedAt: string;
  commentCount: number;
  services: string[];
  impact: string | null;
  /** Maintenance window, epoch ms; null if missing or not in the template's format. */
  start: number | null;
  end: number | null;
  /** The window as written, for when it can't be parsed. */
  startText: string | null;
  endText: string | null;
};

type GhIssue = {
  number: number;
  title: string;
  body: string | null;
  state: "open" | "closed";
  state_reason?: string | null;
  created_at: string;
  closed_at: string | null;
  updated_at: string;
  comments: number;
  author_association: string;
  pull_request?: unknown;
};

type GhComment = {
  id: number;
  body: string | null;
  created_at: string;
  author_association: string;
};

export class RateLimitError extends Error {
  constructor(public resetAt: number | null) {
    super("GitHub rate limit reached");
  }
}

/** Fields from the issue forms that are shown as labels, not as text. */
const FIELD_SERVICES = "affected services";
const FIELD_IMPACT = "impact";
const FIELD_START = "start (utc)";
const FIELD_END = "end (utc)";
/** The posting checklist: for whoever posts, never shown. */
const FIELD_CHECKLIST = "before posting";
const STRUCTURED = new Set([FIELD_SERVICES, FIELD_IMPACT, FIELD_START, FIELD_END, FIELD_CHECKLIST]);

/**
 * Split an issue-form body ("### Label\n\nvalue") into its fields. A body
 * written by hand without those headings is all details.
 */
function parseBody(body: string): { fields: Map<string, string>; details: string } {
  const fields = new Map<string, string>();
  const parts = body.split(/^###[ \t]+(.+?)[ \t]*$/m);
  if (parts.length < 3) return { fields, details: body.trim() };
  const rest: string[] = [];
  if (parts[0].trim()) rest.push(parts[0].trim());
  for (let i = 1; i < parts.length; i += 2) {
    const label = parts[i].trim();
    const value = (parts[i + 1] ?? "").trim();
    const key = label.toLowerCase();
    if (STRUCTURED.has(key)) {
      fields.set(key, value === "_No response_" ? "" : value);
    } else if (value && value !== "_No response_") {
      rest.push(key === "details" ? value : `**${label}**\n\n${value}`);
    }
  }
  return { fields, details: rest.join("\n\n") };
}

/** "2026-12-10 22:00" (UTC, the templates' format) -> epoch ms. */
export function parseUtc(text: string | undefined): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec((text ?? "").trim());
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const ms = Date.UTC(y, mo - 1, d, h, mi);
  return Number.isNaN(ms) ? null : ms;
}

function toNotice(issue: GhIssue, kind: Notice["kind"]): Notice | null {
  if (issue.pull_request) return null;
  if (!TRUSTED_AUTHORS.has(issue.author_association)) return null;
  const reason = issue.state === "closed" ? issue.state_reason ?? "completed" : null;
  // Closed as not planned or duplicate: an incident posted in error is dropped;
  // a maintenance closed that way was cancelled, and customers who saw it
  // announced should see that.
  if (reason === "duplicate") return null;
  if (reason === "not_planned" && kind === "incident") return null;

  const { fields, details } = parseBody(issue.body ?? "");
  const known = new Set<string>(Object.values(SERVICE_NAMES));
  const services = (fields.get(FIELD_SERVICES) ?? "")
    .split(/,|\n/)
    .map((s) => s.trim())
    .filter((s) => known.has(s));
  const startText = fields.get(FIELD_START) || null;
  const endText = fields.get(FIELD_END) || null;

  return {
    number: issue.number,
    kind,
    title: issue.title,
    details,
    open: issue.state === "open",
    closedAs: reason === null ? null : reason === "not_planned" ? "cancelled" : "completed",
    createdAt: issue.created_at,
    closedAt: issue.closed_at,
    updatedAt: issue.updated_at,
    commentCount: issue.comments,
    services,
    impact: fields.get(FIELD_IMPACT) || null,
    start: parseUtc(startText ?? undefined),
    end: parseUtc(endText ?? undefined),
    startText,
    endText,
  };
}

const API = "https://api.github.com";

async function getJson<T>(path: string): Promise<T> {
  // Default cache mode on purpose: GitHub sends max-age=60 and an ETag, so the
  // browser reuses or revalidates the answer, and a 304 doesn't count against
  // the 60-requests-an-hour limit GitHub gives each network without a token.
  const res = await fetch(`${API}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if ((res.status === 403 || res.status === 429) && res.headers.get("x-ratelimit-remaining") === "0") {
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    throw new RateLimitError(Number.isFinite(reset) && reset > 0 ? reset * 1000 : null);
  }
  if (res.status === 429) throw new RateLimitError(null);
  if (!res.ok) throw new Error(`GitHub answered HTTP ${res.status}`);
  return (await res.json()) as T;
}

async function fetchLabel(label: string, kind: Notice["kind"]): Promise<Notice[]> {
  const issues = await getJson<GhIssue[]>(
    `/repos/${STATUS_REPO}/issues?labels=${encodeURIComponent(label)}&state=all&sort=created&direction=desc&per_page=100`
  );
  return issues.map((i) => toNotice(i, kind)).filter((n): n is Notice => n !== null);
}

/** Updates on a notice: its comments by the owner, members or collaborators, oldest first. */
export async function fetchUpdates(issueNumber: number): Promise<Update[]> {
  const comments = await getJson<GhComment[]>(
    `/repos/${STATUS_REPO}/issues/${issueNumber}/comments?per_page=100`
  );
  return comments
    .filter((c) => TRUSTED_AUTHORS.has(c.author_association) && (c.body ?? "").trim())
    .map((c) => ({ id: c.id, body: (c.body ?? "").trim(), createdAt: c.created_at }));
}

// Cache in localStorage so reloads and other tabs don't spend the shared
// GitHub allowance, and so the last notices can still be shown when it runs out.
const CACHE_KEY = "groovy-status-notices-v1";
const UPDATES_CACHE_KEY = "groovy-status-updates-v1";
export const NOTICES_FRESH_MS = 60_000;

export type NoticeSnapshot = { notices: Notice[]; fetchedAt: number };

function readStore<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStore(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the page still works, it just fetches again.
  }
}

export function cachedNotices(): NoticeSnapshot | null {
  const snap = readStore<NoticeSnapshot>(CACHE_KEY);
  return snap && Array.isArray(snap.notices) && typeof snap.fetchedAt === "number" ? snap : null;
}

/** Notices from GitHub, or the cached copy if it is under a minute old. */
export async function loadNotices(force = false): Promise<NoticeSnapshot> {
  const cached = cachedNotices();
  if (cached && !force && Date.now() - cached.fetchedAt < NOTICES_FRESH_MS) return cached;
  const [incidents, maintenance] = await Promise.all([
    fetchLabel(INCIDENT_LABEL, "incident"),
    fetchLabel(MAINTENANCE_LABEL, "maintenance"),
  ]);
  const snap = { notices: [...incidents, ...maintenance], fetchedAt: Date.now() };
  writeStore(CACHE_KEY, snap);
  return snap;
}

type UpdatesCache = Record<string, { updatedAt: string; updates: Update[] }>;

/**
 * Updates for a notice. A new comment changes the issue's updated_at, so the
 * cached copy is used only while that is unchanged.
 */
export async function loadUpdates(notice: Notice): Promise<Update[]> {
  if (notice.commentCount === 0) return [];
  const cache = readStore<UpdatesCache>(UPDATES_CACHE_KEY) ?? {};
  const hit = cache[notice.number];
  if (hit && hit.updatedAt === notice.updatedAt) return hit.updates;
  const updates = await fetchUpdates(notice.number);
  cache[notice.number] = { updatedAt: notice.updatedAt, updates };
  writeStore(UPDATES_CACHE_KEY, cache);
  return updates;
}

/** What a notice says about a service's health. */
export function reportedHealth(notice: Notice): Health {
  if (notice.kind !== "incident" || !notice.open) return "operational";
  return /major/i.test(notice.impact ?? "") ? "down" : "degraded";
}

export function maintenancePhase(notice: Notice, now: number): "scheduled" | "in-progress" | "done" | "cancelled" {
  if (!notice.open) return notice.closedAs === "cancelled" ? "cancelled" : "done";
  if (notice.start !== null && now < notice.start) return "scheduled";
  if (notice.start === null) return "scheduled";
  return "in-progress";
}

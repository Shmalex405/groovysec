#!/usr/bin/env node
/**
 * Builds the site for GitHub Pages deployment into docs/.
 *
 * Replaces the old build:docs shell one-liner. Steps:
 *   1. Build the documentation subsite (documentation/ -> lands in dist/public/docs)
 *   2. Build the main site (vite -> dist/public)
 *   3. Wipe docs/ and copy the fresh build in (preserving CNAME)
 *   4. Create a per-route folder with an index.html whose <title>/meta/OG tags
 *      are rewritten for that route (crawler-visible SEO for the SPA)
 *   5. Copy docs/index.html to 404.html (SPA fallback) and fan out the
 *      documentation subsite's index.html to its known routes
 *   6. Generate sitemap.xml and robots.txt
 *
 * Keep ROUTES in sync with client/src/App.tsx and each page's usePageMeta call.
 */
import { execSync } from "node:child_process";
// TEMP: Maestro unpublished 2026-09-02 — routes below are commented out, so the
// generated release facts are no longer read here. Restore with the routes.
// Route meta duplicates each page's usePageMeta copy, so the Maestro counts live
// in two places by construction. Reading the generated facts means at least the
// numbers cannot disagree — they were 21/213/232 here while the page said 24.
import MAESTRO from "../client/src/lib/maestro-release.json" with { type: "json" };
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const DIST_PUBLIC = path.join(ROOT, "dist", "public");
const ORIGIN = "https://groovysec.com";

const SITE_NAME = "Groovy Security";
const DEFAULT_TITLE = "Groovy Security - Securing AI, Automating Security";

/** Marketing routes — path, title (suffixed with site name), description. */
const ROUTES = [
  {
    path: "/",
    title: DEFAULT_TITLE,
    description:
      "Groovy Security builds Whiteout AI, the AI enablement platform, and Maestro, free open-core penetration testing. Adopt the AI tools your teams want, prove compliance, and find vulnerabilities before attackers do.",
  },
  {
    path: "/whiteout-ai",
    title: `Whiteout AI — The AI Enablement Platform | ${SITE_NAME}`,
    description:
      "Adopt ChatGPT, Copilot, Claude Code and AI agents with the guardrails built in. Whiteout AI checks every prompt, file and agent action inside the tool itself: no proxy, no rerouted traffic, no blanket bans. 54 policies across 8 domains, 96.8% corrected accuracy on a 100,000-prompt public benchmark.",
  },
  {
    path: "/platform",
    title: `How Whiteout AI Works — No Proxy, Inside Every AI Tool | ${SITE_NAME}`,
    description:
      "Whiteout AI checks prompts, files and agent actions inside the browser, desktop apps, IDEs, servers and your own AI apps, with a private compliance engine that never sends your data to a third-party AI. No proxy, no TLS interception.",
  },
  {
    path: "/platform/agents",
    title: `Agents & Connectors — Whiteout AI | ${SITE_NAME}`,
    description:
      "Let AI agents do real work with a person on the actions that matter, approved from the desktop, the phone or the console, and connect Claude, ChatGPT and Cursor to company data through one governed MCP connector.",
  },
  {
    path: "/live-evidence",
    title: `Live Evidence — Whiteout AI | ${SITE_NAME}`,
    description:
      "Live Evidence turns what Whiteout AI already records into plain-language compliance proof for 15 frameworks, from the EU AI Act to ISO/IEC 42001: a three-light AI Compliance Checkpoint, receipts and shareable proof.",
  },
  {
    path: "/pricing",
    title: `Whiteout AI Pricing — From $20 Per User, Less Past 200 | ${SITE_NAME}`,
    description:
      "Whiteout AI starts at $20 per user per month. A deployment of your own starts at $30,000 a year with 200 users and the AI Connector included. Run it shared, hosted by Groovy, or inside your own AWS account.",
  },
  {
    path: "/tour",
    title: `Product Tour — Whiteout AI | ${SITE_NAME}`,
    description:
      "Whiteout AI in short sequences, drawn from the shipping product: in-place redaction, approvals on the desktop and phone, Live Evidence, shadow AI discovery and the governed AI connector.",
  },
  {
    path: "/talks",
    title: `Talks — Shadow AI and the Data You're Already Losing | ${SITE_NAME}`,
    description:
      "Slides, sources and the 30-day checklist from Groovy Security's conference talk on shadow AI and enterprise data egress — Containerkonferansen 2026 (Trondheim) and BSides København 2026.",
  },
  {
    path: "/maestro",
    title: `Maestro — Free, Open-Core Penetration Testing | ${SITE_NAME}`,
    description:
      `Maestro is free, open-core autonomous penetration testing: ${MAESTRO.agents} specialized AI agents driving ${MAESTRO.tools} security tools against systems you're authorized to test, with every exploitable finding re-proven under a deterministic oracle. Apache-2.0 core, runs on your machine.`,
  },
  {
    path: "/maestro/install",
    title: `Install Maestro — Free Autonomous Penetration Testing | ${SITE_NAME}`,
    description:
      `Install Maestro ${MAESTRO.version} free on macOS, Windows or Linux. Signed builds, no account and no licence key — it runs entirely on your machine. Source is public and auditable.`,
  },
  // TEMP: Skills page unpublished 2026-07-16 — excluded from docs build + sitemap; restore to relist.
  // {
  //   path: "/skills",
  //   title: `Secure AI Skills | ${SITE_NAME}`,
  //   description:
  //     "111 production-grade, security-audited skills for AI agents across 14 categories — OWASP ASI Top 10 audited, zero external dependencies, lifetime access.",
  // },
  // {
  //   path: "/skills/success",
  //   title: `Request Received — Secure AI Skills | ${SITE_NAME}`,
  //   description:
  //     "Your Secure AI Skills access request has been received. We'll email you payment and repository access instructions shortly.",
  // },
  {
    path: "/whiteout-ai/government",
    title: `Whiteout AI for Government & Public Sector | ${SITE_NAME}`,
    description:
      "AI governance built for the public sector: 54 pre-built policies across 8 domains, 96.8% corrected accuracy on a 100,000-prompt public benchmark with a 99.9% pass rate on everyday prompts, SSO/MDM/SIEM integration, and audit-ready proof of every AI control.",
  },
  {
    path: "/whiteout-ai/academic-integrity",
    title: `Whiteout AI for Academic Integrity | ${SITE_NAME}`,
    description:
      "AI governance for education — intercept academic integrity violations in real time while preserving AI as a learning resource. 99.21% accuracy on 1,007 education benchmark prompts, built for FERPA.",
  },
  {
    path: "/whiteout-ai/security-whitepaper",
    title: `Whiteout AI Security Whitepaper | ${SITE_NAME}`,
    description:
      "How Whiteout AI enables safe enterprise adoption of generative AI: 54 policies across 8 compliance domains, 96.8% corrected accuracy and a 99.9% everyday-prompt pass rate on the public 100,000-prompt benchmark, a full LLM compliance engine run locally, prompt-injection defense for agentic AI, MCP governance, and security-first architecture.",
  },
  {
    path: "/about",
    title: `About | ${SITE_NAME}`,
    description:
      "Groovy Security was founded in 2025 by cybersecurity professionals to close the critical gaps in AI governance and security testing — with offices in Utah and Ireland.",
  },
  {
    path: "/demo",
    title: `Request a Demo | ${SITE_NAME}`,
    description:
      "Schedule a personalized demo of Whiteout AI or Secure AI Skills — a 30-minute walkthrough tailored to your stack and compliance requirements.",
  },
  // TEMP: Downloads page unpublished 2026-09-17 — excluded from docs build + sitemap; restore to relist.
  // {
  //   path: "/download",
  //   title: `Download Whiteout AI | ${SITE_NAME}`,
  //   description:
  //     "Download Whiteout AI for macOS and Windows, plus Desktop Guard, browser extensions for Chrome and Firefox, and IDE extensions for VS Code and JetBrains.",
  // },
  {
    path: "/partners",
    title: `Partners | ${SITE_NAME}`,
    description:
      "Partner with Groovy Security — reseller, referral, and technology partnerships for Whiteout AI, with a co-branded partner portal for signed partners.",
  },
  {
    path: "/contact",
    title: `Contact | ${SITE_NAME}`,
    description:
      "Get in touch with Groovy Security — sales and demos, partnerships, or product support. Offices in Utah, US and Ireland, EU.",
  },
  {
    path: "/resources",
    title: `News & Research | ${SITE_NAME}`,
    description:
      "News and research from Groovy Security — NVIDIA Inception membership, the public 15,915-prompt Whiteout AI compliance benchmark, and our audit of community AI skill security.",
  },
  {
    path: "/security",
    title: `Trust & Security | ${SITE_NAME}`,
    description:
      "How Groovy Security secures its own products — SOC 2 in progress, encryption in transit and at rest, each company's data kept separate on every deployment tier, audit logging, and a 48-hour critical patch commitment.",
  },
  {
    path: "/terms-of-service",
    title: `Terms of Service | ${SITE_NAME}`,
    description: "Terms of Service for Groovy Security's website, products, and services.",
  },
  {
    path: "/privacy-policy",
    title: `Privacy Policy | ${SITE_NAME}`,
    description: "How Groovy Security collects, uses, and protects your personal data.",
  },
  {
    path: "/subprocessors",
    title: `Sub-processors | ${SITE_NAME}`,
    description: "The sub-processors Groovy Security uses to provide the Whiteout AI platform.",
  },
  {
    path: "/status",
    title: `System Status | ${SITE_NAME}`,
    description:
      "Live status of Groovy Security's Whiteout AI services, with incidents and planned maintenance.",
  },
];

/**
 * Documentation subsite routes (client-rendered; fan out its own index.html).
 * Derived from documentation/public/content so new guides are picked up
 * automatically: content/<category>/<slug>.md -> docs/admin-guides/<category>/<slug>.
 */
const CONTENT_DIR = path.join(ROOT, "documentation", "public", "content");

function docRoutes() {
  const routes = ["docs/admin-guides", "docs/admin-guides/overview"];
  if (!fs.existsSync(CONTENT_DIR)) return routes;
  for (const entry of fs.readdirSync(CONTENT_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    for (const file of fs.readdirSync(path.join(CONTENT_DIR, entry.name))) {
      if (file.endsWith(".md")) {
        routes.push(`docs/admin-guides/${entry.name}/${file.slice(0, -3)}`);
      }
    }
  }
  return routes;
}

const DOC_ROUTES = docRoutes();

/**
 * Blog routes, derived from the Markdown posts in client/src/content/blog.
 * Mirrors the frontmatter parser in client/src/lib/blog.ts — each post gets a
 * crawler-visible /blog/<slug> HTML page and a sitemap entry. Keep the two
 * parsers in sync if the frontmatter format changes.
 */
const BLOG_DIR = path.join(ROOT, "client", "src", "content", "blog");

function parseFrontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
    if (m) data[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return data;
}

function blogRoutes() {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const posts = fs
    .readdirSync(BLOG_DIR)
    // A post is unpublished by renaming it to *.md.unpublished, which this filter
    // and the import.meta.glob in client/src/lib/blog.ts both skip. See that file.
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const fm = parseFrontmatter(fs.readFileSync(path.join(BLOG_DIR, f), "utf8"));
      const slug = fm.slug || f.replace(/\.md$/, "");
      return {
        path: `/blog/${slug}`,
        title: `${fm.title || slug} | ${SITE_NAME}`,
        description: fm.excerpt || `${fm.title || slug} — from the Groovy Security blog.`,
      };
    });
  return [
    {
      path: "/blog",
      title: `Blog | ${SITE_NAME}`,
      description:
        "Insights on AI governance, compliance, and offensive security from the Groovy Security team — engineering deep dives, research, and product news.",
    },
    ...posts,
  ];
}

ROUTES.push(...blogRoutes());

function run(cmd, cwd) {
  console.log(`\n$ ${cmd}${cwd ? `  (in ${path.relative(ROOT, cwd) || "."})` : ""}`);
  execSync(cmd, { cwd: cwd ?? ROOT, stdio: "inherit" });
}

function escapeAttr(s) {
  return s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

/** Rewrite title/description/OG/Twitter/canonical in the built index.html. */
function injectMeta(html, route) {
  const url = `${ORIGIN}${route.path === "/" ? "/" : route.path}`;
  const title = escapeAttr(route.title);
  const description = escapeAttr(route.description);

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"/,
      `<meta name="description" content="${description}"`
    )
    .replace(
      /<link rel="canonical" href="[^"]*"/,
      `<link rel="canonical" href="${url}"`
    )
    .replace(
      /<meta property="og:title" content="[^"]*"/,
      `<meta property="og:title" content="${title}"`
    )
    .replace(
      /<meta property="og:description" content="[^"]*"/,
      `<meta property="og:description" content="${description}"`
    )
    .replace(
      /<meta property="og:url" content="[^"]*"/,
      `<meta property="og:url" content="${url}"`
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*"/,
      `<meta name="twitter:title" content="${title}"`
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*"/,
      `<meta name="twitter:description" content="${description}"`
    );
}

function buildSitemap() {
  const locs = [
    ...ROUTES.filter((r) => r.path !== "/skills/success").map(
      (r) => `${ORIGIN}${r.path === "/" ? "/" : r.path}`
    ),
    `${ORIGIN}/docs`,
    ...DOC_ROUTES.map((r) => `${ORIGIN}/${r}`),
  ];
  const urls = locs
    .map((loc) => `  <url>\n    <loc>${loc}</loc>\n  </url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// ── 1. Builds ──────────────────────────────────────────────────────────
run("npm install", path.join(ROOT, "documentation"));
run("npm run build", path.join(ROOT, "documentation"));
run("npm run build");

// ── 2. Refresh docs/ from dist/public (preserve CNAME) ─────────────────
const cname = fs.existsSync(path.join(DOCS, "CNAME"))
  ? fs.readFileSync(path.join(DOCS, "CNAME"), "utf8")
  : "groovysec.com\n";

fs.rmSync(DOCS, { recursive: true, force: true });
fs.cpSync(DIST_PUBLIC, DOCS, { recursive: true });
fs.writeFileSync(path.join(DOCS, "CNAME"), cname);

// ── 3. Per-route folders with injected meta ────────────────────────────
const baseHtml = fs.readFileSync(path.join(DOCS, "index.html"), "utf8");

for (const route of ROUTES) {
  const html = injectMeta(baseHtml, route);
  if (route.path === "/") {
    fs.writeFileSync(path.join(DOCS, "index.html"), html);
  } else {
    const dir = path.join(DOCS, route.path.slice(1));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }
}

// SPA fallback (default meta)
fs.writeFileSync(path.join(DOCS, "404.html"), baseHtml);

// ── 4. Documentation subsite route fan-out ─────────────────────────────
const docIndexPath = path.join(DOCS, "docs", "index.html");
if (fs.existsSync(docIndexPath)) {
  const docHtml = fs.readFileSync(docIndexPath, "utf8");
  for (const docRoute of DOC_ROUTES) {
    const dir = path.join(DOCS, docRoute);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), docHtml);
  }
} else {
  console.warn("WARN: docs/docs/index.html not found — skipping documentation route fan-out");
}

// ── 5. sitemap.xml + robots.txt ────────────────────────────────────────
fs.writeFileSync(path.join(DOCS, "sitemap.xml"), buildSitemap());
fs.writeFileSync(
  path.join(DOCS, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`
);

console.log(`\n✓ docs/ built: ${ROUTES.length} routes with per-route meta, sitemap.xml, robots.txt`);

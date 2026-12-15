# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Groovy Security - Cybersecurity company with three products: **Whiteout AI** (AI governance platform), **Maestro** (AI-driven penetration testing), and **Secure AI Skills** (111 enterprise-grade security skills for OpenClaw). Full-stack TypeScript monorepo with Express backend and React frontend.

## Commands

```bash
# Development
npm run dev              # Start Vite dev server (frontend only)
npm run dev:server       # Start Express server with hot reload (tsx)

# Build
npm run build            # Build frontend (Vite) and backend (esbuild)
npm run build:docs       # Build and deploy to docs/ folder for GitHub Pages

# Database
npm run db:push          # Push Drizzle schema to PostgreSQL

# Type checking
npm run check            # Run TypeScript compiler

# Deploy (Claude Code skill)
/deploy                  # Build docs, verify output, check CNAME
```

## Architecture

### Monorepo Structure
- `client/` - React frontend (Vite)
- `server/` - Express backend
- `shared/` - Shared types and Drizzle schema

### Route Structure
| Route | Page | File |
|-------|------|------|
| `/` and `/whiteout-ai` | Whiteout AI home (enablement story, splash intro) | `client/src/pages/whiteout-ai.tsx` |
| `/platform` | How it works (visibility, no-proxy architecture, engine, footprint, deploy) | `client/src/pages/platform.tsx` |
| `/platform/agents` | Agents & connectors (approvals on desktop, phone, console; MCP connector) | `client/src/pages/platform-agents.tsx` |
| `/live-evidence` | Live Evidence (checkpoint, clickable explorer, receipts, frameworks) | `client/src/pages/live-evidence.tsx` |
| `/tour` | Product tour: looping product sequences (`?only=<id>`, `?step=N`) | `client/src/pages/tour.tsx` |
| `/pricing` | Pricing: starting points only, the same product at every size, deployment options (figures from the Plans & Deployment Options one-pager, served as `/Whiteout_AI_Plans_and_Deployment_Options.pdf` and `_EUR.pdf`). Prices show in $ or € at the same figures (`client/src/lib/currency.tsx`: euros for European time zones, a $ / € switch, `?currency=eur` for links). Never call the engine "self-hosted" for every plan: Groovy hosts it on shared plans; say it's our own Whiteout AI engine, and no third-party AI judges the data | `client/src/pages/pricing.tsx` |
| `/maestro`, `/maestro/install` | Maestro: free, open-core pentesting (relisted 2026-12-15) | `client/src/pages/maestro.tsx`, `client/src/pages/maestro/install.tsx` |
| ~~`/maestro`~~ | Maestro product — **unpublished 2026-09-02** | `client/src/pages/maestro.tsx` |
| `/about` | About / Founders | `client/src/pages/about.tsx` |
| `/demo` | Request Demo form | `client/src/pages/demo.tsx` |
| `/whiteout-ai/government` | Government sector | `client/src/pages/whiteout-ai/government.tsx` |
| `/whiteout-ai/academic-integrity` | Academic integrity | `client/src/pages/whiteout-ai/academic-integrity.tsx` |
| `/whiteout-ai/security-whitepaper` | Security whitepaper | `client/src/pages/whiteout-ai/security-whitepaper.tsx` |
| `/terms-of-service` | Terms of Service | `client/src/pages/terms-of-service.tsx` |
| `/skills` | Secure AI Skills product | `client/src/pages/skills.tsx` |
| `/skills/success` | Post-purchase success | `client/src/pages/skills/success.tsx` |
| `/privacy-policy` | Privacy Policy | `client/src/pages/privacy-policy.tsx` |
| `/subprocessors` | Sub-processors | `client/src/pages/subprocessors.tsx` |
| `/status` | System status (live checks in the browser; notices from GitHub Issues, see `client/src/lib/status.ts`) | `client/src/pages/status.tsx` |
| ~~`/download`~~ | Downloads — **unpublished 2026-09-17** | `client/src/pages/download.tsx` |

### Unpublished surfaces

Three surfaces are built but not currently listed on the site. All follow the same
pattern: page files and components stay in the tree, and every entry point is
commented out with a `TEMP: <name> unpublished <date>` marker — routes in
`client/src/App.tsx`, menu entries in `navigation.tsx` and `footer.tsx`, and the
route meta in `scripts/build-docs.mjs` (which also controls the sitemap). Grep for
`TEMP:` to find every hold before relisting.

- **Maestro** (2026-09-02) — also: `/maestro/install`, the blog post
  `why-maestro-is-free.md.unpublished`, and Maestro clauses trimmed from copy on
  about / demo / contact / partners / review / security / privacy-policy.
  `company-home.tsx` still contains Maestro content but is **not routed**.
- **Secure AI Skills** (2026-07-16) — `/skills`, `/skills/success`.
- **Downloads** (2026-09-17) — `/download`. Held back because the installers are
  an enterprise-only distribution; the binaries themselves still live on the
  `updates.groovysec.com` CDN and are **not** gated by hiding this page.

A blog post is unpublished by renaming it to `*.md.unpublished`; both the glob in
`client/src/lib/blog.ts` and the readdir filter in `scripts/build-docs.mjs` key off
the `.md` extension.

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets` → `attached_assets/`

### Backend
- Express server in `server/index.ts`
- Routes split between `server/routes.ts` (GET endpoints) and `server/routes/leads.ts` (POST /api/leads with Resend email)
- Storage layer: `server/storage.ts` implements `IStorage` interface with Drizzle ORM
- Database: Neon PostgreSQL with `@neondatabase/serverless` driver
- Drizzle schema defined in `shared/schema.ts`

### Product visuals (`client/src/components/product/`)
Code-drawn recreations of the real Whiteout AI app, built from the app repo (`~/ai-governance-platform`: frontend-mui, browser extension, Desktop Guard, backend approval pages). Keep labels, colors and copy in step with the app; never state numbers that contradict `docs/feature-overview/FEATURES.md` there.
- `kit.tsx`: `ScaledFrame` (renders at a fixed design size and scales), `DesktopWindow` / `BrowserWindow`, `useSequence` (loops while in view; `?step=N` freezes), `ChapterRail`, `Pointer` + `useAnchor`
- `live-evidence/`: scoped port of the app's Live Evidence CSS (`.le-root`), its parts, the checkpoint sequence and the clickable explorer
- `admin/`: the admin console shell and tokens, Prompt Review, live Dashboard, and the agents / footprint / connector sequences
- `surfaces/`: the logo scan indicator, block cards, the redaction sequence (browser extension and Desktop Guard variants), the approval scenes (Desktop Guard card + Touch ID, Slack DM, phone decision page; the approver is always someone other than the person whose agent asked), and `SurfaceTabs` for switching a showcase between surfaces
- Copy rules: never disclose the compliance model's identity, size or parameters (the benchmark report keeps them confidential); describe other vendors' network controls fairly, without overclaiming
- Section blocks for these pages live in `client/src/components/site/` (`PageHero` keeps the orbital spinner on every page; `Stage` is the sky panel product visuals sit on)

### Frontend
- React 18 with Wouter for routing
- TanStack Query for server state
- shadcn/ui components in `client/src/components/ui/`
- Custom components: navigation, hero-section, lead-capture, platform-overview, etc.
- API client in `client/src/lib/queryClient.ts` with `apiRequest()` helper

### Environment Variables
- `DATABASE_URL` - Neon PostgreSQL connection string (required)
- `RESEND_API_KEY` - For email notifications on lead submission (optional)
- `VITE_API_BASE_URL` - API base URL for frontend (defaults to http://localhost:5000/api)
- `PORT` - Server port (defaults to 5000)

## Database Schema

Two tables defined in `shared/schema.ts`:
- `leads` - Lead capture data (firstName, lastName, email, company, role, companySize, aiUsage, useCase)
- `users` - Basic auth (currently unused)

Use `insertLeadSchema` and `insertUserSchema` for Zod validation of insert operations.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes  -  APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev`  -  verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Portfolio Agent & Architecture Guidelines

## Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (`strict: true`, `@/*` -> `src/*`)
- **Styling:** Tailwind CSS v4 + semantic CSS custom properties in `src/app/globals.css`
- **Animations & Icons:** `motion`, `lucide-react`
- **Tooling:** ESLint (`eslint-config-next`), TypeScript (`tsc --noEmit`), npm

## Directory Structure

- `references/`  -  Local-only design references and raw source assets (gitignored; never expose in `public/` or import into production)
- `public/`  -  Production-ready static assets served to visitors
- `src/app/`  -  App Router pages, layouts, `globals.css`, and API route handlers
- `src/components/`  -  Portfolio UI and reusable components
- `src/config/`  -  Site metadata and centralized navigation config
- `src/data/`  -  Structured static portfolio content
- `src/types/`  -  Shared TypeScript data contracts

Create `src/hooks/`, `src/lib/`, or other specialized directories only when actual functionality requires them.

## Conventions & Scope

- Use **Server Components by default**; add `"use client"` only when browser APIs, state, or interactive animations require it.
- Keep route files (`src/app/**/page.tsx`) lightweight and source portfolio content from `src/data/` and `src/config/` rather than hardcoding it in components.
- **Content rules:** Do not fabricate experience, education, skills, certifications, or project details. Approved sources for future content population are GitHub (`https://github.com/saaket2006`) and LinkedIn (`https://www.linkedin.com/in/saaket-baldawa-160b89327/`). Do not use outdated resume files.
- **Light-theme-only prototype:** Use the provisional light-mode tokens in `src/app/globals.css`. Dark mode and theme switching are deferred.
- **API restrictions:** Only `GET /api/github` and `POST /api/contact` are planned. `POST /api/contact` must remain a `501 Not Implemented` placeholder until explicitly scoped. Do not add extra API routes, databases, or authentication.
- **Security:** Never commit `.env*` secrets, private keys, or `references/` assets. Keep `GITHUB_TOKEN` server-side only.

## Validation

Before completing any phase, verify:

- `npm run typecheck`
- `npm run lint`
- `npm run build`

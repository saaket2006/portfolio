# Saaket Baldawa  -  Portfolio

> **Technical Foundation.** The project setup, routing skeleton, light-theme tokens, and data contracts are in place. Visual design, interactive avatar assets, and portfolio content will be implemented in the next phase.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + semantic CSS custom properties (`src/app/globals.css`)
- **Animations & Icons:** Motion (`motion`), Lucide React (`lucide-react`)
- **Tooling:** ESLint (`eslint-config-next`), TypeScript (`tsc --noEmit`)
- **Deployment Target:** Vercel

## Directory Structure

```text
portfolio/
├── references/             # Local-only design references & raw assets (gitignored)
│   ├── stitch/
│   ├── inspiration/
│   └── assets/
├── public/                 # Production-ready static assets
│   ├── documents/
│   ├── fonts/
│   ├── images/
│   │   ├── avatar/
│   │   ├── certifications/
│   │   ├── fun/
│   │   └── projects/
│   └── models/
├── src/
│   ├── app/                # App Router pages, layout, globals.css & API routes
│   ├── components/         # Portfolio UI & reusable components
│   ├── config/             # Site metadata & navigation configuration
│   ├── data/               # Typed static portfolio content
│   └── types/              # Shared TypeScript data contracts
├── .env.example
├── .gitignore
├── AGENTS.md
├── LICENSE
├── README.md
├── eslint.config.mjs
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── package.json
└── package-lock.json
```

## Routes & API Endpoints

| Route | Purpose | Status |
| --- | --- | --- |
| `/` | Opening sequence & main homepage | Minimal placeholder |
| `/me` | Personal introduction & background | Minimal placeholder |
| `/projects` | Curated project showcase | Minimal placeholder |
| `/projects/[slug]` | Project case study (404 on unknown slugs) | Minimal placeholder |
| `/skills` | Technical skills & certifications | Minimal placeholder |
| `/fun` | Personal interests & hobbies | Minimal placeholder |
| `/contact` | Contact information & future form | Minimal placeholder |
| `GET /api/github` | Future server-side GitHub integration | `501 Not Implemented` |
| `POST /api/contact` | Future contact form submission | `501 Not Implemented` |

## Environment & Git Ignore

Copy `.env.example` to `.env` if needed; no environment variables are required for local development or builds in this phase.

- `.gitignore` excludes `node_modules/`, `.next/`, `out/`, build outputs, `.env*` (while keeping `.env.example`), keys/certificates, logs, caches, editor/OS files, and `/references/`.
- `references/` is intentionally local-only so raw assets and third-party inspiration are never committed or exposed in `public/`.

## Local Development

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev`  -  Start the Next.js development server
- `npm run build`  -  Build for production
- `npm run start`  -  Start the production server
- `npm run lint`  -  Run ESLint
- `npm run typecheck`  -  Run TypeScript type checking

## Status

- **Completed:** Next.js setup, strict TypeScript/ESLint config, light-theme CSS tokens, centralized navigation and data contracts, placeholder routes, and `501` API stubs.
- **Deferred:** Visual design implementation, opening animation, interactive avatar, dark mode, live GitHub/LinkedIn integration, and contact form handling.

# YOU BELONG - Tinh Hoa Map

Frontend community platform for FPT Digital Talent Scholarship scholars.

This project is not a landing page. It is the frontend application for a long-term scholar community where users can create profiles, appear on Tinh Hoa Map, join events, watch YOU RADIO, manage verification, receive notifications, and connect with other scholars.

## Tech Stack

- Next.js App Router
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion via `motion`
- next-themes
- ESLint

## Requirements

- Node.js `>=20.18.0`
- npm `>=10.0.0`

Check your versions:

```bash
node -v
npm -v
```

## Getting Started

Install dependencies:

```bash
npm install
```

Create local environment file:

```bash
cp .env.example .env.local
```

Run development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Environment Variables

Only variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

Do not put private secrets, JWT secrets, database passwords, mail credentials, Cloudinary API secrets, or OAuth client secrets in frontend env variables.

Required public variables:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CONTACT_EMAIL=tinhhoa@fpt.edu.vn
NEXT_PUBLIC_CONTACT_PHONE=024 7300 1866
```

Local files such as `.env`, `.env.local`, and `.env.production` are ignored by Git.

## Available Scripts

```bash
npm run dev
```

Start the local development server.

```bash
npm run typecheck
```

Run TypeScript validation.

```bash
npm run lint
```

Run ESLint.

```bash
npm run build
```

Create a production build.

```bash
npm run start
```

Start the production server after `npm run build`.

```bash
npm run verify
```

Run type-check, lint, and production build.

## Frontend Architecture

The project uses feature-based architecture.

```text
src/
  app/          Next.js routes and route-level composition
  components/   shadcn/ui and low-level UI primitives
  config/       environment, site, and API config
  data/         temporary seed/mock data
  features/     business modules by product capability
  hooks/        shared reusable hooks
  layouts/      application shell layouts
  lib/          framework-neutral utilities
  providers/    React context and global providers
  services/     API clients and integration adapters
  shared/       reusable app-level components
  types/        shared TypeScript types
```

Key rule: `src/app` should stay thin. Route files should render feature components and avoid business logic.

## Module Boundaries

- Feature code belongs in `src/features/<feature-name>`.
- Reusable app components belong in `src/shared`.
- shadcn/ui primitives belong in `src/components/ui`.
- Runtime config belongs in `src/config`.
- API calls belong in `src/services`.
- Mock data in `src/data` is temporary and should be replaced by backend APIs before real production data launch.

## Production Notes

The project uses `next.config.ts` with:

- `output: "standalone"`
- security headers
- disabled `X-Powered-By`
- remote image allowlist for Unsplash demo assets

Before deploying:

```bash
npm run verify
```

Make sure deployment environment variables are configured in the hosting platform, not committed to Git.

## Git Hygiene

Ignored by Git:

- `.env*` except example files
- `.next/`
- `node_modules/`
- `dist/`, `build/`, `out/`
- logs, uploads, local caches
- certificate/key/credential files
- Java/Maven build outputs for backend integration

If generated files accidentally become tracked, remove them from Git index:

```bash
git rm -r --cached .next
```

## Current Known Warnings

The app currently builds successfully, but ESLint reports legacy warnings in some feature files:

- unused imports in a few pages/components
- `<img>` usage where `next/image` may be preferred

These warnings do not block the production build today, but should be cleaned in a dedicated frontend hardening phase.

## Deployment Checklist

- Run `npm install`.
- Create `.env.local` for local work or configure env variables in deployment platform.
- Run `npm run verify`.
- Confirm no `.env`, `.next`, logs, credentials, or generated files are staged.
- Deploy the standalone Next.js build.

## Status

Active development. The frontend is being prepared for production integration with the Spring Boot backend.

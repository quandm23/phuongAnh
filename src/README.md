# Frontend Architecture

This frontend uses feature-based architecture with Next.js App Router.

## Folder Responsibilities

- `app/`: route segments, layouts, metadata, and route-level composition only.
- `features/`: product modules grouped by business capability.
- `shared/`: reusable app-level components that are not tied to one feature.
- `components/ui/`: shadcn/ui primitives and low-level design-system building blocks.
- `layouts/`: shell layouts that coordinate navigation, footer, and global page chrome.
- `providers/`: React context and third-party providers.
- `services/`: API clients and integration adapters.
- `config/`: environment, site, API, and runtime configuration.
- `types/`: shared TypeScript domain types.
- `lib/`: framework-neutral utilities.
- `hooks/`: reusable hooks not owned by a single feature.
- `services/` + `features/*/hooks/`: API-backed data access via Axios and React Query.

## Production Rules

- Do not import feature internals from another feature unless the file is explicitly exported.
- Keep route files thin; route files should render feature components, not contain business logic.
- Keep secrets out of source code. Use `.env.local` locally and deployment environment variables in production.
- Only `NEXT_PUBLIC_*` variables may be used by frontend browser code.
- Keep generated output such as `.next/`, `dist/`, `build/`, and reports out of Git.

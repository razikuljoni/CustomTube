# PROJECT KNOWLEDGE BASE

**Branch:** main

## OVERVIEW

Next.js 16 App Router application for CustomTube. Stack: React 19, Tailwind CSS v4, Shadcn UI, Prisma SQLite, Zustand.

## STRUCTURE

```
.
├── src/app/          # Next.js App Router pages & API routes (/api/youtube/*)
├── src/components/   # UI components (youtube domain app-shell + shadcn primitives)
├── src/lib/          # Shared services (youtube.ts, api.ts, api-auth.ts, db.ts)
├── src/store/        # Global Zustand store (app-store.ts)
├── prisma/           # Prisma schema (schema.prisma)
├── mini-services/    # Standalone Bun service (youtube-api on port 3003)
└── tests/            # Runtime build bash tests
```

## WHERE TO LOOK

| Task                | Location                  | Notes                                           |
| ------------------- | ------------------------- | ----------------------------------------------- |
| UI / Client Routing | `src/components/youtube/` | Monolithic `app-shell.tsx` client router        |
| API Route Proxy     | `src/app/api/youtube/`    | Native YouTube API proxy handlers               |
| Auth & Headers      | `src/lib/api-auth.ts`     | Header / query-param credential extraction      |
| YouTube API Client  | `src/lib/youtube.ts`      | Upstream YouTube API fetcher                    |
| Global State        | `src/store/app-store.ts`  | Zustand store (`googleAccessToken` unpersisted) |
| DB Schema           | `prisma/schema.prisma`    | SQLite database models                          |

## CODE MAP

| Symbol         | Type      | Location                               | Role                            |
| -------------- | --------- | -------------------------------------- | ------------------------------- |
| `AppShell`     | Component | `src/components/youtube/app-shell.tsx` | Main SPA UI state & view router |
| `useAppStore`  | Hook      | `src/store/app-store.ts`               | Application state management    |
| `fetchYouTube` | Function  | `src/lib/youtube.ts`                   | Upstream YouTube API wrapper    |
| `getAuth`      | Function  | `src/lib/api-auth.ts`                  | Auth token/apiKey parser        |
| `api`          | Object    | `src/lib/api.ts`                       | Frontend relative API client    |

## CONVENTIONS

- Frontend calls Next.js API routes relative to `window.location.origin` (no hardcoded ports).
- API routes extract auth via `Authorization: Bearer <token>` or `?apiKey=`.
- `googleAccessToken` kept unpersisted in Zustand store to avoid stale sessions.

## COMMIT CONVENTIONS (GITMOJI + COMMITLINT)

All commit messages MUST follow conventional commitlint format with gitmoji:

Format:

```
<gitmoji> <type>(<scope>): <subject>

- <detailed bullet point 1>
- <detailed bullet point 2>
```

Types & Gitmojis:

- ✨ `feat`: New feature or user-facing addition
- 🐛 `fix`: Bug fix
- 🔧 `chore`: Configuration, tooling, dependency updates
- 📝 `docs`: Documentation updates
- 🎨 `style`: Formatting, UI polish, styling changes
- ♻️ `refactor`: Code refactoring without behavioral change
- ⚡ `perf`: Performance optimizations
- 🧪 `test`: Adding or updating tests
- 🚀 `ci`: CI/CD workflow updates

Example:

```
✨ 🔧 feat(auth): persist user session & update lockfile

- Persisted user credentials in Zustand store across page refreshes
- Updated pnpm-lock.yaml for Vercel frozen-lockfile deployment
```

## ANTI-PATTERNS (THIS PROJECT)

- DO NOT persist OAuth access tokens to `localStorage` / `sessionStorage`.
- DO NOT throw raw exceptions from API fetch calls (wrap with `safeApiFetch`).
- DO NOT bypass `npx tsc --noEmit` checks (`next.config.ts` ignores build type errors).
- DO NOT hardcode backend port numbers in client API calls.

## COMMANDS

```bash
# Dev server
npm run dev

# Production build & start
npm run build
npm start

# Lint & Typecheck
npm run lint
npx tsc --noEmit

# Database operations
npm run db:push
npm run db:generate
npm run db:migrate
```

## NOTES

- Build script (`npm run build`) copies `.next/static` and `public` into `.next/standalone/`.
- Platform tests in `tests/` are standalone bash scripts (`bash tests/database-runtime-build.sh`).
- Background watchdog (`watchdog.sh`) monitors port 3000.

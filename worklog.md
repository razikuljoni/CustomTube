---
Task ID: 1
Agent: main
Task: Fix all deployment and login errors in CustomTube app

Work Log:
- Diagnosed root cause: `api.ts` was calling `http://127.0.0.1:3003` (dead mini-service) instead of Next.js API routes
- All 6 API routes (`trending`, `search`, `video`, `comments`, `related`, `channel`) required `?apiKey=` query param and didn't accept OAuth tokens
- Google login component called userinfo endpoint directly, 401 errors broke the UI
- Store persisted expired OAuth tokens causing stale sessions on reload

Fixes Applied:
1. **`src/lib/api.ts`** — Rewrote to use `window.location.origin` (relative URLs to Next.js API routes). No more port 3003 dependency.
2. **`src/lib/api-auth.ts`** (NEW) — Shared helper that extracts auth from `Authorization: Bearer` header or `?apiKey=` query param.
3. **All 6 API routes** — Updated to accept OAuth access token from Authorization header. Returns 401 (not 500) when no auth. Passes `accessToken` to `fetchYouTube()`.
4. **`src/components/youtube/app-shell.tsx`** — Added `safeApiFetch()` wrapper that never throws. Handles network errors, 401s, blocked, quota, and generic errors with beautiful UI cards. No raw errors shown.
5. **`src/components/youtube/comment-section.tsx`** — Added proper `!res.ok` check before parsing JSON. Error states handled gracefully.
6. **`src/components/youtube/google-login.tsx`** — userinfo fetch failures are silently ignored (token still valid for API use).
7. **`src/store/app-store.ts`** — Removed `googleAccessToken` from persisted state (prevents stale token issues on reload).

Stage Summary:
- Production build succeeds with 0 errors
- Page loads with HTTP 200 (no more 500 errors)
- No dependency on external mini-service (port 3003)
- OAuth access tokens flow: Client → Next.js API route → YouTube API
- All error states are handled with user-friendly UI cards
- Lint passes (only pre-existing serve.js errors remain)

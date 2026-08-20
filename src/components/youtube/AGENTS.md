# YOUTUBE COMPONENTS KNOWLEDGE BASE

## OVERVIEW
Client-side domain UI components for CustomTube YouTube player and navigation SPA.

## WHERE TO LOOK
| Component | File | Role |
|-----------|------|------|
| `AppShell` | `app-shell.tsx` | SPA client router & state container |
| `Header` | `header.tsx` | Top navbar, search input, auth button |
| `Sidebar` | `sidebar.tsx` | Left navigation drawer |
| `VideoGrid` | `video-grid.tsx` | Feed grid for trending & search results |
| `VideoPlayer` | `video-player.tsx` | Embedded player & metadata viewer |
| `CommentSection` | `comment-section.tsx` | Video comments & reply threads |
| `GoogleLogin` | `google-login.tsx` | Google OAuth sign-in handler |

## CONVENTIONS
- UI errors handled via `safeApiFetch()` inside `app-shell.tsx` returning structured error cards.
- View changes update Zustand store `activeTab` / `currentVideoId` rather than browser page navigation.

## ANTI-PATTERNS
- DO NOT bypass `safeApiFetch()` error wrapping in network calls.
- DO NOT hardcode backend service URLs (use `src/lib/api.ts`).

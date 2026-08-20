# YOUTUBE API ROUTES KNOWLEDGE BASE

## OVERVIEW
Next.js 16 App Router proxy endpoints wrapping Google YouTube Data API v3.

## WHERE TO LOOK
| Route Endpoint | File | Purpose |
|----------------|------|---------|
| `/api/youtube/search` | `search/route.ts` | Video search queries |
| `/api/youtube/video` | `video/route.ts` | Video details & stats |
| `/api/youtube/comments` | `comments/route.ts` | Video comment threads |
| `/api/youtube/related` | `related/route.ts` | Related video recommendations |
| `/api/youtube/trending` | `trending/route.ts` | Regional popular videos |
| `/api/youtube/channel` | `channel/route.ts` | Channel details & banners |

## CONVENTIONS
- Parse credentials via `getAuth(request)` from `src/lib/api-auth.ts`.
- Accept either `Authorization: Bearer <google_access_token>` header or `?apiKey=` query parameter.
- Return HTTP 401 JSON `{ error: '...', errorType: 'unauthorized' }` when no valid credentials provided.

## ANTI-PATTERNS
- DO NOT return HTTP 500 when credentials are missing or invalid (return 401).
- DO NOT expose raw upstream YouTube API keys or secrets in error payloads.

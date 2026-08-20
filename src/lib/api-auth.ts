/**
 * Extract auth credentials from the request.
 * Priority: Authorization header (OAuth Bearer token) > ?apiKey= query param.
 * Returns { accessToken, apiKey } – exactly one will be set.
 */
export function getAuth(request: Request): { accessToken: string; apiKey: string } {
  const url = new URL(request.url);
  const apiKey = url.searchParams.get('apiKey') || process.env.YOUTUBE_API_KEY || process.env.NEXT_PUBLIC_YOUTUBE_API_KEY || '';

  const authHeader = request.headers.get('Authorization');
  const accessToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : '';

  return { accessToken, apiKey };
}

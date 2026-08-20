/**
 * Extract auth credentials from the request.
 * Priority: Authorization header (OAuth Bearer token) > ?apiKey= query param.
 * Returns { accessToken, apiKey } – exactly one will be set.
 */
export function getAuth(request: Request): { accessToken: string; apiKey: string } {
  // 1. Check Authorization header (OAuth Bearer)
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return { accessToken: authHeader.slice(7), apiKey: '' };
  }

  // 2. Fallback: query param apiKey
  const url = new URL(request.url);
  const apiKey = url.searchParams.get('apiKey') || '';
  return { accessToken: '', apiKey };
}

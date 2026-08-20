import { useAppStore } from '@/store/app-store';

/**
 * Fetch from the Next.js API routes (relative path, no external service).
 * Sends the Google OAuth access token as a Bearer token header.
 */
export function apiFetch(path: string, params?: Record<string, string>): Promise<Response> {
  const url = new URL(path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  }

  const store = useAppStore.getState();
  const headers: Record<string, string> = {};
  if (store.googleAccessToken) {
    headers['Authorization'] = `Bearer ${store.googleAccessToken}`;
  }

  return fetch(url.toString(), { headers });
}

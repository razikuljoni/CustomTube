export interface YouTubeVideo {
  videoId: string;
  title: string;
  channelId: string;
  channelTitle: string;
  channelThumbnail: string;
  description: string;
  thumbnail: string;
  thumbnailHigh: string;
  publishedAt: string;
  duration: string;
  viewCount: string;
  likeCount: string;
  commentCount: string;
  categoryId: string;
  tags: string[];
  defaultAudioLanguage: string;
  liveBroadcastContent: string;
}

export interface YouTubeSearchItem {
  videoId: string;
  title: string;
  channelId: string;
  channelTitle: string;
  channelThumbnail: string;
  description: string;
  thumbnail: string;
  thumbnailHigh: string;
  publishedAt: string;
  duration: string;
  liveBroadcastContent: string;
}

export interface YouTubeComment {
  commentId: string;
  authorName: string;
  authorProfileImage: string;
  authorChannelId: string;
  textDisplay: string;
  likeCount: number;
  publishedAt: string;
  totalReplyCount: number;
  replies?: YouTubeComment[];
}

export type { VideoCardData } from '@/components/youtube/video-card';

export interface YouTubeChannel {
  channelId: string;
  title: string;
  description: string;
  thumbnail: string;
  subscriberCount: string;
  videoCount: string;
  customUrl: string;
  banners: {
    default: string;
    medium: string;
    high: string;
  };
}

const BASE_URL = 'https://www.googleapis.com/youtube/v3';

export interface YouTubeApiError {
  message: string;
  code: number;
  reason: string;
  isBlocked: boolean;
  isInvalidKey: boolean;
  isQuotaExceeded: boolean;
  isUnauthorized: boolean;
  isInsufficientScope: boolean;
}

export async function fetchYouTube<T>(
  endpoint: string,
  params: Record<string, string>,
  apiKey: string,
  accessToken?: string
): Promise<T> {
  const effectiveApiKey = apiKey || process.env.YOUTUBE_API_KEY || process.env.NEXT_PUBLIC_YOUTUBE_API_KEY || '';
  const url = new URL(`${BASE_URL}/${endpoint}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  if (effectiveApiKey) {
    url.searchParams.set('key', effectiveApiKey);
  }

  const headers: Record<string, string> = {};
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  let res = await fetch(url.toString(), { headers });

  if (!res.ok && accessToken && (res.status === 401 || res.status === 403)) {
    if (effectiveApiKey) {
      const fallbackHeaders = { ...headers };
      delete fallbackHeaders['Authorization'];
      const fallbackRes = await fetch(url.toString(), { headers: fallbackHeaders });
      if (fallbackRes.ok) {
        res = fallbackRes;
      }
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const errorMsg = err?.error?.message || `YouTube API error: ${res.status}`;
    const errorReason = err?.error?.errors?.[0]?.reason || '';
    const apiError = new Error(errorMsg) as Error & YouTubeApiError;
    apiError.code = err?.error?.code || res.status;
    apiError.reason = errorReason;
    apiError.isBlocked = errorReason === 'forbidden' && errorMsg.includes('blocked');
    apiError.isInvalidKey = errorReason === 'forbidden' && (errorMsg.includes('not valid') || errorMsg.includes('invalid'));
    apiError.isQuotaExceeded = errorReason === 'quotaExceeded';
    apiError.isInsufficientScope = res.status === 403 && (errorMsg.toLowerCase().includes('insufficient') || errorReason === 'insufficientPermissions');
    apiError.isUnauthorized = res.status === 401 || apiError.isInsufficientScope || res.status === 403;
    throw apiError;
  }
  return res.json();
}

export function formatDuration(iso: string): string {
  if (!iso || iso === 'P0D') return 'LIVE';
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '';
  const h = match[1] ? `${match[1]}:` : '';
  const m = match[2] ? match[2].padStart(h ? 2 : 1, '0') : (h ? '00' : '0');
  const s = match[3] ? match[3].padStart(2, '0') : '00';
  return `${h}${m}:${s}`;
}

export function formatViewCount(count: string): string {
  const n = parseInt(count, 10);
  if (isNaN(n)) return '0';
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

export function parseVideoId(input: string): string | null {
  // YouTube URL patterns
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = input.match(p);
    if (m) return m[1];
  }
  return null;
}

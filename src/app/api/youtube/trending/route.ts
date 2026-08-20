import { NextRequest, NextResponse } from 'next/server';
import { fetchYouTube, formatDuration } from '@/lib/youtube';
import { getAuth } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const { accessToken, apiKey } = getAuth(request);
  const regionCode = searchParams.get('region') || 'US';
  const maxResults = searchParams.get('maxResults') || '24';
  const pageToken = searchParams.get('pageToken') || '';

  if (!accessToken && !apiKey) {
    return NextResponse.json({ error: 'Authentication required. Please sign in with Google.', errorType: 'unauthorized' }, { status: 401 });
  }

  try {
    const data = await fetchYouTube<any>('videos', {
      part: 'snippet,contentDetails,statistics',
      chart: 'mostPopular',
      regionCode,
      maxResults,
      pageToken,
    }, apiKey, accessToken);

    const channelIds = [...new Set(data.items?.map((i: any) => i.snippet?.channelId).filter(Boolean))];
    let channelThumbs: Record<string, string> = {};
    if (channelIds.length > 0) {
      try {
        const channelData = await fetchYouTube<any>('channels', {
          part: 'snippet',
          id: channelIds.slice(0, 50).join(','),
        }, apiKey, accessToken);
        channelData.items?.forEach((ch: any) => {
          channelThumbs[ch.id] = ch.snippet?.thumbnails?.default?.url || '';
        });
      } catch {}
    }

    const items = (data.items || []).map((item: any) => {
      const sn = item.snippet;
      const stats = item.statistics || {};
      return {
        videoId: item.id,
        title: sn.title,
        channelId: sn.channelId,
        channelTitle: sn.channelTitle,
        channelThumbnail: channelThumbs[sn.channelId] || '',
        description: sn.description,
        thumbnail: sn.thumbnails?.medium?.url || sn.thumbnails?.default?.url || '',
        thumbnailHigh: sn.thumbnails?.high?.url || '',
        publishedAt: sn.publishedAt,
        duration: formatDuration(item.contentDetails?.duration || ''),
        viewCount: stats.viewCount || '0',
        liveBroadcastContent: sn.liveBroadcastContent || 'none',
      };
    });

    return NextResponse.json({ items, nextPageToken: data.nextPageToken || null });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message || 'Failed to fetch trending videos',
      errorType: error.isUnauthorized ? 'unauthorized' : error.isBlocked ? 'blocked' : error.isInvalidKey ? 'invalid_key' : error.isQuotaExceeded ? 'quota' : 'unknown',
    }, { status: error.isUnauthorized ? 401 : 500 });
  }
}
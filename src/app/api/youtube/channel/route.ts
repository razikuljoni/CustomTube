import { NextRequest, NextResponse } from 'next/server';
import { fetchYouTube } from '@/lib/youtube';
import { getAuth } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const { accessToken, apiKey } = getAuth(request);
  const id = searchParams.get('id');

  if (!accessToken && !apiKey) {
    return NextResponse.json({ error: 'Authentication required. Please sign in with Google.', errorType: 'unauthorized' }, { status: 401 });
  }
  if (!id) {
    return NextResponse.json({ error: 'Channel ID is required' }, { status: 400 });
  }

  try {
    const data = await fetchYouTube<any>('channels', {
      part: 'snippet,statistics,brandingSettings',
      id,
    }, apiKey, accessToken);

    const item = data.items?.[0];
    if (!item) {
      return NextResponse.json({ error: 'Channel not found' }, { status: 404 });
    }

    const sn = item.snippet;
    const stats = item.statistics || {};
    const branding = item.brandingSettings || {};

    return NextResponse.json({
      channelId: id,
      title: sn.title,
      description: sn.description,
      thumbnail: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || '',
      subscriberCount: stats.subscriberCount || '0',
      videoCount: stats.videoCount || '0',
      viewCount: stats.viewCount || '0',
      customUrl: sn.customUrl || '',
      publishedAt: sn.publishedAt,
      banner: branding.image?.bannerExternalUrl || '',
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message || 'Failed to fetch channel info',
      errorType: error.isUnauthorized ? 'unauthorized' : error.isBlocked ? 'blocked' : error.isInvalidKey ? 'invalid_key' : error.isQuotaExceeded ? 'quota' : 'unknown',
    }, { status: error.isUnauthorized ? 401 : 500 });
  }
}

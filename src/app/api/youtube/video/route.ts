import { NextRequest, NextResponse } from 'next/server';
import { fetchYouTube, formatDuration } from '@/lib/youtube';
import { getAuth } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const { accessToken, apiKey } = getAuth(request);
  const id = searchParams.get('id');

  if (!accessToken && !apiKey) {
    return NextResponse.json({ error: 'Authentication required. Please sign in with Google.', errorType: 'unauthorized' }, { status: 401 });
  }
  if (!id) {
    return NextResponse.json({ error: 'Video ID is required' }, { status: 400 });
  }

  try {
    const data = await fetchYouTube<any>('videos', {
      part: 'snippet,contentDetails,statistics,liveStreamingDetails',
      id,
    }, apiKey, accessToken);

    const item = data.items?.[0];
    if (!item) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    const sn = item.snippet;
    const stats = item.statistics || {};
    const cd = item.contentDetails || {};

    return NextResponse.json({
      videoId: id,
      title: sn.title,
      channelId: sn.channelId,
      channelTitle: sn.channelTitle,
      description: sn.description,
      thumbnail: sn.thumbnails?.maxres?.url || sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || '',
      publishedAt: sn.publishedAt,
      duration: formatDuration(cd.duration || ''),
      durationIso: cd.duration || '',
      viewCount: stats.viewCount || '0',
      likeCount: stats.likeCount || '0',
      commentCount: stats.commentCount || '0',
      categoryId: sn.categoryId,
      tags: sn.tags || [],
      defaultAudioLanguage: sn.defaultAudioLanguage || '',
      liveBroadcastContent: cd.liveBroadcastContent || sn.liveBroadcastContent || 'none',
      definition: cd.definition || '',
      captions: cd.captions || {},
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message || 'Failed to fetch video details',
      errorType: error.isUnauthorized ? 'unauthorized' : error.isBlocked ? 'blocked' : error.isInvalidKey ? 'invalid_key' : error.isQuotaExceeded ? 'quota' : 'unknown',
    }, { status: error.isUnauthorized ? 401 : 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { fetchYouTube } from '@/lib/youtube';
import { getAuth } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const { accessToken, apiKey } = getAuth(request);
  const videoId = searchParams.get('videoId');
  const pageToken = searchParams.get('pageToken') || '';
  const maxResults = searchParams.get('maxResults') || '20';
  const order = searchParams.get('order') || 'relevance';

  if (!accessToken && !apiKey) {
    return NextResponse.json({ error: 'Authentication required. Please sign in with Google.', errorType: 'unauthorized' }, { status: 401 });
  }
  if (!videoId) {
    return NextResponse.json({ error: 'Video ID is required' }, { status: 400 });
  }

  try {
    const apiOrder = order === 'newest' || order === 'time' ? 'time' : 'relevance';
    const apiParams: Record<string, string> = {
      part: 'snippet,replies',
      videoId,
      maxResults,
      order: apiOrder,
      textFormat: 'plainText',
    };
    if (pageToken) {
      apiParams.pageToken = pageToken;
    }

    const data = await fetchYouTube<any>('commentThreads', apiParams, apiKey, accessToken);

    const items = (data.items || []).map((item: any) => {
      const topLevel = item.snippet?.topLevelComment?.snippet || {};
      return {
        commentId: item.id,
        authorName: topLevel.authorDisplayName || '',
        authorProfileImage: topLevel.authorProfileImageUrl || '',
        authorChannelId: topLevel.authorChannelId?.value || '',
        textDisplay: topLevel.textDisplay || topLevel.textOriginal || '',
        likeCount: topLevel.likeCount || 0,
        publishedAt: topLevel.publishedAt || '',
        totalReplyCount: item.snippet?.totalReplyCount || 0,
        replies: (item.replies?.comments || []).map((r: any) => ({
          commentId: r.id,
          authorName: r.snippet?.authorDisplayName || '',
          authorProfileImage: r.snippet?.authorProfileImageUrl || '',
          textDisplay: r.snippet?.textDisplay || '',
          likeCount: r.snippet?.likeCount || 0,
          publishedAt: r.snippet?.publishedAt || '',
        })),
      };
    });

    return NextResponse.json({
      items,
      nextPageToken: data.nextPageToken || null,
      totalResults: data.pageInfo?.totalResults || 0,
    });
  } catch (error: any) {
    const isAuthErr = error.isUnauthorized || error.code === 401 || error.code === 403;
    const status = isAuthErr ? (error.code === 403 ? 403 : 401) : 500;
    return NextResponse.json({
      error: error.message || 'Failed to fetch comments',
      errorType: isAuthErr ? 'unauthorized' : error.isBlocked ? 'blocked' : error.isInvalidKey ? 'invalid_key' : error.isQuotaExceeded ? 'quota' : 'unknown',
    }, { status });
  }
}
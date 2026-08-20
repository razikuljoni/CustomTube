import { NextRequest, NextResponse } from 'next/server';
import { fetchYouTube, formatDuration } from '@/lib/youtube';
import { getAuth } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const { accessToken, apiKey } = getAuth(request);
  const videoId = searchParams.get('videoId');
  const maxResults = searchParams.get('maxResults') || '20';

  if (!accessToken && !apiKey) {
    return NextResponse.json({ error: 'Authentication required. Please sign in with Google.', errorType: 'unauthorized' }, { status: 401 });
  }
  if (!videoId) {
    return NextResponse.json({ error: 'Video ID is required' }, { status: 400 });
  }

  try {
    let videoTitle = '';
    let categoryId = '';
    try {
      const vDetails = await fetchYouTube<any>('videos', {
        part: 'snippet',
        id: videoId,
      }, apiKey, accessToken);
      if (vDetails.items?.[0]?.snippet) {
        videoTitle = vDetails.items[0].snippet.title || '';
        categoryId = vDetails.items[0].snippet.categoryId || '';
      }
    } catch {}

    const searchParamsObj: Record<string, string> = {
      part: 'snippet',
      type: 'video',
      maxResults,
      videoEmbeddable: 'true',
    };

    if (videoTitle) {
      const cleanTitle = videoTitle.replace(/[^\w\s]/gi, ' ').trim().slice(0, 60);
      searchParamsObj.q = cleanTitle;
    }
    if (categoryId) {
      searchParamsObj.videoCategoryId = categoryId;
    }

    let data: any = null;
    try {
      data = await fetchYouTube<any>('search', searchParamsObj, apiKey, accessToken);
    } catch {}

    if (!data || !data.items || data.items.length === 0) {
      try {
        data = await fetchYouTube<any>('videos', {
          part: 'snippet',
          chart: 'mostPopular',
          maxResults,
        }, apiKey, accessToken);
        if (data?.items) {
          data.items = data.items.map((item: any) => ({
            ...item,
            id: { videoId: item.id },
          }));
        }
      } catch {
        data = { items: [] };
      }
    }

    const filteredItems = (data.items || []).filter((i: any) => i.id?.videoId && i.id.videoId !== videoId);

    const videoIds = filteredItems.map((i: any) => i.id.videoId).filter(Boolean);

    let durationsMap: Record<string, string> = {};
    if (videoIds.length > 0) {
      try {
        const statsData = await fetchYouTube<any>('videos', {
          part: 'contentDetails',
          id: videoIds.join(','),
        }, apiKey, accessToken);
        statsData.items?.forEach((item: any) => {
          durationsMap[item.id] = item.contentDetails?.duration || '';
        });
      } catch {}
    }

    const channelIds = [...new Set(filteredItems.map((i: any) => i.snippet?.channelId).filter(Boolean))];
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

    const items = filteredItems.map((item: any) => {
      const sn = item.snippet;
      return {
        videoId: item.id.videoId,
        title: sn.title,
        channelId: sn.channelId,
        channelTitle: sn.channelTitle,
        channelThumbnail: channelThumbs[sn.channelId] || '',
        description: sn.description,
        thumbnail: sn.thumbnails?.medium?.url || sn.thumbnails?.default?.url || '',
        thumbnailHigh: sn.thumbnails?.high?.url || '',
        publishedAt: sn.publishedAt,
        duration: formatDuration(durationsMap[item.id.videoId] || ''),
        liveBroadcastContent: '',
      };
    });

    return NextResponse.json({ items });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message || 'Failed to fetch related videos',
      errorType: error.isUnauthorized ? 'unauthorized' : error.isBlocked ? 'blocked' : error.isInvalidKey ? 'invalid_key' : error.isQuotaExceeded ? 'quota' : 'unknown',
    }, { status: error.isUnauthorized ? 401 : 500 });
  }
}
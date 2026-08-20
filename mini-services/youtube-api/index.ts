import { fetchYouTube, formatDuration, formatViewCount, formatDate, type YouTubeApiError } from '../../src/lib/youtube';

const PORT = 3003;

interface RouteHandler {
  (params: URLSearchParams, authToken?: string): Promise<{ body: any; status: number }>;
}

function json(body: any, status = 200): { body: any; status: number } {
  return { body, status };
}

function getErrorJson(error: any): { body: any; status: number } {
  const apiErr = error as YouTubeApiError;
  return json(
    {
      error: error.message,
      errorType: apiErr.isBlocked
        ? 'blocked'
        : apiErr.isInvalidKey
          ? 'invalid_key'
          : apiErr.isQuotaExceeded
            ? 'quota'
            : apiErr.isUnauthorized
              ? 'unauthorized'
              : 'unknown',
    },
    apiErr.isUnauthorized ? 401 : 500,
  );
}

// --- Route Handlers ---

const searchHandler: RouteHandler = async (params, authToken) => {
  const apiKey = params.get('apiKey');
  const query = params.get('q');
  const pageToken = params.get('pageToken') || '';
  const maxResults = params.get('maxResults') || '24';

  if (!authToken && !apiKey) return json({ error: 'Authentication required' }, 401);
  if (!query) return json({ error: 'Search query is required' }, 400);

  const data = await fetchYouTube<any>('search', {
    part: 'snippet',
    q: query,
    type: 'video',
    maxResults,
    pageToken,
    videoEmbeddable: 'true',
  }, apiKey || '', authToken || undefined);

  const videoIds = data.items?.map((i: any) => i.id.videoId).filter(Boolean) || [];

  let durationsMap: Record<string, string> = {};
  if (videoIds.length > 0) {
    const statsData = await fetchYouTube<any>('videos', {
      part: 'contentDetails,liveBroadcastContent',
      id: videoIds.join(','),
    }, apiKey || '', authToken || undefined);
    statsData.items?.forEach((item: any) => {
      durationsMap[item.id] = item.contentDetails?.duration || '';
    });
  }

  const channelIds = [...new Set(data.items?.map((i: any) => i.snippet?.channelId).filter(Boolean))];
  let channelThumbs: Record<string, string> = {};
  if (channelIds.length > 0) {
    try {
      const channelData = await fetchYouTube<any>('channels', {
        part: 'snippet',
        id: channelIds.slice(0, 50).join(','),
      }, apiKey || '', authToken || undefined);
      channelData.items?.forEach((ch: any) => {
        channelThumbs[ch.id] = ch.snippet?.thumbnails?.default?.url || '';
      });
    } catch {}
  }

  const items = (data.items || []).map((item: any) => {
    const sn = item.snippet;
    return {
      videoId: item.id.videoId,
      title: sn.title,
      channelId: sn.channelId,
      channelTitle: sn.channelTitle,
      channelThumbnail: channelThumbs[sn.channelId] || '',
      description: sn.description,
      thumbnail: sn.thumbnails?.medium?.url || sn.thumbnails?.default?.url || '',
      thumbnailHigh: sn.thumbnails?.high?.url || sn.thumbnails?.medium?.url || '',
      publishedAt: sn.publishedAt,
      duration: formatDuration(durationsMap[item.id.videoId] || ''),
      liveBroadcastContent: '',
    };
  });

  return json({
    items,
    nextPageToken: data.nextPageToken || null,
    prevPageToken: data.prevPageToken || null,
    totalResults: data.pageInfo?.totalResults || 0,
  });
};

const videoHandler: RouteHandler = async (params, authToken) => {
  const apiKey = params.get('apiKey');
  const id = params.get('id');

  if (!authToken && !apiKey) return json({ error: 'Authentication required' }, 401);
  if (!id) return json({ error: 'Video ID is required' }, 400);

  const data = await fetchYouTube<any>('videos', {
    part: 'snippet,contentDetails,statistics,liveStreamingDetails',
    id,
  }, apiKey || '', authToken || undefined);

  const item = data.items?.[0];
  if (!item) return json({ error: 'Video not found' }, 404);

  const sn = item.snippet;
  const stats = item.statistics || {};
  const cd = item.contentDetails || {};

  return json({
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
};

const commentsHandler: RouteHandler = async (params, authToken) => {
  const apiKey = params.get('apiKey');
  const videoId = params.get('videoId');
  const pageToken = params.get('pageToken') || '';
  const maxResults = params.get('maxResults') || '20';
  const order = params.get('order') || 'relevance';

  if (!authToken && !apiKey) return json({ error: 'Authentication required' }, 401);
  if (!videoId) return json({ error: 'Video ID is required' }, 400);

  const data = await fetchYouTube<any>('commentThreads', {
    part: 'snippet,replies',
    videoId,
    maxResults,
    pageToken,
    order,
    textFormat: 'plainText',
  }, apiKey || '', authToken || undefined);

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

  return json({
    items,
    nextPageToken: data.nextPageToken || null,
    totalResults: data.pageInfo?.totalResults || 0,
  });
};

const relatedHandler: RouteHandler = async (params, authToken) => {
  const apiKey = params.get('apiKey');
  const videoId = params.get('videoId');
  const maxResults = params.get('maxResults') || '20';

  if (!authToken && !apiKey) return json({ error: 'Authentication required' }, 401);
  if (!videoId) return json({ error: 'Video ID is required' }, 400);

  const data = await fetchYouTube<any>('search', {
    part: 'snippet',
    relatedToVideoId: videoId,
    type: 'video',
    maxResults,
    videoEmbeddable: 'true',
  }, apiKey || '', authToken || undefined);

  const videoIds = data.items?.map((i: any) => i.id.videoId).filter(Boolean) || [];

  let durationsMap: Record<string, string> = {};
  if (videoIds.length > 0) {
    const statsData = await fetchYouTube<any>('videos', {
      part: 'contentDetails,liveBroadcastContent',
      id: videoIds.join(','),
    }, apiKey || '', authToken || undefined);
    statsData.items?.forEach((item: any) => {
      durationsMap[item.id] = item.contentDetails?.duration || '';
    });
  }

  const channelIds = [...new Set(data.items?.map((i: any) => i.snippet?.channelId).filter(Boolean))];
  let channelThumbs: Record<string, string> = {};
  if (channelIds.length > 0) {
    try {
      const channelData = await fetchYouTube<any>('channels', {
        part: 'snippet',
        id: channelIds.slice(0, 50).join(','),
      }, apiKey || '', authToken || undefined);
      channelData.items?.forEach((ch: any) => {
        channelThumbs[ch.id] = ch.snippet?.thumbnails?.default?.url || '';
      });
    } catch {}
  }

  const items = (data.items || []).map((item: any) => {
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

  return json({ items });
};

const trendingHandler: RouteHandler = async (params, authToken) => {
  const apiKey = params.get('apiKey');
  const regionCode = params.get('region') || 'US';
  const maxResults = params.get('maxResults') || '24';
  const pageToken = params.get('pageToken') || '';

  if (!authToken && !apiKey) return json({ error: 'Authentication required' }, 401);

  const data = await fetchYouTube<any>('videos', {
    part: 'snippet,contentDetails,statistics',
    chart: 'mostPopular',
    regionCode,
    maxResults,
    pageToken,
  }, apiKey || '', authToken || undefined);

  const channelIds = [...new Set(data.items?.map((i: any) => i.snippet?.channelId).filter(Boolean))];
  let channelThumbs: Record<string, string> = {};
  if (channelIds.length > 0) {
    try {
      const channelData = await fetchYouTube<any>('channels', {
        part: 'snippet',
        id: channelIds.slice(0, 50).join(','),
      }, apiKey || '', authToken || undefined);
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

  return json({
    items,
    nextPageToken: data.nextPageToken || null,
  });
};

const channelHandler: RouteHandler = async (params, authToken) => {
  const apiKey = params.get('apiKey');
  const id = params.get('id');

  if (!authToken && !apiKey) return json({ error: 'Authentication required' }, 401);
  if (!id) return json({ error: 'Channel ID is required' }, 400);

  const data = await fetchYouTube<any>('channels', {
    part: 'snippet,statistics,brandingSettings',
    id,
  }, apiKey || '', authToken || undefined);

  const item = data.items?.[0];
  if (!item) return json({ error: 'Channel not found' }, 404);

  const sn = item.snippet;
  const stats = item.statistics || {};
  const branding = item.brandingSettings || {};

  return json({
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
};

// --- Router ---

const routes: Record<string, RouteHandler> = {
  '/api/youtube/search': searchHandler,
  '/api/youtube/video': videoHandler,
  '/api/youtube/comments': commentsHandler,
  '/api/youtube/related': relatedHandler,
  '/api/youtube/trending': trendingHandler,
  '/api/youtube/channel': channelHandler,
};

const corsHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    // CORS preflight
    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // Health check
    if (pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', service: 'youtube-api', port: PORT }), {
        headers: corsHeaders,
      });
    }

    const handler = routes[pathname];
    if (!handler) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: corsHeaders,
      });
    }

    if (req.method !== 'GET') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: corsHeaders,
      });
    }

    // Extract Bearer token from Authorization header
    const authHeader = req.headers.get('Authorization') || '';
    let authToken: string | undefined;
    if (authHeader.startsWith('Bearer ')) {
      authToken = authHeader.slice(7);
    }

    try {
      const result = await handler(url.searchParams, authToken);
      return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: corsHeaders,
      });
    } catch (error: any) {
      const errResult = getErrorJson(error);
      return new Response(JSON.stringify(errResult.body), {
        status: errResult.status,
        headers: corsHeaders,
      });
    }
  },
});

console.log(`YouTube API proxy running on port ${PORT}`);

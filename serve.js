const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const DIR = path.join(__dirname, '.next');

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  try {
    let urlPath = req.url.split('?')[0];
    
    if (urlPath.startsWith('/api/')) {
      return handleAPI(req, res, urlPath);
    }
    
    const serverFile = path.join(DIR, 'server', 'app', urlPath === '/' ? 'index.html' : urlPath + '.html');
    const stat = fs.statSync(serverFile);
    if (stat.isFile()) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(serverFile).pipe(res);
    }
    
    if (urlPath.startsWith('/_next/static/')) {
      const filePath = path.join(DIR, urlPath);
      const fStat = fs.statSync(filePath);
      if (fStat.isFile()) {
        const ext = path.extname(filePath);
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        return fs.createReadStream(filePath).pipe(res);
      }
    }
    
    const pStat = fs.statSync(publicFile);
    if (pStat.isFile()) {
      const ext = path.extname(publicFile);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      return fs.createReadStream(publicFile).pipe(res);
    }
    
    const indexHtml = path.join(DIR, 'server', 'app', 'index.html');
    if (fs.existsSync(indexHtml)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(indexHtml).pipe(res);
    }
    
    res.writeHead(404);
    res.end('Not found');
  } catch (err) {
    console.error('Error:', err.message);
    res.writeHead(500);
    res.end('Server error');
  }
});

function formatDuration(iso) {
  if (!iso || iso === 'P0D') return 'LIVE';
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '';
  const h = m[1] ? m[1] + ':' : '';
  const mn = m[2] ? m[2].padStart(h ? 2 : 1, '0') : (h ? '00' : '0');
  const s = m[3] ? m[3].padStart(2, '0') : '00';
  return h + mn + ':' + s;
}

async function handleAPI(req, res, urlPath) {
  try {
    const url = new URL(req.url, 'http://localhost:3000');
    const apiKey = url.searchParams.get('apiKey');
    if (!apiKey) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'API key is required' }));
    }
    
    let endpoint = '';
    const params = {};
    
    if (urlPath.includes('/search')) {
      endpoint = 'search';
      params.part = 'snippet';
      params.q = url.searchParams.get('q') || '';
      params.type = 'video';
      params.maxResults = url.searchParams.get('maxResults') || '24';
      params.videoEmbeddable = 'true';
      if (url.searchParams.get('pageToken')) params.pageToken = url.searchParams.get('pageToken');
    } else if (urlPath.includes('/video')) {
      endpoint = 'videos';
      params.part = 'snippet,contentDetails,statistics,liveStreamingDetails';
      params.id = url.searchParams.get('id') || '';
    } else if (urlPath.includes('/comments')) {
      endpoint = 'commentThreads';
      params.part = 'snippet,replies';
      params.videoId = url.searchParams.get('videoId') || '';
      params.maxResults = url.searchParams.get('maxResults') || '20';
      params.order = url.searchParams.get('order') || 'relevance';
      params.textFormat = 'plainText';
      if (url.searchParams.get('pageToken')) params.pageToken = url.searchParams.get('pageToken');
    } else if (urlPath.includes('/related')) {
      endpoint = 'search';
      params.part = 'snippet';
      params.relatedToVideoId = url.searchParams.get('videoId') || '';
      params.type = 'video';
      params.maxResults = url.searchParams.get('maxResults') || '20';
      params.videoEmbeddable = 'true';
    } else if (urlPath.includes('/trending')) {
      endpoint = 'videos';
      params.part = 'snippet,contentDetails,statistics';
      params.chart = 'mostPopular';
      params.regionCode = url.searchParams.get('region') || 'US';
      params.maxResults = url.searchParams.get('maxResults') || '24';
      if (url.searchParams.get('pageToken')) params.pageToken = url.searchParams.get('pageToken');
    } else if (urlPath.includes('/channel')) {
      endpoint = 'channels';
      params.part = 'snippet,statistics,brandingSettings';
      params.id = url.searchParams.get('id') || '';
    } else {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Unknown API endpoint' }));
    }
    
    const ytUrl = new URL('https://www.googleapis.com/youtube/v3/' + endpoint);
    Object.entries(params).forEach(function(kv) { ytUrl.searchParams.set(kv[0], kv[1]); });
    ytUrl.searchParams.set('key', apiKey);
    
    const ytRes = await fetch(ytUrl.toString());
    const data = await ytRes.json();
    
    if (!ytRes.ok) {
      res.writeHead(ytRes.status, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: (data && data.error && data.error.message) || ('YouTube API error: ' + ytRes.status) }));
    }
    
    var result = data;
    var items = data.items || [];
    
    if (endpoint === 'search') {
      var videoIds = items.map(function(i) { return i.id && i.id.videoId; }).filter(Boolean);
      var durationsMap = {};
      var channelIdsSet = {};
      items.forEach(function(i) { if (i.snippet && i.snippet.channelId) channelIdsSet[i.snippet.channelId] = true; });
      var channelIds = Object.keys(channelIdsSet);
      var channelThumbs = {};
      
      if (videoIds.length > 0) {
        try {
          var durUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
          videoIds.forEach(function(id) { durUrl.searchParams.append('id', id); });
          durUrl.searchParams.set('part', 'contentDetails');
          durUrl.searchParams.set('key', apiKey);
          var durRes = await fetch(durUrl.toString());
          var durData = await durRes.json();
          (durData.items || []).forEach(function(item) { durationsMap[item.id] = (item.contentDetails && item.contentDetails.duration) || ''; });
        } catch(e) {}
      }
      
      if (channelIds.length > 0) {
        try {
          var chUrl = new URL('https://www.googleapis.com/youtube/v3/channels');
          channelIds.slice(0, 50).forEach(function(id) { chUrl.searchParams.append('id', id); });
          chUrl.searchParams.set('part', 'snippet');
          chUrl.searchParams.set('key', apiKey);
          var chRes = await fetch(chUrl.toString());
          var chData = await chRes.json();
          (chData.items || []).forEach(function(ch) { channelThumbs[ch.id] = (ch.snippet && ch.snippet.thumbnails && ch.snippet.thumbnails.default && ch.snippet.thumbnails.default.url) || ''; });
        } catch(e) {}
      }
      
      result = {
        items: items.map(function(item) {
          var sn = item.snippet || {};
          return {
            videoId: item.id && item.id.videoId,
            title: sn.title,
            channelId: sn.channelId,
            channelTitle: sn.channelTitle,
            channelThumbnail: channelThumbs[sn.channelId] || '',
            description: sn.description,
            thumbnail: (sn.thumbnails && sn.thumbnails.medium && sn.thumbnails.medium.url) || (sn.thumbnails && sn.thumbnails.default && sn.thumbnails.default.url) || '',
            thumbnailHigh: (sn.thumbnails && sn.thumbnails.high && sn.thumbnails.high.url) || '',
            publishedAt: sn.publishedAt,
            duration: formatDuration(durationsMap[item.id && item.id.videoId] || ''),
            liveBroadcastContent: '',
          };
        }),
        nextPageToken: data.nextPageToken || null,
        prevPageToken: data.prevPageToken || null,
        totalResults: (data.pageInfo && data.pageInfo.totalResults) || 0,
      };
    } else if (endpoint === 'videos') {
      var channelIdsSet2 = {};
      items.forEach(function(i) { if (i.snippet && i.snippet.channelId) channelIdsSet2[i.snippet.channelId] = true; });
      var channelIds2 = Object.keys(channelIdsSet2);
      var channelThumbs2 = {};
      if (channelIds2.length > 0) {
        try {
          var chUrl2 = new URL('https://www.googleapis.com/youtube/v3/channels');
          channelIds2.slice(0, 50).forEach(function(id) { chUrl2.searchParams.append('id', id); });
          chUrl2.searchParams.set('part', 'snippet');
          chUrl2.searchParams.set('key', apiKey);
          var chRes2 = await fetch(chUrl2.toString());
          var chData2 = await chRes2.json();
          (chData2.items || []).forEach(function(ch) { channelThumbs2[ch.id] = (ch.snippet && ch.snippet.thumbnails && ch.snippet.thumbnails.default && ch.snippet.thumbnails.default.url) || ''; });
        } catch(e) {}
      }
      
      result = {
        items: items.map(function(item) {
          var sn = item.snippet || {};
          var stats = item.statistics || {};
          return {
            videoId: item.id,
            title: sn.title,
            channelId: sn.channelId,
            channelTitle: sn.channelTitle,
            channelThumbnail: channelThumbs2[sn.channelId] || '',
            description: sn.description,
            thumbnail: (sn.thumbnails && sn.thumbnails.medium && sn.thumbnails.medium.url) || (sn.thumbnails && sn.thumbnails.default && sn.thumbnails.default.url) || '',
            thumbnailHigh: (sn.thumbnails && sn.thumbnails.high && sn.thumbnails.high.url) || '',
            publishedAt: sn.publishedAt,
            duration: formatDuration((item.contentDetails && item.contentDetails.duration) || ''),
            viewCount: stats.viewCount || '0',
            liveBroadcastContent: sn.liveBroadcastContent || 'none',
          };
        }),
        nextPageToken: data.nextPageToken || null,
      };
    } else if (endpoint === 'commentThreads') {
      result = {
        items: items.map(function(item) {
          var topSn = item.snippet && item.snippet.topLevelComment && item.snippet.topLevelComment.snippet || {};
          return {
            commentId: item.id,
            authorName: topSn.authorDisplayName || '',
            authorProfileImage: topSn.authorProfileImageUrl || '',
            authorChannelId: (topSn.authorChannelId && topSn.authorChannelId.value) || '',
            textDisplay: topSn.textDisplay || '',
            likeCount: topSn.likeCount || 0,
            publishedAt: topSn.publishedAt || '',
            totalReplyCount: (item.snippet && item.snippet.totalReplyCount) || 0,
            replies: (item.replies && item.replies.comments || []).map(function(r) {
              var rSn = r.snippet || {};
              return {
                commentId: r.id,
                authorName: rSn.authorDisplayName || '',
                authorProfileImage: rSn.authorProfileImageUrl || '',
                textDisplay: rSn.textDisplay || '',
                likeCount: rSn.likeCount || 0,
                publishedAt: rSn.publishedAt || '',
              };
            }),
          };
        }),
        nextPageToken: data.nextPageToken || null,
        totalResults: (data.pageInfo && data.pageInfo.totalResults) || 0,
      };
    } else if (endpoint === 'channels') {
      var item = items[0] || {};
      var sn = item.snippet || {};
      var stats = item.statistics || {};
      result = {
        channelId: item.id,
        title: sn.title,
        description: sn.description,
        thumbnail: (sn.thumbnails && sn.thumbnails.high && sn.thumbnails.high.url) || (sn.thumbnails && sn.thumbnails.medium && sn.thumbnails.medium.url) || '',
        subscriberCount: stats.subscriberCount || '0',
        videoCount: stats.videoCount || '0',
        viewCount: stats.viewCount || '0',
        customUrl: sn.customUrl || '',
        publishedAt: sn.publishedAt,
        banner: (item.brandingSettings && item.brandingSettings.image && item.brandingSettings.image.bannerExternalUrl) || '',
      };
    }
    
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
  } catch (err) {
    console.error('API Error:', err.message);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: err.message }));
  }
}

server.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});

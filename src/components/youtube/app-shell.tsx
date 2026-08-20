'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/app-store';
import { type YouTubeVideo, type VideoCardData } from '@/lib/youtube';
import { apiFetch } from '@/lib/api';
import { Header } from '@/components/youtube/header';
import { Sidebar } from '@/components/youtube/sidebar';
import { TopicBar } from '@/components/youtube/topic-bar';
import { VideoPlayer } from '@/components/youtube/video-player';
import { VideoInfo } from '@/components/youtube/video-info';
import { CommentSection } from '@/components/youtube/comment-section';
import { VideoGrid } from '@/components/youtube/video-grid';
import { VideoCard } from '@/components/youtube/video-card';
import { GoogleLogin } from '@/components/youtube/google-login';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, ExternalLink, ShieldAlert, Gauge, LogOut, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Flame } from 'lucide-react';

/**
 * Safely call apiFetch and parse JSON.
 * Returns { data, error } — never throws.
 */
async function safeApiFetch(path: string, params?: Record<string, string>): Promise<
  { data: any; error: null } | { data: null; error: { message: string; type: string; status?: number } }
> {
  try {
    const res = await apiFetch(path, params);
    // Handle non-OK HTTP status from our own API routes
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      const errorType = body?.errorType || 'unknown';
      const message = body?.error || `Request failed (${res.status})`;
      return { data: null, error: { message, type: errorType, status: res.status } };
    }
    const data = await res.json();
    if (data.error) {
      return { data: null, error: { message: data.error, type: data.errorType || 'unknown' } };
    }
    return { data, error: null };
  } catch (err: any) {
    // Network error, DNS failure, etc.
    return { data: null, error: { message: 'Network error. Please check your connection and try again.', type: 'network' } };
  }
}

export default function AppShell() {
  const {
    googleClientId,
    googleAccessToken,
    clearAuth,
    viewMode,
    setViewMode,
    currentVideoId,
    setCurrentVideoId,
    searchQuery,
    setSearchQuery,
    activeTopic,
    setActiveTopic,
    extensionSettings,
    mobileSidebarOpen,
  } = useAppStore();

  useEffect(() => {
    const root = document.documentElement;
    const { activeTheme, forceDarkMode, forceLightMode, reduceAnimations } = extensionSettings;

    root.classList.remove(
      'dark',
      'theme-dark',
      'theme-light',
      'theme-amoled',
      'theme-dracula',
      'theme-nord',
      'theme-monokai',
      'theme-cyberpunk',
      'theme-solarized'
    );

    let effectiveTheme = activeTheme || 'dark';
    if (forceDarkMode) {
      effectiveTheme = 'dark';
    } else if (forceLightMode) {
      effectiveTheme = 'light';
    }

    if (effectiveTheme !== 'light') {
      root.classList.add('dark');
    }
    if (effectiveTheme !== 'dark' && effectiveTheme !== 'light') {
      root.classList.add(`theme-${effectiveTheme}`);
    } else if (effectiveTheme === 'dark') {
      root.classList.add('theme-dark');
    } else if (effectiveTheme === 'light') {
      root.classList.add('theme-light');
    }

    root.setAttribute('data-reduce-animations', String(reduceAnimations || false));
  }, [
    extensionSettings.activeTheme,
    extensionSettings.forceDarkMode,
    extensionSettings.forceLightMode,
    extensionSettings.reduceAnimations,
  ]);

  const [trendingVideos, setTrendingVideos] = useState<VideoCardData[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(false);
  const [trendingNextToken, setTrendingNextToken] = useState<string | null>(null);
  const [apiError, setApiError] = useState<{ message: string; type: string } | null>(null);

  const [searchResults, setSearchResults] = useState<VideoCardData[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchNextToken, setSearchNextToken] = useState<string | null>(null);

  const [videoDetails, setVideoDetails] = useState<YouTubeVideo | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);

  const [relatedVideos, setRelatedVideos] = useState<VideoCardData[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);

  const [channelThumb, setChannelThumb] = useState('');

  const fetchTrending = useCallback(async (pageToken?: string) => {
    setTrendingLoading(true);
    setApiError(null);
    const { data, error } = await safeApiFetch('/api/youtube/trending', { maxResults: '24', ...(pageToken ? { pageToken } : {}) });
    if (error) {
      if (error.type === 'unauthorized' || error.status === 401) { clearAuth(); return; }
      setApiError({ message: error.message, type: error.type });
    } else {
      if (pageToken) setTrendingVideos((prev) => [...prev, ...(data.items || [])]);
      else setTrendingVideos(data.items || []);
      setTrendingNextToken(data.nextPageToken || null);
    }
    setTrendingLoading(false);
  }, [clearAuth]);

  const fetchSearch = useCallback(async (query: string, pageToken?: string) => {
    if (!query) return;
    setSearchLoading(true);
    const { data, error } = await safeApiFetch('/api/youtube/search', { q: query, maxResults: '24', ...(pageToken ? { pageToken } : {}) });
    if (error) {
      if (error.type === 'unauthorized' || error.status === 401) { clearAuth(); return; }
      setApiError({ message: error.message, type: error.type });
    } else {
      if (pageToken) setSearchResults((prev) => [...prev, ...(data.items || [])]);
      else setSearchResults(data.items || []);
      setSearchNextToken(data.nextPageToken || null);
    }
    setSearchLoading(false);
  }, [clearAuth]);

  const fetchVideoDetails = useCallback(async (videoId: string) => {
    if (!videoId) return;
    setVideoLoading(true);
    setRelatedVideos([]);
    setApiError(null);
    const { data, error } = await safeApiFetch('/api/youtube/video', { id: videoId });
    if (error) {
      if (error.type === 'unauthorized' || error.status === 401) { clearAuth(); setVideoLoading(false); return; }
      setApiError({ message: error.message, type: error.type });
    } else {
      setVideoDetails(data);
      // Fetch channel thumbnail in background
      safeApiFetch('/api/youtube/channel', { id: data.channelId }).then(({ data: chData }) => {
        if (chData?.thumbnail) setChannelThumb(chData.thumbnail);
      }).catch(() => {});
    }
    setVideoLoading(false);
  }, [clearAuth]);

  const fetchRelated = useCallback(async (videoId: string) => {
    if (!videoId) return;
    setRelatedLoading(true);
    const { data } = await safeApiFetch('/api/youtube/related', { videoId });
    if (data) setRelatedVideos(data.items || []);
    setRelatedLoading(false);
  }, []);

  useEffect(() => {
    if (googleAccessToken && !extensionSettings.hideTrending) {
      queueMicrotask(() => fetchTrending());
    }
  }, [googleAccessToken, fetchTrending, extensionSettings.hideTrending]);

  useEffect(() => {
    if (viewMode === 'search' && searchQuery) {
      queueMicrotask(() => {
        setSearchResults([]);
        fetchSearch(searchQuery);
      });
    }
  }, [viewMode, searchQuery, fetchSearch]);

  useEffect(() => {
    if (viewMode === 'watch' && currentVideoId) {
      queueMicrotask(() => {
        setVideoDetails(null);
        fetchVideoDetails(currentVideoId);
        fetchRelated(currentVideoId);
      });
    }
  }, [viewMode, currentVideoId, fetchVideoDetails, fetchRelated]);

  const handleTopicSelect = (topic: string) => {
    setApiError(null);
    setActiveTopic(topic);
    if (topic === 'All') {
      setSearchQuery('');
      setViewMode('home');
    } else {
      setSearchQuery(topic);
      setViewMode('search');
    }
  };
  const handleSearch = (query: string) => { setApiError(null); setActiveTopic(query); setSearchQuery(query); setViewMode('search'); };
  const handleVideoClick = (videoId: string) => { setApiError(null); setCurrentVideoId(videoId); setViewMode('watch'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleNavigate = (mode: 'home' | 'search' | 'watch', query?: string) => {
    setApiError(null);
    if (mode === 'home') { setActiveTopic('All'); setViewMode('home'); setCurrentVideoId(null); setSearchQuery(''); }
    else if (mode === 'search' && query) { setActiveTopic(query); setSearchQuery(query); setViewMode('search'); setCurrentVideoId(null); }
  };
  const handleLogoClick = () => { setApiError(null); setActiveTopic('All'); setViewMode('home'); setCurrentVideoId(null); setSearchQuery(''); };

  // --- Not authenticated: show Google Login ---
  if (!googleClientId || !googleAccessToken) {
    return (
      <div className="min-h-screen bg-background">
        <Header onSearch={handleSearch} onLogoClick={handleLogoClick} />
        <GoogleLogin />
      </div>
    );
  }

  // --- Inline error display ---
  const renderApiError = () => {
    if (!apiError) return null;

    if (apiError.type === 'network') {
      return (
        <div className="flex items-center justify-center p-4">
          <Card className="w-full max-w-lg">
            <CardHeader className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="bg-muted rounded-full p-4">
                  <WifiOff className="h-10 w-10 text-muted-foreground" />
                </div>
              </div>
              <CardTitle className="text-xl">Connection Error</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                {apiError.message}
              </p>
              <Button variant="outline" className="w-full" size="lg" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (apiError.type === 'unauthorized') {
      return (
        <div className="flex items-center justify-center p-4">
          <Card className="w-full max-w-lg">
            <CardHeader className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="bg-muted rounded-full p-4">
                  <AlertTriangle className="h-10 w-10 text-muted-foreground" />
                </div>
              </div>
              <CardTitle className="text-xl">Session Expired</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Your Google session has expired. Please sign in again.
              </p>
              <Button variant="outline" className="w-full" size="lg" onClick={clearAuth}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out and Re-authenticate
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (apiError.type === 'blocked') {
      return (
        <div className="flex items-center justify-center p-4">
          <Card className="w-full max-w-lg border-destructive/50">
            <CardHeader className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="bg-red-100 dark:bg-red-900/30 rounded-full p-4">
                  <ShieldAlert className="h-10 w-10 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <CardTitle className="text-xl text-destructive">API Access Blocked</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                The YouTube Data API v3 service is not enabled for the Google Cloud project associated with your OAuth Client ID.
              </p>
              <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 space-y-3">
                <p className="font-medium text-sm flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  How to fix:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-sm text-amber-800 dark:text-amber-200">
                  <li>Go to <strong>Google Cloud Console</strong></li>
                  <li>Select the project for your OAuth Client ID</li>
                  <li>Navigate to <strong>APIs &amp; Services &rarr; Library</strong></li>
                  <li>Search for <strong>&quot;YouTube Data API v3&quot;</strong> and click <strong>&quot;Enable&quot;</strong></li>
                </ol>
              </div>
              <a
                href="https://console.cloud.google.com/apis/library/youtube.googleapis.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" className="w-full" size="lg">
                  Open YouTube Data API v3 in Google Cloud Console
                  <ExternalLink className="h-4 w-4 ml-2" />
                </Button>
              </a>
              <Button variant="ghost" className="w-full" size="sm" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (apiError.type === 'quota') {
      return (
        <div className="flex items-center justify-center p-4">
          <Card className="w-full max-w-lg border-amber-500/50">
            <CardHeader className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="bg-amber-100 dark:bg-amber-900/30 rounded-full p-4">
                  <Gauge className="h-10 w-10 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
              <CardTitle className="text-xl">Quota Exceeded</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">
                Your YouTube Data API quota has been exceeded for today.
              </p>
              <Button variant="outline" className="w-full" size="lg" onClick={() => window.location.reload()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    // Generic error
    return (
      <div className="flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="bg-muted rounded-full p-4">
                <AlertTriangle className="h-10 w-10 text-muted-foreground" />
              </div>
            </div>
            <div>
              <CardTitle className="text-xl">Something went wrong</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                {apiError.message || 'An unexpected error occurred while fetching data.'}
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full" size="lg" onClick={() => window.location.reload()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
            <Button variant="ghost" className="w-full" size="lg" onClick={clearAuth}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out and Re-authenticate
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header onSearch={handleSearch} onLogoClick={handleLogoClick} />
      <div className="flex flex-1">
        {!extensionSettings.hideSidebar && (
          <div className={cn('shrink-0 transition-all duration-200', mobileSidebarOpen ? 'block' : 'hidden md:block')}>
            <Sidebar onNavigate={handleNavigate} />
          </div>
        )}
        <main className={cn('flex-1 min-w-0 transition-all duration-200', extensionSettings.theaterMode && viewMode === 'watch' ? 'max-w-[1800px] mx-auto w-full' : '')}>
          {viewMode !== 'watch' && !extensionSettings.hideTopicBar && (
            <TopicBar activeTopic={activeTopic} onSelectTopic={handleTopicSelect} />
          )}
          {viewMode === 'watch' && currentVideoId ? (
            <div className="flex flex-col lg:flex-row gap-6 p-4 md:p-6">
              <div className={cn('flex-1 min-w-0', extensionSettings.theaterMode && 'max-w-full')}>
                <VideoPlayer videoId={currentVideoId} />
                {videoLoading ? (
                  <div className="mt-4 space-y-3">
                    <Skeleton className="h-7 w-3/4" />
                    <div className="flex gap-3"><Skeleton className="h-10 w-10 rounded-full" /><div className="space-y-2 flex-1"><Skeleton className="h-4 w-32" /><Skeleton className="h-9 w-24 rounded-full" /></div></div>
                    <Skeleton className="h-10 w-48 rounded-full" /><Skeleton className="h-20 w-full rounded-xl" />
                  </div>
                ) : videoDetails ? (
                  <VideoInfo video={{ ...videoDetails, channelThumbnail: channelThumb || videoDetails.channelThumbnail }} onChannelClick={() => {}} />
                ) : null}
                {videoDetails && !extensionSettings.hideComments && <CommentSection videoId={currentVideoId} commentCount={videoDetails.commentCount} />}
              </div>
              {!extensionSettings.hideRelatedVideos && (
                <div className={cn('shrink-0 w-full lg:w-[400px] xl:w-[420px]', extensionSettings.sidebarScrollable && 'max-h-[calc(100vh-80px)] overflow-y-auto')}>
                  <h3 className="text-sm font-medium mb-3">Related videos</h3>
                  <div className="space-y-3">
                    {relatedLoading ? Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="flex gap-2"><Skeleton className="w-40 aspect-video rounded-lg shrink-0" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-3/4" /><Skeleton className="h-3 w-1/2" /></div></div>
                    )) : relatedVideos.length > 0 ? (
                      relatedVideos.map((rv) => <VideoCard key={rv.videoId} video={rv} onClick={handleVideoClick} variant="sidebar" />)
                    ) : (
                      <p className="text-xs text-muted-foreground">No related videos found</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : viewMode === 'search' ? (
            <div className="p-4 md:p-6">
              {apiError ? (
                renderApiError()
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-4"><Flame className="h-5 w-5 text-muted-foreground" /><h2 className="text-base font-medium">Search results for &quot;{searchQuery}&quot;</h2></div>
                  <VideoGrid videos={searchResults} loading={searchLoading} onVideoClick={handleVideoClick} onLoadMore={() => searchNextToken && fetchSearch(searchQuery, searchNextToken)} hasMore={!!searchNextToken} />
                </>
              )}
            </div>
          ) : (
            <div className="p-4 md:p-6">
              {apiError ? (
                renderApiError()
              ) : (
                <VideoGrid videos={trendingVideos} loading={trendingLoading} onVideoClick={handleVideoClick} onLoadMore={() => trendingNextToken && fetchTrending(trendingNextToken)} hasMore={!!trendingNextToken} title="Trending" />
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '@/store/app-store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  PictureInPicture2,
  Camera,
  Maximize,
  Minimize,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface VideoPlayerProps {
  videoId: string;
}

export function VideoPlayer({ videoId }: VideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const apiLoadedRef = useRef(false);

  const { extensionSettings } = useAppStore();

  const getEmbedUrl = useCallback(() => {
    const params = new URLSearchParams({
      autoplay: String(extensionSettings.autoPlay ? 1 : 0),
      loop: String(extensionSettings.loopVideo ? 1 : 0),
      playlist: extensionSettings.loopVideo ? videoId : '',
      modestbranding: '1',
      rel: '0',
      start: '0',
      enablejsapi: '1',
      origin: typeof window !== 'undefined' ? window.location.origin : '',
    });

    if (extensionSettings.hideAnnotations) {
      params.set('iv_load_policy', '3');
    }
    if (extensionSettings.hideCards) {
      params.set('controls', '0');
    }
    if (extensionSettings.hideEndScreen) {
      params.set('controls', '0');
    }
    if (extensionSettings.hidePlayerControls) {
      params.set('controls', '0');
    }
    if (extensionSettings.defaultPlaybackSpeed !== 1) {
      params.set('playbackRate', String(extensionSettings.defaultPlaybackSpeed));
    }

    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  }, [videoId, extensionSettings]);

  useEffect(() => {
    if (!apiLoadedRef.current && typeof window !== 'undefined') {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScript = document.getElementsByTagName('script')[0];
      firstScript?.parentNode?.insertBefore(tag, firstScript);
      apiLoadedRef.current = true;
    }
  }, []);

  const handlePiP = async () => {
    if (!iframeRef.current) return;
    try {
      const el = iframeRef.current as any;
      await el.requestPictureInPicture?.();
    } catch {
      // PiP not supported
    }
  };

  const handleScreenshot = () => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank');
  };

  const handleFullscreen = () => {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  };

  if (!videoId) return null;

  return (
    <TooltipProvider delayDuration={200}>
      <div ref={containerRef} className="relative w-full bg-black rounded-xl overflow-hidden group">
        <div
          className={cn(
            'relative w-full',
            extensionSettings.theaterMode
              ? 'aspect-video max-w-[1800px] mx-auto'
              : 'aspect-video',
          )}
        >
          <iframe
            ref={iframeRef}
            key={videoId}
            src={getEmbedUrl()}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            title="YouTube video player"
          />
        </div>

        {/* Custom overlay controls */}
        <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-black/70 hover:bg-black/90 text-white border-0"
                onClick={handlePiP}
              >
                <PictureInPicture2 className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Picture in Picture</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-black/70 hover:bg-black/90 text-white border-0"
                onClick={handleScreenshot}
              >
                <Camera className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Open Original</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-black/70 hover:bg-black/90 text-white border-0"
                onClick={handleFullscreen}
              >
                {typeof document !== 'undefined' && document.fullscreenElement ? (
                  <Minimize className="h-3.5 w-3.5" />
                ) : (
                  <Maximize className="h-3.5 w-3.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Fullscreen</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}

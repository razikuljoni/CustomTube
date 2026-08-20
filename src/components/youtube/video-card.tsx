'use client';

import { useAppStore } from '@/store/app-store';
import { formatDate, formatViewCount } from '@/lib/youtube';
import { cn } from '@/lib/utils';

export interface VideoCardData {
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
  viewCount?: string;
  liveBroadcastContent: string;
}

interface VideoCardProps {
  video: VideoCardData;
  onClick: (videoId: string) => void;
  variant?: 'grid' | 'list' | 'sidebar';
}

export function VideoCard({ video, onClick, variant = 'grid' }: VideoCardProps) {
  const { extensionSettings } = useAppStore();

  const isLive = video.duration === 'LIVE' || video.liveBroadcastContent === 'live';

  if (extensionSettings.hideShorts && video.duration === '0:00') return null;

  if (variant === 'sidebar') {
    return (
      <button
        onClick={() => onClick(video.videoId)}
        className="w-full flex gap-2 text-left group cursor-pointer p-1.5 rounded-lg transition-all duration-150 hover:bg-card hover:shadow-sm hover:border hover:border-border/50 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative shrink-0 w-40 aspect-video rounded-lg overflow-hidden bg-muted">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-200"
            loading="lazy"
          />
          {!extensionSettings.hideVideoDuration && video.duration && (
            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 py-0.5 rounded font-medium">
              {video.duration}
            </span>
          )}
          {isLive && (
            <span className="absolute bottom-1 right-1 bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded font-medium">
              LIVE
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0 py-0.5">
          <h3 className="text-sm font-medium line-clamp-2 leading-snug group-hover:text-primary">
            {video.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 hover:text-foreground">
            {video.channelTitle}
          </p>
          {!extensionSettings.hideUploadDate && (
            <p className="text-xs text-muted-foreground">
              {video.viewCount ? `${formatViewCount(video.viewCount)} views · ` : ''}
              {formatDate(video.publishedAt)}
            </p>
          )}
        </div>
      </button>
    );
  }

  if (variant === 'list') {
    return (
      <button
        onClick={() => onClick(video.videoId)}
        className="w-full flex gap-4 text-left group cursor-pointer p-2 rounded-xl transition-all duration-200 hover:bg-card hover:shadow-md hover:border hover:border-border/60 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="relative shrink-0 w-64 aspect-video rounded-xl overflow-hidden bg-muted">
          <img
            src={video.thumbnailHigh || video.thumbnail}
            alt={video.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-200"
            loading="lazy"
          />
          {!extensionSettings.hideVideoDuration && video.duration && (
            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
              {video.duration}
            </span>
          )}
          {isLive && (
            <span className="absolute bottom-2 right-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded font-medium">
              LIVE
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0 py-1">
          <h3 className="text-lg font-medium line-clamp-2 group-hover:text-primary">
            {video.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-2 hover:text-foreground">
            {video.viewCount ? `${formatViewCount(video.viewCount)} views · ` : ''}
            {formatDate(video.publishedAt)}
          </p>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-3">
            {video.description}
          </p>
        </div>
      </button>
    );
  }

  // Grid variant (default)
  return (
    <button
      onClick={() => onClick(video.videoId)}
      className="w-full text-left group cursor-pointer p-2 rounded-xl transition-all duration-200 hover:bg-card hover:shadow-md hover:border hover:border-border/60 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-muted">
        <img
          src={video.thumbnailHigh || video.thumbnail}
          alt={video.title}
          className={cn(
            'object-cover w-full h-full group-hover:scale-105 transition-transform duration-200',
            extensionSettings.compactMode && 'rounded-lg',
          )}
          loading="lazy"
        />
        {!extensionSettings.hideVideoDuration && video.duration && (
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
            {video.duration}
          </span>
        )}
        {isLive && (
          <span className="absolute bottom-2 right-2 bg-red-600 text-white text-xs px-2 py-0.5 rounded font-medium">
            LIVE
          </span>
        )}
      </div>
      <div className="flex gap-3 mt-3">
        {!extensionSettings.hideChannelAvatar && (
          <img
            src={video.channelThumbnail}
            alt={video.channelTitle}
            className="h-9 w-9 rounded-full shrink-0 bg-muted"
            loading="lazy"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              'font-medium line-clamp-2 leading-snug group-hover:text-primary',
              extensionSettings.compactMode ? 'text-sm' : 'text-sm',
            )}
          >
            {video.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 hover:text-foreground">
            {video.channelTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            {video.viewCount && !extensionSettings.hideViewCount && (
              <>{formatViewCount(video.viewCount)} views · </>
            )}
            {!extensionSettings.hideUploadDate && formatDate(video.publishedAt)}
          </p>
        </div>
      </div>
    </button>
  );
}
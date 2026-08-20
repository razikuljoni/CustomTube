'use client';

import { VideoCard, VideoCardData } from './video-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppStore } from '@/store/app-store';
import { cn } from '@/lib/utils';

interface VideoGridProps {
  videos: VideoCardData[];
  loading: boolean;
  onVideoClick: (videoId: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  title?: string;
}

export function VideoGrid({
  videos,
  loading,
  onVideoClick,
  onLoadMore,
  hasMore,
  title,
}: VideoGridProps) {
  const { extensionSettings } = useAppStore();

  return (
    <div className="w-full">
      {title && (
        <h2 className="text-lg font-semibold mb-4">{title}</h2>
      )}

      <div
        className={cn(
          'grid gap-4',
          extensionSettings.compactMode
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
        )}
      >
        {loading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-video w-full rounded-xl" />
                <div className="flex gap-3">
                  <Skeleton className="h-9 w-9 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              </div>
            ))
          : videos.map((video) => (
              <VideoCard
                key={video.videoId}
                video={video}
                onClick={onVideoClick}
                variant="grid"
              />
            ))}
      </div>

      {hasMore && !loading && (
        <div className="flex justify-center mt-8">
          <button
            onClick={onLoadMore}
            className="px-6 py-2.5 bg-secondary hover:bg-secondary/80 rounded-full text-sm font-medium transition-colors"
          >
            Load More
          </button>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/app-store';
import { cn } from '@/lib/utils';
import { formatDate, formatViewCount, type YouTubeVideo } from '@/lib/youtube';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Download,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  Bell,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface VideoInfoProps {
  video: YouTubeVideo;
  onChannelClick: (channelId: string) => void;
}

export function VideoInfo({ video, onChannelClick }: VideoInfoProps) {
  const { extensionSettings, descriptionExpanded, setDescriptionExpanded } = useAppStore();
  const [subscribed, setSubscribed] = useState(false);

  if (extensionSettings.hideDescription) return null;

  const isLive = video.liveBroadcastContent === 'live';

  return (
    <TooltipProvider delayDuration={200}>
      <div className="mt-3 space-y-3">
        {/* Title */}
        <h1 className="text-xl font-bold leading-tight">{video.title}</h1>

        {/* Channel info & actions row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Channel */}
          <div className="flex items-center gap-3">
            {!extensionSettings.hideChannelAvatar && (
              <Avatar className="h-10 w-10 cursor-pointer" onClick={() => onChannelClick(video.channelId)}>
                <AvatarImage src={video.channelThumbnail} alt={video.channelTitle} />
                <AvatarFallback>{video.channelTitle?.[0]}</AvatarFallback>
              </Avatar>
            )}
            <div>
              <button
                onClick={() => onChannelClick(video.channelId)}
                className="font-medium text-sm hover:text-primary transition-colors"
              >
                {video.channelTitle}
              </button>
              {!extensionSettings.hideSubscriberCount && (
                <p className="text-xs text-muted-foreground">Channel</p>
              )}
            </div>
            <Button
              variant={subscribed ? 'secondary' : 'default'}
              size="sm"
              className="rounded-full ml-2"
              onClick={() => setSubscribed(!subscribed)}
            >
              {subscribed ? (
                <>
                  <Bell className="h-4 w-4 mr-1.5" />
                  Subscribed
                </>
              ) : (
                'Subscribe'
              )}
            </Button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center bg-secondary rounded-full overflow-hidden">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="rounded-none h-9 gap-1.5 px-4">
                    <ThumbsUp className="h-4 w-4" />
                    {!extensionSettings.hideLikeCount && video.likeCount && (
                      <span className="text-sm">{formatViewCount(video.likeCount)}</span>
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Like</TooltipContent>
              </Tooltip>
              <Separator orientation="vertical" className="h-6" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="rounded-none h-9">
                    <ThumbsDown className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Dislike</TooltipContent>
              </Tooltip>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="secondary" size="sm" className="rounded-full h-9 gap-1.5">
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
              </TooltipTrigger>
              <TooltipContent>Share</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="secondary" size="sm" className="rounded-full h-9 gap-1.5">
                  <Download className="h-4 w-4" />
                  Download
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download</TooltipContent>
            </Tooltip>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full h-9 w-9">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Save to Watch Later</DropdownMenuItem>
                <DropdownMenuItem>Save to Playlist</DropdownMenuItem>
                <DropdownMenuItem>Report</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {!extensionSettings.hideViewCount && (
            <span className="font-medium text-foreground">
              {formatViewCount(video.viewCount)} views
            </span>
          )}
          {!extensionSettings.hideUploadDate && video.publishedAt && (
            <span>{formatDate(video.publishedAt)}</span>
          )}
          {isLive && (
            <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded font-medium">
              LIVE
            </span>
          )}
        </div>

        {/* Description */}
        <div className="bg-secondary/50 rounded-xl p-3">
          <div
            className={cn(
              'text-sm whitespace-pre-wrap break-words',
              !descriptionExpanded && 'line-clamp-3',
            )}
          >
            {video.description || 'No description available.'}
          </div>
          <button
            onClick={() => setDescriptionExpanded(!descriptionExpanded)}
            className="flex items-center gap-1 text-sm font-medium mt-2 hover:text-primary"
          >
            {descriptionExpanded ? (
              <>
                Show less <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Show more <ChevronDown className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </TooltipProvider>
  );
}



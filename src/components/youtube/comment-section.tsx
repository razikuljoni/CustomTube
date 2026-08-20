'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/app-store';
import { type YouTubeComment } from '@/lib/youtube';
import { formatDate } from '@/lib/youtube';
import { apiFetch } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThumbsUp, ChevronDown, MessageSquare } from 'lucide-react';

interface CommentSectionProps {
  videoId: string;
  commentCount: string;
}

export function CommentSection({ videoId, commentCount }: CommentSectionProps) {
  const { extensionSettings, commentsSortBy, setCommentsSortBy } = useAppStore();
  const [comments, setComments] = useState<YouTubeComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(
    async (pageToken?: string) => {
      if (!videoId) return;
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string> = {
          videoId,
          order: commentsSortBy,
        };
        if (pageToken) params.pageToken = pageToken;

        const res = await apiFetch('/api/youtube/comments', params);
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          setError(body?.error || 'Failed to load comments');
          setLoading(false);
          return;
        }
        const data = await res.json();

        if (data.error) {
          setError(data.error);
          return;
        }

        if (pageToken) {
          setComments((prev) => [...prev, ...data.items]);
        } else {
          setComments(data.items || []);
        }
        setNextPageToken(data.nextPageToken || null);
      } catch (err: any) {
        setError('Network error. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    [videoId, commentsSortBy]
  );

  useEffect(() => {
    setComments([]);
    setNextPageToken(null);
    fetchComments();
  }, [fetchComments]);

  if (extensionSettings.hideComments) return null;

  return (
    <div className="mt-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Comments
          {commentCount && (
            <span className="text-sm font-normal text-muted-foreground">
              {parseInt(commentCount).toLocaleString()}
            </span>
          )}
        </h3>
        <Tabs
          value={commentsSortBy}
          onValueChange={(v) => setCommentsSortBy(v as 'top' | 'newest')}
        >
          <TabsList className="h-8">
            <TabsTrigger value="top" className="text-xs h-6 px-3">
              Top Comments
            </TabsTrigger>
            <TabsTrigger value="newest" className="text-xs h-6 px-3">
              Newest First
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Comments List */}
      {error ? (
        <p className="text-sm text-muted-foreground py-4">{error}</p>
      ) : (
        <ScrollArea className="max-h-[600px]">
          <div className="space-y-4 pr-2">
            {loading && comments.length === 0
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex gap-3">
                    <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </div>
                ))
              : comments.map((comment) => (
                  <CommentItem key={comment.commentId} comment={comment} />
                ))}

            {nextPageToken && (
              <Button
                variant="ghost"
                className="w-full"
                onClick={() => fetchComments(nextPageToken!)}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Show more comments'}
                <ChevronDown className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

function CommentItem({ comment }: { comment: YouTubeComment }) {
  return (
    <div className="flex gap-3 group">
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarImage src={comment.authorProfileImage} alt={comment.authorName} />
        <AvatarFallback>{comment.authorName?.[0]}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium">{comment.authorName}</span>
          <span className="text-xs text-muted-foreground">
            {formatDate(comment.publishedAt)}
          </span>
        </div>
        <p className="text-sm mt-0.5 whitespace-pre-wrap break-words">{comment.textDisplay}</p>
        <div className="flex items-center gap-2 mt-1">
          <button className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
            <ThumbsUp className="h-3.5 w-3.5" />
            {comment.likeCount > 0 && (
              <span className="text-xs">{comment.likeCount}</span>
            )}
          </button>
          <button className="text-muted-foreground hover:text-foreground transition-colors">
            <ThumbsUp className="h-3.5 w-3.5 rotate-180" />
          </button>
          <button className="text-xs text-muted-foreground hover:text-foreground transition-colors font-medium ml-2">
            Reply
          </button>
        </div>

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 ml-2 border-l-2 border-muted pl-4 space-y-3">
            {comment.replies.map((reply) => (
              <div key={reply.commentId} className="flex gap-3">
                <Avatar className="h-6 w-6 shrink-0">
                  <AvatarImage src={reply.authorProfileImage} alt={reply.authorName} />
                  <AvatarFallback className="text-[10px]">{reply.authorName?.[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium">{reply.authorName}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(reply.publishedAt)}
                    </span>
                  </div>
                  <p className="text-sm mt-0.5">{reply.textDisplay}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

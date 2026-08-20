'use client';

import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const YOUTUBE_TOPICS = [
  'All',
  'Music',
  'Gaming',
  'News',
  'Live',
  'Podcasts',
  'Programming',
  'Tech',
  'Lo-Fi',
  'Cooking',
  'Sports',
  'Recently uploaded',
] as const;

export type YouTubeTopic = (typeof YOUTUBE_TOPICS)[number];

interface TopicBarProps {
  activeTopic: string;
  onSelectTopic: (topic: string) => void;
}

export function TopicBar({ activeTopic, onSelectTopic }: TopicBarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const checkScroll = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setShowLeftArrow(container.scrollLeft > 10);
    setShowRightArrow(
      container.scrollLeft < container.scrollWidth - container.clientWidth - 10
    );
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    checkScroll();
    container.addEventListener('scroll', checkScroll);
    window.addEventListener('resize', checkScroll);
    return () => {
      container.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, []);

  const handleScroll = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const scrollAmount = direction === 'left' ? -250 : 250;
    container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  return (
    <div className="relative sticky top-14 z-40 bg-background/95 backdrop-blur border-b border-border/60 py-2 px-3">
      <div className="relative flex items-center group">
        {/* Left Arrow Button */}
        {showLeftArrow && (
          <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center pr-4 bg-gradient-to-r from-background via-background/90 to-transparent">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full bg-background border border-border shadow-sm shrink-0"
              onClick={() => handleScroll('left')}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Scrollable Container */}
        <div
          ref={scrollContainerRef}
          className="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5 px-1 scroll-smooth"
        >
          {YOUTUBE_TOPICS.map((topic) => {
            const isActive = activeTopic === topic;
            return (
              <button
                key={topic}
                onClick={() => onSelectTopic(topic)}
                className={cn(
                  'h-8 px-3 text-xs font-medium rounded-lg whitespace-nowrap transition-colors border shrink-0',
                  isActive
                    ? 'bg-foreground text-background border-foreground font-semibold'
                    : 'bg-muted/60 text-foreground border-transparent hover:bg-muted hover:border-border'
                )}
              >
                {topic}
              </button>
            );
          })}
        </div>

        {/* Right Arrow Button */}
        {showRightArrow && (
          <div className="absolute right-0 top-0 bottom-0 z-10 flex items-center pl-4 bg-gradient-to-l from-background via-background/90 to-transparent">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full bg-background border border-border shadow-sm shrink-0"
              onClick={() => handleScroll('right')}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

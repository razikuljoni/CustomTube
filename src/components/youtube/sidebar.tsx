'use client';

import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Home,
  Flame,
  Clock,
  ThumbsUp,
  ListVideo,
  Gamepad2,
  Music,
  Newspaper,
  Trophy,
  Lightbulb,
  Shirt,
  Radio,
  Film,
  X,
} from 'lucide-react';

interface SidebarProps {
  onNavigate: (mode: 'home' | 'search' | 'watch', query?: string) => void;
}

const mainItems = [
  { icon: Home, label: 'Home', mode: 'home' as const, query: undefined },
  { icon: Flame, label: 'Trending', mode: 'home' as const, query: undefined },
  { icon: ListVideo, label: 'Subscriptions', mode: 'search' as const, query: 'Subscriptions' },
];

const libraryItems = [
  { icon: Clock, label: 'History', mode: 'search' as const, query: 'History' },
  { icon: ThumbsUp, label: 'Liked Videos', mode: 'search' as const, query: 'Liked Videos' },
];

const exploreItems = [
  { icon: Flame, label: 'Trending', mode: 'home' as const, query: undefined },
  { icon: Music, label: 'Music', mode: 'search' as const, query: 'Music' },
  { icon: Gamepad2, label: 'Gaming', mode: 'search' as const, query: 'Gaming' },
  { icon: Newspaper, label: 'News', mode: 'search' as const, query: 'News' },
  { icon: Trophy, label: 'Sports', mode: 'search' as const, query: 'Sports' },
  { icon: Lightbulb, label: 'Learning', mode: 'search' as const, query: 'Learning' },
  { icon: Shirt, label: 'Fashion & Beauty', mode: 'search' as const, query: 'Fashion & Beauty' },
  { icon: Radio, label: 'Podcasts', mode: 'search' as const, query: 'Podcasts' },
  { icon: Film, label: 'Movies', mode: 'search' as const, query: 'Movies' },
];

export function Sidebar({ onNavigate }: SidebarProps) {
  const {
    extensionSettings,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    viewMode,
  } = useAppStore();

  if (extensionSettings.hideSidebar && !mobileSidebarOpen) return null;

  const handleNav = (mode: 'home' | 'search' | 'watch', query?: string) => {
    onNavigate(mode, query);
    setMobileSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="py-3 px-2">
      {/* Mobile close */}
      <div className="flex items-center justify-between px-2 mb-2 md:hidden">
        <span className="font-semibold text-sm">Menu</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Main Nav */}
      <div className="space-y-0.5">
        {mainItems.map((item) => (
          <Button
            key={item.label}
            variant={viewMode === item.mode ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-5 h-10 px-3 font-normal text-sm cursor-pointer transition-all hover:bg-muted/80 active:scale-[0.98]"
            onClick={() => handleNav(item.mode, item.query)}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </Button>
        ))}
      </div>

      <Separator className="my-3" />

      {/* Library */}
      <div className="space-y-0.5">
        <p className="px-3 mb-2 text-sm font-medium">Library</p>
        {libraryItems.map((item) => (
          <Button
            key={item.label}
            variant="ghost"
            className="w-full justify-start gap-5 h-10 px-3 font-normal text-sm cursor-pointer transition-all hover:bg-muted/80 active:scale-[0.98]"
            onClick={() => handleNav(item.mode, item.query)}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </Button>
        ))}
      </div>

      <Separator className="my-3" />

      {/* Explore - full sidebar only */}
      <div className="hidden md:block space-y-0.5">
        <p className="px-3 mb-2 text-sm font-medium">Explore</p>
        {exploreItems.map((item) => (
          <Button
            key={item.label}
            variant="ghost"
            className="w-full justify-start gap-5 h-10 px-3 font-normal text-sm cursor-pointer transition-all hover:bg-muted/80 active:scale-[0.98]"
            onClick={() => handleNav(item.mode, item.query)}
          >
            <item.icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed md:sticky top-14 left-0 z-40 h-[calc(100vh-56px)] bg-background border-r border-border shrink-0 transition-transform duration-200',
          mobileSidebarOpen
            ? 'translate-x-0 w-64'
            : '-translate-x-full md:translate-x-0',
          'w-64',
        )}
      >
        <ScrollArea className="h-full">{sidebarContent}</ScrollArea>
      </aside>
    </>
  );
}

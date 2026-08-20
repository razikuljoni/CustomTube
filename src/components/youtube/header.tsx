'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/app-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Menu,
  Search,
  Mic,
  Puzzle,
  X,
  Home,
  Eye,
  EyeOff,
  Play,
  MessageSquare,
  PanelLeft,
  PanelLeftClose,
  Layout,
  Monitor,
  Moon,
  Sun,
  Film,
  Clock,
  ThumbsUp,
  User,
  RotateCcw,
  Zap,
  Type,
  Square,
  ListVideo,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onSearch: (query: string) => void;
  onLogoClick: () => void;
}

export function Header({ onSearch, onLogoClick }: HeaderProps) {
  const [searchInput, setSearchInput] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const {
    googleAccessToken,
    googleUser,
    clearAuth,
    extensionSettings,
    updateExtensionSetting,
    resetExtensionSettings,
    extensionPanelOpen,
    setExtensionPanelOpen,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    viewMode,
    searchQuery,
    setSearchQuery,
  } = useAppStore();

  // Close user menu on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showUserMenu]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (searchInput.trim()) {
      setSearchQuery(searchInput.trim());
      onSearch(searchInput.trim());
    }
  };

  const extensionGroups = [
    {
      title: 'Layout',
      icon: <Layout className="h-4 w-4" />,
      settings: [
        { key: 'hideSidebar' as const, label: 'Hide Sidebar', icon: <PanelLeftClose className="h-4 w-4" /> },
        { key: 'hideTopicBar' as const, label: 'Hide Topic Filter Bar', icon: <Layout className="h-4 w-4" /> },
        { key: 'hideRelatedVideos' as const, label: 'Hide Related Videos', icon: <ListVideo className="h-4 w-4" /> },
        { key: 'sidebarScrollable' as const, label: 'Scrollable Sidebar', icon: <PanelLeft className="h-4 w-4" /> },
        { key: 'compactMode' as const, label: 'Compact Mode', icon: <Layout className="h-4 w-4" /> },
        { key: 'theaterMode' as const, label: 'Theater Mode', icon: <Monitor className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Comments & Chat',
      icon: <MessageSquare className="h-4 w-4" />,
      settings: [
        { key: 'hideComments' as const, label: 'Hide Comments', icon: <MessageSquare className="h-4 w-4" /> },
        { key: 'hideLiveChat' as const, label: 'Hide Live Chat', icon: <MessageSquare className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Content Filtering',
      icon: <Eye className="h-4 w-4" />,
      settings: [
        { key: 'hideShorts' as const, label: 'Hide Shorts', icon: <Film className="h-4 w-4" /> },
        { key: 'hideDescription' as const, label: 'Hide Description', icon: <Type className="h-4 w-4" /> },
        { key: 'hideEndScreen' as const, label: 'Hide End Screen', icon: <Square className="h-4 w-4" /> },
        { key: 'hideAnnotations' as const, label: 'Hide Annotations', icon: <EyeOff className="h-4 w-4" /> },
        { key: 'hideCards' as const, label: 'Hide Cards', icon: <Square className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Video Info',
      icon: <Eye className="h-4 w-4" />,
      settings: [
        { key: 'hideViewCount' as const, label: 'Hide View Count', icon: <Eye className="h-4 w-4" /> },
        { key: 'hideLikeCount' as const, label: 'Hide Like Count', icon: <ThumbsUp className="h-4 w-4" /> },
        { key: 'hideUploadDate' as const, label: 'Hide Upload Date', icon: <Clock className="h-4 w-4" /> },
        { key: 'hideVideoDuration' as const, label: 'Hide Video Duration', icon: <Clock className="h-4 w-4" /> },
        { key: 'hideChannelAvatar' as const, label: 'Hide Channel Avatar', icon: <User className="h-4 w-4" /> },
        { key: 'hideSubscriberCount' as const, label: 'Hide Subscriber Count', icon: <Eye className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Player',
      icon: <Play className="h-4 w-4" />,
      settings: [
        { key: 'autoPlay' as const, label: 'Auto-Play Next', icon: <Play className="h-4 w-4" /> },
        { key: 'loopVideo' as const, label: 'Loop Video', icon: <RotateCcw className="h-4 w-4" /> },
        { key: 'hidePlayerControls' as const, label: 'Hide Player Controls', icon: <EyeOff className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Theme',
      icon: <Monitor className="h-4 w-4" />,
      settings: [
        { key: 'forceDarkMode' as const, label: 'Force Dark Mode', icon: <Moon className="h-4 w-4" /> },
        { key: 'forceLightMode' as const, label: 'Force Light Mode', icon: <Sun className="h-4 w-4" /> },
        { key: 'reduceAnimations' as const, label: 'Reduce Animations', icon: <Zap className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Feed',
      icon: <Home className="h-4 w-4" />,
      settings: [
        { key: 'hideRecommended' as const, label: 'Hide Recommended', icon: <ListVideo className="h-4 w-4" /> },
        { key: 'hideTrending' as const, label: 'Hide Trending', icon: <Zap className="h-4 w-4" /> },
      ],
    },
  ];

  const activeCount = Object.entries(extensionSettings).filter(([, v]) => v === true).length;

  return (
    <TooltipProvider delayDuration={300}>
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="flex items-center justify-between h-14 px-4 gap-2">
          {/* Left section */}
          <div className="flex items-center gap-2 shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Menu</TooltipContent>
            </Tooltip>

            <button
              onClick={onLogoClick}
              className="flex items-center gap-1.5 hover:opacity-80 transition-opacity shrink-0"
            >
              <div className="bg-red-600 rounded-lg p-1.5">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <span className="text-lg font-semibold tracking-tight hidden sm:inline">CustomTube</span>
            </button>
          </div>

          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="flex items-center flex-1 max-w-2xl mx-auto"
          >
            <div className="flex flex-1 items-center">
              {viewMode === 'search' && searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0 hidden md:flex"
                  onClick={() => {
                    setSearchInput('');
                    onLogoClick();
                  }}
                >
                  <ChevronRight className="h-4 w-4 rotate-180" />
                </Button>
              )}
              <div className="relative flex-1">
                <Input
                  ref={inputRef}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search YouTube"
                  className="rounded-r-none border-r-0 h-10 focus-visible:ring-1"
                  onFocus={(e) => e.target.select()}
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                className="rounded-l-none h-10 px-6"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Right section */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Extension Panel Toggle */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={extensionPanelOpen ? 'secondary' : 'ghost'}
                  size="icon"
                  className="relative"
                  onClick={() => setExtensionPanelOpen(!extensionPanelOpen)}
                >
                  <Puzzle className="h-5 w-5" />
                  {activeCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center"
                    >
                      {activeCount}
                    </Badge>
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Extensions ({activeCount} active)</TooltipContent>
            </Tooltip>

            {/* User avatar / sign-in prompt */}
            {googleAccessToken && googleUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 rounded-full hover:bg-muted/50 px-1.5 py-1.5 transition-colors"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={googleUser.picture} alt={googleUser.name} />
                    <AvatarFallback className="text-xs">
                      {googleUser.name?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium hidden md:inline max-w-[120px] truncate">
                    {googleUser.name}
                  </span>
                </button>

                {/* User dropdown menu */}
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-popover border border-border rounded-lg shadow-lg z-50 overflow-hidden">
                    <div className="flex items-center gap-3 p-3 border-b border-border">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={googleUser.picture} alt={googleUser.name} />
                        <AvatarFallback>{googleUser.name?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{googleUser.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{googleUser.email}</p>
                      </div>
                    </div>
                    <div className="p-1">
                      <button
                        onClick={() => {
                          clearAuth();
                          setShowUserMenu(false);
                        }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={onLogoClick}
                  >
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline">Sign in</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">Sign in with Google</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
      </header>

      {/* Extension Panel Sheet */}
      <Sheet open={extensionPanelOpen} onOpenChange={setExtensionPanelOpen}>
        <SheetContent side="right" className="w-[380px] sm:w-[420px] p-0">
          <SheetHeader className="p-4 pb-0 space-y-1">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-2">
                <Puzzle className="h-5 w-5" />
                Extension Settings
              </SheetTitle>
              {activeCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {activeCount} active
                </Badge>
              )}
            </div>
          </SheetHeader>

          <div className="px-4 py-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:text-destructive"
              onClick={resetExtensionSettings}
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Reset All to Default
            </Button>
          </div>

          <ScrollArea className="h-[calc(100vh-120px)]">
            <div className="px-4 pb-6 space-y-4">
              {extensionGroups.map((group) => (
                <div key={group.title}>
                  <div className="flex items-center gap-2 mb-3">
                    {group.icon}
                    <h3 className="font-medium text-sm">{group.title}</h3>
                  </div>
                  <div className="space-y-1 ml-6">
                    {group.title === 'Theme' && (
                      <div className="mb-3 space-y-2">
                        <Label className="text-xs text-muted-foreground">Select Preset Theme</Label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { id: 'dark', label: 'Default Dark', bg: 'bg-neutral-900 text-white border-neutral-700' },
                            { id: 'light', label: 'Default Light', bg: 'bg-white text-black border-neutral-300' },
                            { id: 'amoled', label: 'AMOLED Black', bg: 'bg-black text-white border-neutral-800' },
                            { id: 'dracula', label: 'Dracula', bg: 'bg-[#282a36] text-[#f8f8f2] border-[#6272a4]' },
                            { id: 'nord', label: 'Nord Ice', bg: 'bg-[#2e3440] text-[#eceff4] border-[#4c566a]' },
                            { id: 'monokai', label: 'Monokai Pro', bg: 'bg-[#272822] text-[#f8f8f2] border-[#75715e]' },
                            { id: 'cyberpunk', label: 'Cyberpunk', bg: 'bg-[#0d0f18] text-[#00f0ff] border-[#ff0055]' },
                            { id: 'solarized', label: 'Solarized', bg: 'bg-[#002b36] text-[#839496] border-[#073642]' },
                          ].map((t) => (
                            <Button
                              key={t.id}
                              size="sm"
                              variant="outline"
                              className={`h-8 justify-start text-xs font-normal px-2 ${t.bg} ${
                                extensionSettings.activeTheme === t.id ? 'ring-2 ring-primary ring-offset-1 font-semibold' : ''
                              }`}
                              onClick={() => updateExtensionSetting('activeTheme', t.id as any)}
                            >
                              {t.label}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}
                    {group.settings.map((setting) => (
                      <div
                        key={setting.key}
                        className="flex items-center justify-between py-1.5"
                      >
                        <div className="flex items-center gap-2 text-sm">
                          {setting.icon}
                          <Label
                            htmlFor={`ext-${setting.key}`}
                            className="cursor-pointer"
                          >
                            {setting.label}
                          </Label>
                        </div>
                        <Switch
                          id={`ext-${setting.key}`}
                          checked={extensionSettings[setting.key] as boolean}
                          onCheckedChange={(checked) => {
                            if (setting.key === 'forceDarkMode' && checked) {
                              updateExtensionSetting('forceLightMode', false);
                            } else if (setting.key === 'forceLightMode' && checked) {
                              updateExtensionSetting('forceDarkMode', false);
                            }
                            updateExtensionSetting(setting.key, checked as boolean);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <Separator className="mt-3" />
                </div>
              ))}

              {/* Playback Speed */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="h-4 w-4" />
                  <h3 className="font-medium text-sm">Playback Speed</h3>
                </div>
                <div className="ml-6">
                  <p className="text-xs text-muted-foreground mb-2">
                    Default: {extensionSettings.defaultPlaybackSpeed}x
                  </p>
                  <div className="flex gap-1.5 flex-wrap">
                    {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((speed) => (
                      <Button
                        key={speed}
                        size="sm"
                        variant={extensionSettings.defaultPlaybackSpeed === speed ? 'default' : 'outline'}
                        className="h-7 px-2.5 text-xs"
                        onClick={() => updateExtensionSetting('defaultPlaybackSpeed', speed)}
                      >
                        {speed}x
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </TooltipProvider>
  );
}

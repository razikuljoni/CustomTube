import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ExtensionSettings {
  // Layout
  hideSidebar: boolean;
  hideRelatedVideos: boolean;
  sidebarScrollable: boolean;
  compactMode: boolean;
  theaterMode: boolean;

  // Comments
  hideComments: boolean;
  hideLiveChat: boolean;

  // Content Filtering
  hideShorts: boolean;
  hideDescription: boolean;
  hideEndScreen: boolean;
  hideAnnotations: boolean;
  hideCards: boolean;

  // Video Info
  hideViewCount: boolean;
  hideLikeCount: boolean;
  hideUploadDate: boolean;
  hideVideoDuration: boolean;
  hideChannelAvatar: boolean;
  hideSubscriberCount: boolean;

  // Player
  autoPlay: boolean;
  loopVideo: boolean;
  defaultPlaybackSpeed: number;
  hidePlayerControls: boolean;

  // Theme
  forceDarkMode: boolean;
  forceLightMode: boolean;
  reduceAnimations: boolean;

  // Feed
  hideRecommended: boolean;
  hideTrending: boolean;
}

export const defaultExtensionSettings: ExtensionSettings = {
  hideSidebar: false,
  hideRelatedVideos: false,
  sidebarScrollable: false,
  compactMode: false,
  theaterMode: false,
  hideComments: false,
  hideLiveChat: true,
  hideShorts: false,
  hideDescription: false,
  hideEndScreen: false,
  hideAnnotations: true,
  hideCards: false,
  hideViewCount: false,
  hideLikeCount: false,
  hideUploadDate: false,
  hideVideoDuration: false,
  hideChannelAvatar: false,
  hideSubscriberCount: false,
  autoPlay: true,
  loopVideo: false,
  defaultPlaybackSpeed: 1,
  hidePlayerControls: false,
  forceDarkMode: false,
  forceLightMode: false,
  reduceAnimations: false,
  hideRecommended: false,
  hideTrending: false,
};

export type ViewMode = 'home' | 'watch' | 'search';

interface AppState {
  // Google OAuth
  googleClientId: string;
  setGoogleClientId: (id: string) => void;
  googleAccessToken: string;
  setGoogleAccessToken: (token: string) => void;
  googleUser: { name: string; email: string; picture: string } | null;
  setGoogleUser: (user: { name: string; email: string; picture: string } | null) => void;
  clearAuth: () => void;

  // Navigation
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentVideoId: string | null;
  setCurrentVideoId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchPageToken: string | null;
  setSearchPageToken: (token: string | null) => void;

  // Extension Settings
  extensionSettings: ExtensionSettings;
  updateExtensionSetting: <K extends keyof ExtensionSettings>(key: K, value: ExtensionSettings[K]) => void;
  resetExtensionSettings: () => void;

  // UI State
  extensionPanelOpen: boolean;
  setExtensionPanelOpen: (open: boolean) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  descriptionExpanded: boolean;
  setDescriptionExpanded: (expanded: boolean) => void;
  commentsSortBy: 'top' | 'newest';
  setCommentsSortBy: (sort: 'top' | 'newest') => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Google OAuth
      googleClientId: '',
      setGoogleClientId: (id) => set({ googleClientId: id }),
      googleAccessToken: '',
      setGoogleAccessToken: (token) => set({ googleAccessToken: token }),
      googleUser: null,
      setGoogleUser: (user) => set({ googleUser: user }),
      clearAuth: () => set({ googleAccessToken: '', googleUser: null }),

      // Navigation
      viewMode: 'home',
      setViewMode: (mode) => set({ viewMode: mode }),
      currentVideoId: null,
      setCurrentVideoId: (id) => set({ currentVideoId: id, viewMode: id ? 'watch' : 'home' }),
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      searchPageToken: null,
      setSearchPageToken: (token) => set({ searchPageToken: token }),

      // Extension Settings
      extensionSettings: defaultExtensionSettings,
      updateExtensionSetting: (key, value) =>
        set((state) => ({
          extensionSettings: { ...state.extensionSettings, [key]: value },
        })),
      resetExtensionSettings: () =>
        set({ extensionSettings: defaultExtensionSettings }),

      // UI State
      extensionPanelOpen: false,
      setExtensionPanelOpen: (open) => set({ extensionPanelOpen: open }),
      mobileSidebarOpen: false,
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
      descriptionExpanded: false,
      setDescriptionExpanded: (expanded) => set({ descriptionExpanded: expanded }),
      commentsSortBy: 'top',
      setCommentsSortBy: (sort) => set({ commentsSortBy: sort }),
    }),
    {
      name: 'yt-custom-store',
      partialize: (state) => ({
        googleClientId: state.googleClientId,
        // NOTE: googleAccessToken is NOT persisted — OAuth tokens expire (~1 hour).
        // Re-authentication is required on page reload, which is safer.
        extensionSettings: state.extensionSettings,
      }),
    }
  )
);

// Computed: is the user authenticated?
export function isAuthenticated(): boolean {
  return !!useAppStore.getState().googleAccessToken;
}

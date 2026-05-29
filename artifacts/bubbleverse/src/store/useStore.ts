import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NFTCollection } from '@/lib/types';

export type Timeframe = 'day' | 'week' | 'month' | 'year';

interface StoreState {
  // ── Collection selection ──────────────────────────────────────────────────
  selectedCollection: NFTCollection | null;
  setSelectedCollection: (collection: NFTCollection | null) => void;

  // ── Watchlist ─────────────────────────────────────────────────────────────
  watchlist: string[];
  addToWatchlist: (slug: string) => void;
  removeFromWatchlist: (slug: string) => void;
  isWatched: (slug: string) => boolean;

  // ── Filters ───────────────────────────────────────────────────────────────
  sortBy: string;
  setSortBy: (sortBy: string) => void;

  timeframe: string;
  setTimeframe: (timeframe: string) => void;

  sizeMetric: string;
  setSizeMetric: (sizeMetric: string) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;

  viewMode: 'bubbles' | 'list';
  setViewMode: (mode: 'bubbles' | 'list') => void;

  verifiedOnly: boolean;
  setVerifiedOnly: (v: boolean) => void;

  watchlistOnly: boolean;
  setWatchlistOnly: (v: boolean) => void;

  // ── Panels ────────────────────────────────────────────────────────────────
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;

  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;

  // ── Settings (persisted) ──────────────────────────────────────────────────
  showAsCurrency: boolean;
  setShowAsCurrency: (v: boolean) => void;

  hideZeroMovements: boolean;
  setHideZeroMovements: (v: boolean) => void;

  tableCollapsed: boolean;
  setTableCollapsed: (v: boolean) => void;

  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      selectedCollection: null,
      setSelectedCollection: (collection) => set({ selectedCollection: collection }),

      watchlist: [],
      addToWatchlist: (slug) =>
        set((state) => ({ watchlist: [...new Set([...state.watchlist, slug])] })),
      removeFromWatchlist: (slug) =>
        set((state) => ({ watchlist: state.watchlist.filter((s) => s !== slug) })),
      isWatched: (slug) => get().watchlist.includes(slug),

      sortBy: 'volume24h',
      setSortBy: (sortBy) => set({ sortBy }),

      timeframe: '24h',
      setTimeframe: (timeframe) => set({ timeframe }),

      sizeMetric: 'volume24h',
      setSizeMetric: (sizeMetric) => set({ sizeMetric }),

      searchQuery: '',
      setSearchQuery: (searchQuery) => set({ searchQuery }),

      viewMode: 'bubbles',
      setViewMode: (viewMode) => set({ viewMode }),

      verifiedOnly: false,
      setVerifiedOnly: (verifiedOnly) => set({ verifiedOnly }),

      watchlistOnly: false,
      setWatchlistOnly: (watchlistOnly) => set({ watchlistOnly }),

      settingsOpen: false,
      setSettingsOpen: (settingsOpen) => set({ settingsOpen }),

      menuOpen: false,
      setMenuOpen: (menuOpen) => set({ menuOpen }),

      showAsCurrency: true,
      setShowAsCurrency: (showAsCurrency) => set({ showAsCurrency }),

      hideZeroMovements: false,
      setHideZeroMovements: (hideZeroMovements) => set({ hideZeroMovements }),

      tableCollapsed: false,
      setTableCollapsed: (tableCollapsed) => set({ tableCollapsed }),

      reduceMotion: false,
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
    }),
    {
      name: 'bubbleverse-storage',
      partialize: (state) => ({
        watchlist: state.watchlist,
        showAsCurrency: state.showAsCurrency,
        hideZeroMovements: state.hideZeroMovements,
        tableCollapsed: state.tableCollapsed,
        reduceMotion: state.reduceMotion,
      }),
    }
  )
);

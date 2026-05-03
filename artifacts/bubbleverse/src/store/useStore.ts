import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NFTCollection } from '@/lib/types';

interface StoreState {
  selectedCollection: NFTCollection | null;
  setSelectedCollection: (collection: NFTCollection | null) => void;

  watchlist: string[];
  addToWatchlist: (slug: string) => void;
  removeFromWatchlist: (slug: string) => void;
  isWatched: (slug: string) => boolean;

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
    }),
    {
      name: 'bubbleverse-storage',
      partialize: (state) => ({ watchlist: state.watchlist }),
    }
  )
);

import { create } from 'zustand';
import { storage } from '../storage';

interface FavoriteStore {
  favoriteProductIds: string[];
  addFavorite: (productId: string) => void;
  removeFavorite: (productId: string) => void;
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  loadFavorites: () => void;
  clearFavorites: () => void;
}

const useFavoriteStore = create<FavoriteStore>((set, get) => ({
  favoriteProductIds: [],

  addFavorite: (productId: string) => {
    const currentFavorites = get().favoriteProductIds;
    if (!currentFavorites.includes(productId)) {
      const newFavorites = [...currentFavorites, productId];
      set({ favoriteProductIds: newFavorites });
      storage.set('favorites', JSON.stringify(newFavorites));
    }
  },

  removeFavorite: (productId: string) => {
    const currentFavorites = get().favoriteProductIds;
    const newFavorites = currentFavorites.filter(id => id !== productId);
    set({ favoriteProductIds: newFavorites });
    storage.set('favorites', JSON.stringify(newFavorites));
  },

  toggleFavorite: (productId: string) => {
    const isCurrentlyFavorite = get().isFavorite(productId);
    if (isCurrentlyFavorite) {
      get().removeFavorite(productId);
    } else {
      get().addFavorite(productId);
    }
  },

  isFavorite: (productId: string) => {
    return get().favoriteProductIds.includes(productId);
  },

  loadFavorites: () => {
    try {
      const storedFavorites = storage.getString('favorites');
      if (storedFavorites) {
        const favorites = JSON.parse(storedFavorites);
        set({ favoriteProductIds: favorites });
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
      set({ favoriteProductIds: [] });
    }
  },

  clearFavorites: () => {
    set({ favoriteProductIds: [] });
    storage.delete('favorites');
  }
}));

export default useFavoriteStore;

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { getFavorites, addFavorite, removeFavorite, Favorite } from '../services/favorites';
import { useAuth } from './AuthContext';

type FavoritesContextType = {
  favorites: Favorite[];
  favoriteIds: Set<string>;
  isFavorite: (propertyId: string) => boolean;
  toggleFavorite: (propertyId: string) => Promise<void>;
  refreshFavorites: () => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  const refreshFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    try {
      const data = await getFavorites();
      setFavorites(data);
    } catch (error) {
      console.log('Erreur chargement favoris:', error);
    }
  }, [user]);

  useEffect(() => {
    refreshFavorites();
  }, [refreshFavorites]);

  const favoriteIds = new Set(favorites.map((f) => f.propertyId));

  function isFavorite(propertyId: string) {
    return favoriteIds.has(propertyId);
  }

  async function toggleFavorite(propertyId: string) {
    const currentlyFavorite = isFavorite(propertyId);

    if (currentlyFavorite) {
      setFavorites((prev) => prev.filter((f) => f.propertyId !== propertyId));
      try {
        await removeFavorite(propertyId);
      } catch (error) {
        console.log('Erreur suppression favori:', error);
        refreshFavorites(); // resynchronise en cas d'échec
      }
    } else {
      try {
        await addFavorite(propertyId);
        refreshFavorites(); // recharge pour avoir l'objet property complet
      } catch (error) {
        console.log('Erreur ajout favori:', error);
      }
    }
  }

  return (
    <FavoritesContext.Provider value={{ favorites, favoriteIds, isFavorite, toggleFavorite, refreshFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites doit être utilisé à l’intérieur de FavoritesProvider');
  return context;
}
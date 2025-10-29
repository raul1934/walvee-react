import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '@/firebase/config';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

export function useFavorites(user) {
  const queryClient = useQueryClient();
  const favoritesCollectionRef = collection(db, "favorites");

  // Fetch user's favorites from Firestore
  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const q = query(favoritesCollectionRef, where("userId", "==", user.id));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
  });

  // Mutation to add a favorite
  const addFavoriteMutation = useMutation({
    mutationFn: async (placeData) => {
      if (!user?.id) throw new Error("User not authenticated.");
      return await addDoc(favoritesCollectionRef, {
        ...placeData,
        userId: user.id,
        createdAt: new Date(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites', user?.id] });
    },
  });

  // Mutation to remove a favorite
  const removeFavoriteMutation = useMutation({
    mutationFn: async (favoriteId) => {
      const docRef = doc(db, "favorites", favoriteId);
      return await deleteDoc(docRef);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites', user?.id] });
    },
  });

  const isFavorited = useCallback((placeId) => {
    if (!placeId) return false;
    return favorites.some(fav => fav.place_id === placeId);
  }, [favorites]);

  const getFavoriteByPlaceId = useCallback((placeId) => {
    if (!placeId) return null;
    return favorites.find(fav => fav.place_id === placeId);
  }, [favorites]);

  const toggleFavorite = useCallback(async (placeData) => {
    if (!user) throw new Error('User not authenticated');
    
    const placeId = placeData.place_id;
    const existingFavorite = getFavoriteByPlaceId(placeId);

    if (existingFavorite) {
      await removeFavoriteMutation.mutateAsync(existingFavorite.id);
    } else {
      await addFavoriteMutation.mutateAsync(placeData);
    }
  }, [user, getFavoriteByPlaceId, addFavoriteMutation, removeFavoriteMutation]);

  return {
    favorites,
    isLoading,
    isFavorited,
    toggleFavorite,
    isToggling: addFavoriteMutation.isPending || removeFavoriteMutation.isPending,
  };
}

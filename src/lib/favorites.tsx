import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

type Favorite = {
  id: string;
  restaurant_id: string | null;
  menu_item_id: string | null;
};

type FavoritesState = {
  favorites: Favorite[];
  isRestaurantFav: (id: string) => boolean;
  isItemFav: (id: string) => boolean;
  toggleRestaurant: (id: string) => Promise<void>;
  toggleItem: (id: string) => Promise<void>;
};

const FavoritesContext = createContext<FavoritesState>({
  favorites: [],
  isRestaurantFav: () => false,
  isItemFav: () => false,
  toggleRestaurant: async () => {},
  toggleItem: async () => {},
});

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useEffect(() => {
    let active = true;
    setFavorites([]);
    if (!user) return;
    supabase
      .from("favorites")
      .select("id, restaurant_id, menu_item_id")
      .eq("user_id", user.id)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          toast.error("Could not load favorites.");
          return;
        }
        setFavorites(data ?? []);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const isRestaurantFav = useCallback(
    (id: string) => favorites.some((f) => f.restaurant_id === id),
    [favorites],
  );

  const isItemFav = useCallback(
    (id: string) => favorites.some((f) => f.menu_item_id === id),
    [favorites],
  );

  const toggleRestaurant = useCallback(
    async (restaurantId: string) => {
      if (!user) return;
      const existing = favorites.find((f) => f.restaurant_id === restaurantId);
      if (existing) {
        const { error } = await supabase.from("favorites").delete().eq("id", existing.id);
        if (error) {
          toast.error("Could not remove favorite.");
          return;
        }
        setFavorites((prev) => prev.filter((f) => f.id !== existing.id));
      } else {
        const { data, error } = await supabase
          .from("favorites")
          .insert({ user_id: user.id, restaurant_id: restaurantId })
          .select("id, restaurant_id, menu_item_id")
          .single();
        if (error) {
          toast.error("Could not save favorite.");
          return;
        }
        if (data) setFavorites((prev) => [...prev, data]);
      }
    },
    [user, favorites],
  );

  const toggleItem = useCallback(
    async (menuItemId: string) => {
      if (!user) return;
      const existing = favorites.find((f) => f.menu_item_id === menuItemId);
      if (existing) {
        const { error } = await supabase.from("favorites").delete().eq("id", existing.id);
        if (error) {
          toast.error("Could not remove favorite.");
          return;
        }
        setFavorites((prev) => prev.filter((f) => f.id !== existing.id));
      } else {
        const { data, error } = await supabase
          .from("favorites")
          .insert({ user_id: user.id, menu_item_id: menuItemId })
          .select("id, restaurant_id, menu_item_id")
          .single();
        if (error) {
          toast.error("Could not save favorite.");
          return;
        }
        if (data) setFavorites((prev) => [...prev, data]);
      }
    },
    [user, favorites],
  );

  return (
    <FavoritesContext.Provider
      value={{ favorites, isRestaurantFav, isItemFav, toggleRestaurant, toggleItem }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}

import { useContext } from "react";
import { FavoritesContext } from "../context/favoritesContext";

// { favorites, count, loading, error, isGuest, isFavorite(id), isPending(id),
//   toggleFavorite(university), reload, notice, clearNotice }
export default function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used inside <FavoritesProvider>");
  }
  return context;
}

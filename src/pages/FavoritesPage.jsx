import { useEffect, useState } from "react";
import RecipeCard from "../components/RecipeCard";
import { getFavorites } from "../utils/favoriteUtils";

function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);

  function refreshFavorites() {
    setFavorites(getFavorites());
  }

  useEffect(() => {
    refreshFavorites();
  }, []);

  return (
    <main>
      <section className="status">
        {favorites.length === 0
          ? "You have no favorite recipes yet."
          : `You have ${favorites.length} favorite recipe(s).`}
      </section>

      <section className="recipe-list">
        {favorites.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            onFavoriteChange={refreshFavorites}
          />
        ))}
      </section>
    </main>
  );
}

export default FavoritesPage;
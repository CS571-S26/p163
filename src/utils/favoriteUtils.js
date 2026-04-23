const FAVORITES_KEY = "favoriteRecipes";

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(favorites) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

export function isFavorite(recipeId) {
  const favorites = getFavorites();
  return favorites.some((item) => String(item.id) === String(recipeId));
}

export function toggleFavorite(recipe) {
  const favorites = getFavorites();
  const exists = favorites.some((item) => String(item.id) === String(recipe.id));

  let updated;
  if (exists) {
    updated = favorites.filter((item) => String(item.id) !== String(recipe.id));
  } else {
    updated = [...favorites, recipe];
  }

  saveFavorites(updated);
  return updated;
}

export function removeFavorite(recipeId) {
  const favorites = getFavorites().filter(
    (item) => String(item.id) !== String(recipeId)
  );
  saveFavorites(favorites);
  return favorites;
}
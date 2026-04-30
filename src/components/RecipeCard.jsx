import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isFavorite, toggleFavorite } from "../utils/favoriteUtils";
import { useToast } from "../context/ToastContext";

function RecipeCard({ recipe, onFavoriteChange }) {
  const navigate = useNavigate();
  const [favorite, setFavorite] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    setFavorite(isFavorite(recipe.id));
  }, [recipe.id]);

  function openDetail() {
    sessionStorage.setItem("selectedRecipe", JSON.stringify(recipe));
    navigate("/detail");
  }

  function handleToggleFavorite(e) {
    e.stopPropagation();
    toggleFavorite(recipe);
    const updatedFavoriteState = isFavorite(recipe.id);
    setFavorite(updatedFavoriteState);
    if (onFavoriteChange) onFavoriteChange();
    showToast(updatedFavoriteState ? "★ Added to favorites" : "☆ Removed from favorites", "info");
  }

  function handleAddToMealPlan(e) {
    e.stopPropagation();
    sessionStorage.setItem("pendingMealPlanRecipe", JSON.stringify(recipe));
    showToast("📅 Select a day & meal slot →", "info");
    navigate("/meal-plan");
  }

  const hasPantryScore =
    typeof recipe.pantryMatchPercent === "number" &&
    recipe.pantryMatchPercent > 0;

  return (
    <div className="recipe-card clickable-card" onClick={openDetail}>
      {recipe.image ? (
        <img src={recipe.image} alt={recipe.title} className="recipe-image" />
      ) : null}

      <h2>{recipe.title}</h2>

      {hasPantryScore && (
        <div className="pantry-match-badge">
          🥫 {recipe.pantryMatchPercent}% match
          <span className="pantry-match-detail">
            （{recipe.pantryMatchCount}/{recipe.pantryTotalCount} ingredients）
          </span>
        </div>
      )}

      <p>{recipe.instructions?.slice(0, 120)}...</p>

      <div className="card-actions">
        <button className="secondary-button" onClick={handleToggleFavorite}>
          {favorite ? "★ Unfavorite" : "☆ Favorite"}
        </button>
        <button className="secondary-button" onClick={handleAddToMealPlan}>
          📅 Plan
        </button>
      </div>

      <div className="detail-hint">Click to view full recipe</div>
    </div>
  );
}

export default RecipeCard;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { isFavorite, toggleFavorite } from "../utils/favoriteUtils";

function RecipeCard({ recipe, onFavoriteChange }) {
  const navigate = useNavigate();
  const [favorite, setFavorite] = useState(false);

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

    if (onFavoriteChange) {
      onFavoriteChange();
    }
  }

  return (
    <div className="recipe-card clickable-card" onClick={openDetail}>
      {recipe.image ? (
        <img
          src={recipe.image}
          alt={recipe.title}
          className="recipe-image"
        />
      ) : null}

      <h2>{recipe.title}</h2>



      <p>{recipe.instructions?.slice(0, 120)}...</p>

      <div style={{ marginTop: "12px" }}>
        <button className="secondary-button" onClick={handleToggleFavorite}>
          {favorite ? "★ Unfavorite" : "☆ Favorite"}
        </button>
      </div>

      <div className="detail-hint">
        Click to view full recipe
      </div>
    </div>
  );
}

export default RecipeCard;
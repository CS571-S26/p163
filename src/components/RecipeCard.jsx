import { useNavigate } from "react-router-dom";

function RecipeCard({ recipe }) {

  const navigate = useNavigate();

  function openDetail() {

    sessionStorage.setItem(
      "selectedRecipe",
      JSON.stringify(recipe)
    );

    navigate("/detail");
  }

  return (
    <div className="recipe-card clickable-card" onClick={openDetail}>

      <h2>{recipe.title}</h2>

      <div className="recipe-meta">
        <strong>Servings:</strong> {recipe.servings}
      </div>

      <p>{recipe.instructions?.slice(0,120)}...</p>

      <div className="detail-hint">
        Click to view full recipe
      </div>

    </div>
  );
}

export default RecipeCard;
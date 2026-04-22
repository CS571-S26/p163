import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  parseIngredients,
  addRecipeIngredientsToShoppingList
} from "../utils/ingredientUtils";

function DetailPage() {
  const [recipe, setRecipe] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const recipeRaw = sessionStorage.getItem("selectedRecipe");

    if (!recipeRaw) {
      setRecipe(null);
      return;
    }

    try {
      setRecipe(JSON.parse(recipeRaw));
    } catch {
      setRecipe(null);
    }
  }, []);

  function handleAddToShoppingList() {
    if (!recipe) return;
    addRecipeIngredientsToShoppingList(recipe);
    navigate("/shopping");
  }

  if (!recipe) {
    return (
      <main className="detail-main">
        <section className="detail-card">
          <h2>No recipe selected</h2>
          <p>Please return to the homepage and choose a recipe.</p>
        </section>
      </main>
    );
  }

  const ingredients = parseIngredients(recipe.ingredients);

  return (
    <main className="detail-main">
      <section className="detail-card">
        <h2 className="detail-title">{recipe.title || "Untitled Recipe"}</h2>

        <div className="recipe-meta detail-meta">
          <strong>Servings:</strong> {recipe.servings || "N/A"}
        </div>

        <div className="detail-actions">
          <button className="primary-button" onClick={handleAddToShoppingList}>
            Add to Shopping List
          </button>
        </div>

        <div className="recipe-section-title">Ingredients</div>
        <ul className="detail-list">
          {ingredients.length > 0 ? (
            ingredients.map((item, index) => <li key={index}>{item}</li>)
          ) : (
            <li>No ingredients listed</li>
          )}
        </ul>

        <div className="recipe-section-title">Instructions</div>
        <p className="detail-instructions">
          {recipe.instructions || "No instructions available."}
        </p>
      </section>
    </main>
  );
}

export default DetailPage;
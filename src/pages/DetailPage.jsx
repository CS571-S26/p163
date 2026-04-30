import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  parseIngredients,
  addRecipeIngredientsToShoppingList,
} from "../utils/ingredientUtils";
import { scaleIngredients } from "../utils/servingUtils";
import { useToast } from "../context/ToastContext";

function DetailPage() {
  const [recipe, setRecipe] = useState(null);
  const [servings, setServings] = useState(1);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const recipeRaw = sessionStorage.getItem("selectedRecipe");
    if (!recipeRaw) {
      setRecipe(null);
      return;
    }
    try {
      const parsed = JSON.parse(recipeRaw);
      setRecipe(parsed);
      // 尝试从 servings 字段解析数字
      const s = parseInt(String(parsed.servings), 10);
      setServings(isNaN(s) || s <= 0 ? 1 : s);
    } catch {
      setRecipe(null);
    }
  }, []);

  function handleAddToShoppingList() {
    if (!recipe) return;
    // 按缩放后的食材添加
    const scaledIngredientsText =
      servings !== parseInt(String(recipe.servings), 10)
        ? scaleIngredients(
            recipe.ingredients,
            parseInt(String(recipe.servings), 10) || 1,
            servings
          )
        : recipe.ingredients;

    const scaledRecipe = { ...recipe, ingredients: scaledIngredientsText };
    addRecipeIngredientsToShoppingList(scaledRecipe);
    showToast("✅ Added to shopping list!", "success");
    navigate("/shopping");
  }

  function handlePrint() {
    window.print();
  }

  function handleServingsChange(e) {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= 99) {
      setServings(val);
    }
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

  const originalServings = parseInt(String(recipe.servings), 10) || 1;
  const scaledText =
    servings !== originalServings
      ? scaleIngredients(recipe.ingredients, originalServings, servings)
      : recipe.ingredients;
  const ingredients = parseIngredients(scaledText);

  return (
    <main className="detail-main">
      <section className="detail-card" id="recipe-print-area">
        <h2 className="detail-title">{recipe.title || "Untitled Recipe"}</h2>

        {recipe.image && (
          <img
            src={recipe.image}
            alt={recipe.title}
            className="detail-image"
          />
        )}

        <div className="recipe-meta detail-meta">
          <strong>Category:</strong> {recipe.category || "N/A"}
          {" · "}
          <strong>Area:</strong> {recipe.area || "N/A"}
        </div>

        {/* 份量缩放 */}
        <div className="servings-control">
          <label>
            <strong>🍽️ Servings:</strong>
          </label>
          <div className="servings-row">
            <button
              className="secondary-button"
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              disabled={servings <= 1}
            >
              −
            </button>
            <input
              type="number"
              className="servings-input"
              value={servings}
              min={1}
              max={99}
              onChange={handleServingsChange}
            />
            <button
              className="secondary-button"
              onClick={() => setServings((s) => Math.min(99, s + 1))}
              disabled={servings >= 99}
            >
              +
            </button>
            {servings !== originalServings && (
              <button
                className="danger-button"
                onClick={() => setServings(originalServings)}
              >
                Reset
              </button>
            )}
          </div>
          {servings !== originalServings && (
            <p className="servings-note">
              Scaled from {originalServings} → {servings} servings
            </p>
          )}
        </div>

        {/* 按钮 */}
        <div className="detail-actions no-print">
          <button className="primary-button" onClick={handleAddToShoppingList}>
            🛒 Add to Shopping List
          </button>
          <button className="secondary-button" onClick={handlePrint}>
            🖨️ Print Recipe
          </button>
        </div>

        <div className="recipe-section-title">
          Ingredients{servings !== originalServings ? ` (×${servings})` : ""}
        </div>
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
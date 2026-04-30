import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMealPlan,
  setMeal,
  removeMeal,
  clearMealPlan,
  collectMealPlanIngredients,
} from "../utils/mealPlanUtils";
import { addIngredientToShoppingList } from "../utils/ingredientUtils";
import { useToast } from "../context/ToastContext";

const DAYS = [
  "Monday", "Tuesday", "Wednesday", "Thursday",
  "Friday", "Saturday", "Sunday",
];
const SLOTS = ["breakfast", "lunch", "dinner"];
const SLOT_LABELS = { breakfast: "🌅 Breakfast", lunch: "☀️ Lunch", dinner: "🌙 Dinner" };

export default function MealPlanPage() {
  const [plan, setPlan] = useState(getMealPlan);
  const [pendingRecipe, setPendingRecipe] = useState(null); 
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const raw = sessionStorage.getItem("pendingMealPlanRecipe");
    if (raw) {
      try {
        setPendingRecipe(JSON.parse(raw));
        sessionStorage.removeItem("pendingMealPlanRecipe");
      } catch { /* ignore */ }
    }
  }, []);

  function refreshPlan() {
    setPlan(getMealPlan());
  }

  function handleDrop(day, slot) {
    if (!pendingRecipe) return;
    setMeal(day, slot, pendingRecipe);
    setPendingRecipe(null);
    refreshPlan();
    showToast(`📅 Added to ${day} ${SLOT_LABELS[slot]}`, "success");
  }

  function handleRemove(day, slot) {
    removeMeal(day, slot);
    refreshPlan();
    showToast("Removed from plan", "info");
  }

  function handleAddAllToShopping() {
    const ingredients = collectMealPlanIngredients();
    if (ingredients.length === 0) {
      showToast("No meals in the plan yet!", "info");
      return;
    }
    for (const ing of ingredients) {
      addIngredientToShoppingList(ing);
    }
    showToast(`🛒 Added ${ingredients.length} items to shopping list!`, "success");
    navigate("/shopping");
  }

  function handleClear() {
    clearMealPlan();
    refreshPlan();
    showToast("Plan cleared", "info");
  }

  return (
    <main className="detail-main">
      <section className="detail-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "20px" }}>
          <h2 style={{ margin: 0 }}>📅 Weekly Meal Plan</h2>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="secondary-button" onClick={handleAddAllToShopping}>
              🛒 Add All to List
            </button>
            <button className="danger-button" onClick={handleClear}>
              Clear Plan
            </button>
          </div>
        </div>

        {/* 待放置食谱指示 */}
        {pendingRecipe && (
          <div className="pending-recipe-banner">
            <span>
              👆 Click a meal slot to place{" "}
              <strong>{pendingRecipe.title}</strong>
            </span>
            <button
              className="danger-button"
              onClick={() => setPendingRecipe(null)}
            >
              Cancel
            </button>
          </div>
        )}

        <div className="meal-plan-grid">
          {/* 表头 */}
          <div className="meal-plan-header"></div>
          {SLOTS.map((slot) => (
            <div key={slot} className="meal-plan-header">
              {SLOT_LABELS[slot]}
            </div>
          ))}

          {DAYS.map((day) => (
            <div key={day} className="meal-plan-row">
              <div className="meal-plan-day">{day}</div>
              {SLOTS.map((slot) => {
                const recipe = plan[day]?.[slot];
                return (
                  <div
                    key={slot}
                    className={`meal-plan-slot ${pendingRecipe ? "droppable" : ""} ${recipe ? "filled" : ""}`}
                    onClick={() => {
                      if (pendingRecipe) {
                        handleDrop(day, slot);
                      }
                    }}
                  >
                    {recipe ? (
                      <div className="meal-slot-content">
                        <span className="meal-slot-title">{recipe.title}</span>
                        <button
                          className="remove-button meal-slot-remove"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(day, slot);
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <span className="meal-slot-empty">
                        {pendingRecipe ? "Drop here" : "—"}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
const MEAL_PLAN_KEY = "weeklyMealPlan";

const EMPTY_WEEK = {
  Monday:    { breakfast: null, lunch: null, dinner: null },
  Tuesday:   { breakfast: null, lunch: null, dinner: null },
  Wednesday: { breakfast: null, lunch: null, dinner: null },
  Thursday:  { breakfast: null, lunch: null, dinner: null },
  Friday:    { breakfast: null, lunch: null, dinner: null },
  Saturday:  { breakfast: null, lunch: null, dinner: null },
  Sunday:    { breakfast: null, lunch: null, dinner: null },
};

export function getMealPlan() {
  try {
    const raw = localStorage.getItem(MEAL_PLAN_KEY);
    const parsed = JSON.parse(raw);
    return { ...EMPTY_WEEK, ...parsed };
  } catch {
    return { ...EMPTY_WEEK };
  }
}

export function saveMealPlan(plan) {
  localStorage.setItem(MEAL_PLAN_KEY, JSON.stringify(plan));
}

export function setMeal(day, slot, recipe) {
  const plan = getMealPlan();
  plan[day] = { ...plan[day], [slot]: recipe };
  saveMealPlan(plan);
  return plan;
}

export function removeMeal(day, slot) {
  return setMeal(day, slot, null);
}

export function clearMealPlan() {
  localStorage.removeItem(MEAL_PLAN_KEY);
}

export function collectMealPlanIngredients() {
  const plan = getMealPlan();
  const allIngredients = [];

  for (const day of Object.keys(plan)) {
    for (const slot of ["breakfast", "lunch", "dinner"]) {
      const recipe = plan[day][slot];
      if (recipe?.ingredients) {
        recipe.ingredients.split(",").forEach((item) => {
          const trimmed = item.trim();
          if (trimmed) allIngredients.push(trimmed);
        });
      }
    }
  }

  return allIngredients;
}
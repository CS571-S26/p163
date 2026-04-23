function normalizeText(text = "") {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parsePantryInput(input = "") {
  return input
    .split(",")
    .map((item) => normalizeText(item))
    .filter(Boolean);
}

export function parseRecipeIngredients(ingredientsText = "") {
  return ingredientsText
    .split(",")
    .map((item) => normalizeText(item))
    .filter(Boolean);
}

function ingredientMatchesPantry(recipeIngredient, pantryItems) {
  return pantryItems.some(
    (pantryItem) =>
      recipeIngredient.includes(pantryItem) || pantryItem.includes(recipeIngredient)
  );
}

export function scoreRecipeAgainstPantry(recipe, pantryItems) {
  const recipeIngredients = parseRecipeIngredients(recipe.ingredients || "");

  if (recipeIngredients.length === 0) {
    return {
      ...recipe,
      pantryMatchCount: 0,
      pantryTotalCount: 0,
      pantryMatchPercent: 0
    };
  }

  let matchCount = 0;

  for (const ingredient of recipeIngredients) {
    if (ingredientMatchesPantry(ingredient, pantryItems)) {
      matchCount += 1;
    }
  }

  const matchPercent = Math.round((matchCount / recipeIngredients.length) * 100);

  return {
    ...recipe,
    pantryMatchCount: matchCount,
    pantryTotalCount: recipeIngredients.length,
    pantryMatchPercent: matchPercent
  };
}

export function filterAndSortRecipesByPantry(recipes, pantryItems) {
  if (!Array.isArray(recipes) || pantryItems.length === 0) {
    return recipes || [];
  }

  return recipes
    .map((recipe) => scoreRecipeAgainstPantry(recipe, pantryItems))
    .filter((recipe) => recipe.pantryMatchCount > 0)
    .sort((a, b) => {
      if (b.pantryMatchPercent !== a.pantryMatchPercent) {
        return b.pantryMatchPercent - a.pantryMatchPercent;
      }

      return b.pantryMatchCount - a.pantryMatchCount;
    });
}
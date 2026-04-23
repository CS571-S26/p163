const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

function normalizeMeal(meal) {
  return {
    id: meal.idMeal,
    title: meal.strMeal || "Untitled Recipe",
    image: meal.strMealThumb || "",
    category: meal.strCategory || "N/A",
    area: meal.strArea || "N/A",
    instructions: meal.strInstructions || "No instructions available.",
    servings: "N/A",
    source: meal.strSource || meal.strYoutube || "",
    ingredients: extractIngredients(meal),
    rawMeal: meal
  };
}

function extractIngredients(meal) {
  const items = [];

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();

    if (ingredient) {
      items.push(measure ? `${measure} ${ingredient}`.trim() : ingredient);
    }
  }

  return items.join(", ");
}

function dedupeById(meals) {
  const seen = new Set();
  const result = [];

  for (const meal of meals) {
    if (!meal?.idMeal || seen.has(meal.idMeal)) continue;
    seen.add(meal.idMeal);
    result.push(meal);
  }

  return result;
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return await response.json();
}

async function searchByName(title) {
  const data = await fetchJson(
    `${BASE_URL}/search.php?s=${encodeURIComponent(title)}`
  );
  return Array.isArray(data.meals) ? data.meals : [];
}

async function searchByFirstLetter(title) {
  const first = (title || "").trim().charAt(0).toLowerCase();
  if (!first || !/[a-z]/.test(first)) return [];

  const data = await fetchJson(
    `${BASE_URL}/search.php?f=${encodeURIComponent(first)}`
  );
  return Array.isArray(data.meals) ? data.meals : [];
}

export async function fetchRecipesByTitle(title = "chicken", targetCount = 5) {
  const query = title.trim() || "chicken";

  const byName = await searchByName(query);
  let meals = dedupeById(byName);

  if (meals.length < targetCount) {
    const byLetter = await searchByFirstLetter(query);

    const filtered = byLetter.filter((meal) => {
      const name = (meal.strMeal || "").toLowerCase();
      return name.includes(query.toLowerCase());
    });

    meals = dedupeById([...meals, ...filtered]);
  }

  return meals.slice(0, targetCount).map(normalizeMeal);
}

// 新增这个函数
async function fetchRandomMealOnce() {
  const data = await fetchJson(`${BASE_URL}/random.php`);
  return Array.isArray(data.meals) ? data.meals[0] : null;
}

export async function fetchRandomRecipes(targetCount = 5) {
  const collected = [];
  const seen = new Set();

  // 给一点冗余次数，防止随机撞重复
  while (collected.length < targetCount && seen.size < targetCount + 10) {
    const remaining = targetCount - collected.length;

    const batch = await Promise.all(
      Array.from({ length: remaining }, () => fetchRandomMealOnce())
    );

    for (const meal of batch) {
      if (!meal?.idMeal || seen.has(meal.idMeal)) continue;
      seen.add(meal.idMeal);
      collected.push(meal);
      if (collected.length >= targetCount) break;
    }
  }

  return collected.map(normalizeMeal);
}
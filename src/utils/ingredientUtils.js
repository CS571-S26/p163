export function cleanIngredientName(text) {
  let s = String(text).trim();

  s = s.replace(/\*\*/g, "");
  s = s.replace(/Package Together/gi, "");
  s = s.replace(/Package Sepatately/gi, "");
  s = s.replace(/Package Separately/gi, "");
  s = s.replace(/\bOr\b/gi, "");
  s = s.replace(/To make.*$/gi, "");

  s = s.replace(/^\d+([./]\d+)?\s*/g, "");

  s = s.replace(
    /^(oz|ounce|ounces|cup|cups|c|tbsp|tsp|ts|lb|lbs|pound|pounds|env)\b\.?\s*/i,
    ""
  );

  s = s.replace(
    /^\d+([./]\d+)?\s*(oz|ounce|ounces|cup|cups|c|tbsp|tsp|ts|lb|lbs|pound|pounds|env)\b\.?\s*/i,
    ""
  );

  s = s.replace(/\bFreeze-Dried\b/gi, "");
  s = s.replace(/\bChicken-Flavored\b/gi, "Chicken");
  s = s.replace(/\bEnriched\b/gi, "");
  s = s.replace(/\bT\.?V\.?P\.?\b/gi, "TVP");

  s = s.replace(/[-|]+/g, " ");
  s = s.replace(/\s+/g, " ").trim();

  const blacklist = new Set([
    "",
    "Or",
    "Package Together",
    "Package Sepatately",
    "Package Separately"
  ]);

  if (blacklist.has(s)) return "";
  if (/^[\d\s./'-]+$/.test(s)) return "";
  if (s.length < 2) return "";

  return s;
}

export function normalizeIngredient(item) {
  if (!item) return "";

  if (typeof item === "string") {
    return cleanIngredientName(item);
  }

  if (typeof item === "object") {
    if (item.name) {
      const quantity = item.quantity || "";
      const unit = item.unit || "";
      return cleanIngredientName(`${quantity} ${unit} ${item.name}`);
    }

    return cleanIngredientName(
      Object.values(item)
        .filter(v => v !== null && v !== undefined && String(v).trim() !== "")
        .map(v => String(v).trim())
        .join(" ")
    );
  }

  return cleanIngredientName(String(item));
}

export function parseIngredients(rawIngredients) {
  if (Array.isArray(rawIngredients)) {
    return rawIngredients
      .map(item => normalizeIngredient(item))
      .filter(item => item.length > 0);
  }

  if (typeof rawIngredients !== "string") {
    return [];
  }

  let text = rawIngredients;
  text = text.replace(/\*\*/g, "");
  text = text.replace(/To make[^,|]*/gi, "");

  return text
    .split(/[|,]/)
    .map(s => cleanIngredientName(s))
    .filter(s => s.length > 0);
}

export function getShoppingList() {
  const raw = localStorage.getItem("shoppingList");
  if (!raw) return [];

  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveShoppingList(list) {
  localStorage.setItem("shoppingList", JSON.stringify(list));
}

export function addRecipeIngredientsToShoppingList(recipe) {
  const currentList = getShoppingList();
  const parsedIngredients = parseIngredients(recipe.ingredients);

  const normalizeKey = (s) =>
    s.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();

  const seen = new Set(currentList.map(normalizeKey));
  const mergedList = [...currentList];

  parsedIngredients.forEach(item => {
    const cleaned = cleanIngredientName(item);
    const key = normalizeKey(cleaned);

    if (cleaned && !seen.has(key)) {
      seen.add(key);
      mergedList.push(cleaned);
    }
  });

  saveShoppingList(mergedList);
}
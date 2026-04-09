console.log("detail.js loaded");
const detailContainer = document.getElementById("detailContainer");

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function parseIngredients(rawIngredients) {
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

function cleanIngredientName(text) {
  let s = String(text).trim();

  s = s.replace(/\*\*/g, "");
  s = s.replace(/Package Together/gi, "");
  s = s.replace(/Package Sepatately/gi, "");
  s = s.replace(/Package Separately/gi, "");
  s = s.replace(/\bOr\b/gi, "");
  s = s.replace(/To make.*$/gi, "");

  // 去掉开头数量
  s = s.replace(/^\d+([./]\d+)?\s*/g, "");

  // 去掉常见单位
  s = s.replace(
    /^(oz|ounce|ounces|cup|cups|c|tbsp|tsp|ts|lb|lbs|pound|pounds|env)\b\.?\s*/i,
    ""
  );

  s = s.replace(
    /^\d+([./]\d+)?\s*(oz|ounce|ounces|cup|cups|c|tbsp|tsp|ts|lb|lbs|pound|pounds|env)\b\.?\s*/i,
    ""
  );

  // 清掉不适合做搜索词的修饰
  s = s.replace(/\bFreeze-Dried\b/gi, "");
  s = s.replace(/\bChicken-Flavored\b/gi, "Chicken");
  s = s.replace(/\bEnriched\b/gi, "");

  // 修正常见拼写/格式
  s = s.replace(/\bT\.?V\.?P\.?\b/gi, "TVP");

  // 压缩空格和符号
  s = s.replace(/[-|]+/g, " ");
  s = s.replace(/\s+/g, " ").trim();

  // 黑名单
  const blacklist = new Set([
    "",
    "Or",
    "Package Together",
    "Package Sepatately",
    "Package Separately"
  ]);

  if (blacklist.has(s)) return "";

  // 纯数字/纯符号不要
  if (/^[\d\s./'-]+$/.test(s)) return "";

  // 太短不要
  if (s.length < 2) return "";

  return s;
}

function normalizeIngredient(item) {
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

function addToShoppingList(recipe) {
  const currentListRaw = localStorage.getItem("shoppingList");
  let currentList = [];

  if (currentListRaw) {
    try {
      currentList = JSON.parse(currentListRaw);
    } catch {
      currentList = [];
    }
  }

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

  localStorage.setItem("shoppingList", JSON.stringify(mergedList));
  window.location.href = "shopping.html";
}

function renderRecipeDetail() {
  const recipeRaw = sessionStorage.getItem("selectedRecipe");

  if (!recipeRaw) {
    detailContainer.innerHTML = `
      <h2>No recipe selected</h2>
      <p>Please return to the homepage and choose a recipe.</p>
    `;
    return;
  }

  const recipe = JSON.parse(recipeRaw);
  const ingredients = parseIngredients(recipe.ingredients);

  const ingredientHTML = ingredients
    .map(item => `<li>${escapeHtml(item)}</li>`)
    .join("");

  detailContainer.innerHTML = `
    <h2 class="detail-title">${escapeHtml(recipe.title || "Untitled Recipe")}</h2>

    <div class="recipe-meta detail-meta">
      <strong>Servings:</strong> ${escapeHtml(recipe.servings || "N/A")}
    </div>

    <div class="detail-actions">
      <button id="addShoppingBtn" class="primary-button">Add to Shopping List</button>
    </div>

    <div class="recipe-section-title">Ingredients</div>
    <ul class="detail-list">
      ${ingredientHTML || "<li>No ingredients listed</li>"}
    </ul>

    <div class="recipe-section-title">Instructions</div>
    <p class="detail-instructions">
      ${escapeHtml(recipe.instructions || "No instructions available.")}
    </p>
  `;

  const addShoppingBtn = document.getElementById("addShoppingBtn");
  addShoppingBtn.addEventListener("click", () => {
    addToShoppingList(recipe);
  });
}

renderRecipeDetail();
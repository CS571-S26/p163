const recipeList = document.getElementById("recipeList");
const statusBox = document.getElementById("status");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

async function loadRecipes(title = "chicken") {
  try {
    statusBox.textContent = "Loading recipes...";
    recipeList.innerHTML = "";

    const response = await fetch(`/api/recipes?title=${encodeURIComponent(title)}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || data.error || "Request failed");
    }

    if (!Array.isArray(data) || data.length === 0) {
      statusBox.textContent = `No recipes found for "${title}".`;
      return;
    }

    statusBox.textContent = `Found ${data.length} recipe(s) for "${title}".`;

    data.forEach((recipe, index) => {
      const card = document.createElement("div");
      card.className = "recipe-card clickable-card";

      const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];

      const ingredientHTML = ingredients
        .map(item => {
          if (typeof item === "string") {
            return `<li>${escapeHtml(item)}</li>`;
          }

          const quantity = item.quantity || "";
          const unit = item.unit || "";
          const name = item.name || "";
          const line = `${quantity} ${unit} ${name}`.trim();

          return `<li>${escapeHtml(line || "Unknown ingredient")}</li>`;
        })
        .join("");

      const previewText = recipe.instructions
        ? recipe.instructions.slice(0, 140) + (recipe.instructions.length > 140 ? "..." : "")
        : "No instructions available.";

      card.innerHTML = `
        <h2>${escapeHtml(recipe.title || "Untitled Recipe")}</h2>
        <div class="recipe-meta">
          <strong>Servings:</strong> ${escapeHtml(recipe.servings || "N/A")}
        </div>

        <div class="recipe-section-title">Ingredients</div>
        <ul>${ingredientHTML || "<li>No ingredients listed</li>"}</ul>

        <div class="recipe-section-title">Instructions Preview</div>
        <p>${escapeHtml(previewText)}</p>

        <div class="detail-hint">Click to view full recipe</div>
      `;

      card.addEventListener("click", () => {
        sessionStorage.setItem("selectedRecipe", JSON.stringify(recipe));
        window.location.href = "detail.html";
      });

      recipeList.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    statusBox.textContent = `Error: ${error.message}`;
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

searchBtn.addEventListener("click", () => {
  const value = searchInput.value.trim();
  loadRecipes(value || "chicken");
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const value = searchInput.value.trim();
    loadRecipes(value || "chicken");
  }
});

loadRecipes();
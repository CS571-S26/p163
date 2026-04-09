const shoppingListEl = document.getElementById("shoppingList");
const shoppingStatusEl = document.getElementById("shoppingStatus");
const clearShoppingBtn = document.getElementById("clearShoppingBtn");

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getShoppingList() {
  const raw = localStorage.getItem("shoppingList");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveShoppingList(list) {
  localStorage.setItem("shoppingList", JSON.stringify(list));
}

function renderShoppingList() {
  const items = getShoppingList();
  shoppingListEl.innerHTML = "";

  if (items.length === 0) {
    shoppingStatusEl.textContent = "Your shopping list is empty.";
    return;
  }

  shoppingStatusEl.textContent = `You have ${items.length} item(s) in your shopping list.`;

  items.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "shopping-item-block";

    li.innerHTML = `
      <div class="shopping-item-row">
        <span class="shopping-item-name">${escapeHtml(item)}</span>
        <div class="shopping-item-buttons">
          <button class="secondary-button find-products-button" data-query="${escapeHtml(item)}">
            Find Products
          </button>
          <button class="remove-button" data-index="${index}">
            Remove
          </button>
        </div>
      </div>
    `;

    shoppingListEl.appendChild(li);
  });

  document.querySelectorAll(".remove-button").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.index);
      const items = getShoppingList();
      items.splice(index, 1);
      saveShoppingList(items);
      renderShoppingList();
    });
  });

  document.querySelectorAll(".find-products-button").forEach(button => {
    button.addEventListener("click", () => {
      const query = button.dataset.query;
      window.location.href = `products.html?ingredient=${encodeURIComponent(query)}`;
    });
  });
}

clearShoppingBtn.addEventListener("click", () => {
  localStorage.removeItem("shoppingList");
  renderShoppingList();
});

renderShoppingList();
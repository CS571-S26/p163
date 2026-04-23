const SHOPPING_LIST_KEY = "shoppingList";

function normalizeIngredientName(name = "") {
  return name.toLowerCase().replace(/\s+/g, " ").trim();
}

export function parseIngredients(ingredientsText = "") {
  if (!ingredientsText) return [];

  return ingredientsText
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getShoppingList() {
  try {
    const raw = localStorage.getItem(SHOPPING_LIST_KEY);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveShoppingList(items) {
  localStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(items));
}

function createShoppingItem(name) {
  return {
    name,
    quantity: 1,
    purchased: false,
    selectedProduct: null
  };
}

export function addIngredientToShoppingList(ingredientName) {
  const trimmed = ingredientName.trim();
  if (!trimmed) return getShoppingList();

  const items = getShoppingList();
  const normalized = normalizeIngredientName(trimmed);

  const existingIndex = items.findIndex(
    (item) => normalizeIngredientName(item.name) === normalized
  );

  let updated;

  if (existingIndex >= 0) {
    updated = [...items];
    updated[existingIndex] = {
      ...updated[existingIndex],
      quantity: updated[existingIndex].quantity + 1
    };
  } else {
    updated = [...items, createShoppingItem(trimmed)];
  }

  saveShoppingList(updated);
  return updated;
}

export function addRecipeIngredientsToShoppingList(recipe) {
  const ingredients = parseIngredients(recipe?.ingredients || "");
  let items = getShoppingList();

  for (const ingredient of ingredients) {
    const normalized = normalizeIngredientName(ingredient);

    const existingIndex = items.findIndex(
      (item) => normalizeIngredientName(item.name) === normalized
    );

    if (existingIndex >= 0) {
      items[existingIndex] = {
        ...items[existingIndex],
        quantity: items[existingIndex].quantity + 1
      };
    } else {
      items.push(createShoppingItem(ingredient));
    }
  }

  saveShoppingList(items);
  return items;
}

export function removeShoppingItem(name) {
  const normalized = normalizeIngredientName(name);

  const updated = getShoppingList().filter(
    (item) => normalizeIngredientName(item.name) !== normalized
  );

  saveShoppingList(updated);
  return updated;
}

export function updateShoppingItemQuantity(name, delta) {
  const normalized = normalizeIngredientName(name);
  const items = getShoppingList();

  const updated = items
    .map((item) => {
      if (normalizeIngredientName(item.name) !== normalized) return item;

      return {
        ...item,
        quantity: Math.max(0, (item.quantity || 1) + delta)
      };
    })
    .filter((item) => item.quantity > 0);

  saveShoppingList(updated);
  return updated;
}

export function toggleShoppingItemPurchased(name) {
  const normalized = normalizeIngredientName(name);

  const updated = getShoppingList().map((item) => {
    if (normalizeIngredientName(item.name) !== normalized) return item;

    return {
      ...item,
      purchased: !item.purchased
    };
  });

  saveShoppingList(updated);
  return updated;
}

export function clearPurchasedItems() {
  const updated = getShoppingList().filter((item) => !item.purchased);
  saveShoppingList(updated);
  return updated;
}

export function clearShoppingList() {
  localStorage.removeItem(SHOPPING_LIST_KEY);
}

export function selectProductForShoppingItem(ingredientName, product) {
  const normalized = normalizeIngredientName(ingredientName);

  const updated = getShoppingList().map((item) => {
    if (normalizeIngredientName(item.name) !== normalized) return item;

    return {
      ...item,
      selectedProduct: product
    };
  });

  saveShoppingList(updated);
  return updated;
}
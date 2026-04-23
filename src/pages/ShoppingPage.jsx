import { useEffect, useState } from "react";
import {
  getShoppingList,
  removeShoppingItem,
  updateShoppingItemQuantity,
  toggleShoppingItemPurchased,
  clearPurchasedItems,
  clearShoppingList
} from "../utils/ingredientUtils";

function ShoppingPage() {
  const [items, setItems] = useState([]);

  function refreshItems() {
    setItems(getShoppingList());
  }

  useEffect(() => {
    refreshItems();
  }, []);

  function handleRemove(name) {
    setItems(removeShoppingItem(name));
  }

  function handleIncrease(name) {
    setItems(updateShoppingItemQuantity(name, 1));
  }

  function handleDecrease(name) {
    setItems(updateShoppingItemQuantity(name, -1));
  }

  function handleTogglePurchased(name) {
    setItems(toggleShoppingItemPurchased(name));
  }

  function handleClearPurchased() {
    setItems(clearPurchasedItems());
  }

  function handleClearAll() {
    clearShoppingList();
    refreshItems();
  }

  function buildLinks(name) {
    const q = encodeURIComponent(name);

    return {
      wholeFoods:
        `https://www.wholefoodsmarket.com/grocery/search?k=${q}`,

      walmart:
        `https://www.walmart.com/search?q=${q}`,

      target:
        `https://www.target.com/s?searchTerm=${q}`
    };
  }

  const purchasedCount = items.filter(i => i.purchased).length;
  const remainingCount = items.length - purchasedCount;

  return (
    <main className="detail-main">
      <section className="detail-card">

        <div
          className="shopping-actions"
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "20px"
          }}
        >
          <button
            className="danger-button"
            onClick={handleClearAll}
          >
            Clear List
          </button>

          <button
            className="secondary-button"
            onClick={handleClearPurchased}
          >
            Clear Purchased
          </button>
        </div>

        <section className="status">
          {items.length === 0
            ? "Your shopping list is empty."
            : `Total Items: ${items.length} • Purchased: ${purchasedCount} • Remaining: ${remainingCount}`}
        </section>

        <ul className="shopping-list">
          {items.map((item) => {
            const links = buildLinks(item.name);

            return (
              <li
                key={item.name}
                className="shopping-item-block"
              >
                <div className="shopping-item-row">

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px"
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={item.purchased}
                      onChange={() =>
                        handleTogglePurchased(item.name)
                      }
                    />

                    <span
                      className="shopping-item-name"
                      style={{
                        textDecoration: item.purchased
                          ? "line-through"
                          : "none",
                        opacity: item.purchased ? 0.55 : 1
                      }}
                    >
                      {item.name}
                    </span>
                  </div>

                  <div
                    className="shopping-item-buttons"
                    style={{
                      display: "flex",
                      gap: "10px",
                      alignItems: "center",
                      flexWrap: "wrap"
                    }}
                  >
                    <button
                      className="secondary-button"
                      onClick={() =>
                        handleDecrease(item.name)
                      }
                    >
                      -
                    </button>

                    <span
                      style={{
                        minWidth: "36px",
                        textAlign: "center",
                        fontWeight: "bold"
                      }}
                    >
                      x{item.quantity}
                    </span>

                    <button
                      className="secondary-button"
                      onClick={() =>
                        handleIncrease(item.name)
                      }
                    >
                      +
                    </button>

                    <button
                      className="remove-button"
                      onClick={() =>
                        handleRemove(item.name)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: "14px",
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap"
                  }}
                >
                  <a
                    className="secondary-button"
                    href={links.wholeFoods}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Whole Foods
                  </a>

                  <a
                    className="secondary-button"
                    href={links.walmart}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Walmart
                  </a>

                  <a
                    className="secondary-button"
                    href={links.target}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Target
                  </a>
                </div>
              </li>
            );
          })}
        </ul>

      </section>
    </main>
  );
}

export default ShoppingPage;
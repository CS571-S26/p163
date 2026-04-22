import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getShoppingList, saveShoppingList } from "../utils/ingredientUtils";

function ShoppingPage() {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setItems(getShoppingList());
  }, []);

  function handleRemove(index) {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
    saveShoppingList(updated);
  }

  function handleClear() {
    localStorage.removeItem("shoppingList");
    setItems([]);
  }

  function handleFindProducts(item) {
    navigate(`/products?ingredient=${encodeURIComponent(item)}`);
  }

  return (
    <main className="detail-main">
      <section className="detail-card">
        <div className="shopping-actions">
          <button className="danger-button" onClick={handleClear}>
            Clear List
          </button>
        </div>

        <section className="status">
          {items.length === 0
            ? "Your shopping list is empty."
            : `You have ${items.length} item(s) in your shopping list.`}
        </section>

        <ul className="shopping-list">
          {items.map((item, index) => (
            <li key={index} className="shopping-item-block">
              <div className="shopping-item-row">
                <span className="shopping-item-name">{item}</span>

                <div className="shopping-item-buttons">
                  <button
                    className="secondary-button"
                    onClick={() => handleFindProducts(item)}
                  >
                    Find Products
                  </button>

                  <button
                    className="remove-button"
                    onClick={() => handleRemove(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default ShoppingPage;
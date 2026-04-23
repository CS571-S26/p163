import { useEffect, useState } from "react";
import RecipeCard from "../components/RecipeCard";
import {
  fetchRecipesByTitle,
  fetchRandomRecipes
} from "../api";

import {
  getSearchHistory,
  addSearchHistory,
  clearSearchHistory
} from "../utils/searchHistoryUtils";

function HomePage() {
  const [recipes, setRecipes] = useState([]);
  const [status, setStatus] = useState("Loading recipes...");
  const [search, setSearch] = useState("");
  const [history, setHistory] = useState([]);

  async function loadRecipes(title = "chicken") {
    try {
      setStatus("Loading recipes...");
      setRecipes([]);

      const data = await fetchRecipesByTitle(title);

      if (!Array.isArray(data) || data.length === 0) {
        setStatus(`No recipes found for "${title}".`);
        return;
      }

      setRecipes(data);
      setStatus(`Found ${data.length} recipe(s).`);

      const updatedHistory =
        addSearchHistory(title);

      setHistory(updatedHistory);

    } catch (error) {
      console.error(error);
      setStatus("Error loading recipes.");
    }
  }

  async function loadRandomRecipes() {
    try {
      setStatus("Loading random recipes...");
      setRecipes([]);

      const data =
        await fetchRandomRecipes(5);

      setRecipes(data);
      setStatus("Showing 5 random recipes.");

    } catch (error) {
      console.error(error);
      setStatus("Error loading recipes.");
    }
  }

  useEffect(() => {
    setHistory(getSearchHistory());
    loadRecipes("chicken");
  }, []);

  function handleSearch() {
    const query = search.trim() || "chicken";
    loadRecipes(query);
  }

  function handleHistoryClick(term) {
    setSearch(term);
    loadRecipes(term);
  }

  function handleClearHistory() {
    clearSearchHistory();
    setHistory([]);
  }

  return (
    <main>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search recipes..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
        />

        <button onClick={handleSearch}>
          Search
        </button>

        <button
          className="secondary-button"
          onClick={loadRandomRecipes}
        >
          Random 5
        </button>
      </div>

      {history.length > 0 && (
        <section
          style={{
            marginTop: "14px",
            marginBottom: "20px"
          }}
        >
          <div
            style={{
              fontWeight: "bold",
              marginBottom: "8px"
            }}
          >
            Recent Searches
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap"
            }}
          >
            {history.map(term => (
              <button
                key={term}
                className="secondary-button"
                onClick={() =>
                  handleHistoryClick(term)
                }
              >
                {term}
              </button>
            ))}

            <button
              className="danger-button"
              onClick={handleClearHistory}
            >
              Clear
            </button>
          </div>
        </section>
      )}

      <section className="status">
        {status}
      </section>

      <section className="recipe-list">
        {recipes.map(recipe => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
          />
        ))}
      </section>

    </main>
  );
}

export default HomePage;
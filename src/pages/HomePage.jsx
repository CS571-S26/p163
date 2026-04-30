import { useEffect, useState } from "react";
import RecipeCard from "../components/RecipeCard";
import { fetchRecipesByTitle, fetchRandomRecipes } from "../api";
import {
  getSearchHistory,
  addSearchHistory,
  clearSearchHistory,
} from "../utils/searchHistoryUtils";
import {
  parsePantryInput,
  filterAndSortRecipesByPantry,
} from "../utils/pantryUtils";

const ITEMS_PER_PAGE = 6;

function HomePage() {
  const [rawRecipes, setRawRecipes] = useState([]);
  const [displayedRecipes, setDisplayedRecipes] = useState([]);
  const [filteredRecipes, setFilteredRecipes] = useState([]);
  const [status, setStatus] = useState("Loading recipes...");
  const [search, setSearch] = useState("");
  const [history, setHistory] = useState([]);
  const [pantryInput, setPantryInput] = useState("");
  const [pantryItems, setPantryItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentQuery, setCurrentQuery] = useState("chicken");

  const totalPages = Math.max(1, Math.ceil(filteredRecipes.length / ITEMS_PER_PAGE));

  // 分页切片
  useEffect(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    setDisplayedRecipes(filteredRecipes.slice(start, start + ITEMS_PER_PAGE));
  }, [filteredRecipes, currentPage]);

  async function loadRecipes(title = "chicken") {
    try {
      setStatus("Loading recipes...");
      setRawRecipes([]);
      setFilteredRecipes([]);
      setCurrentPage(1);
      setCurrentQuery(title);

      const data = await fetchRecipesByTitle(title);

      if (!Array.isArray(data) || data.length === 0) {
        setStatus(`No recipes found for "${title}".`);
        return;
      }

      setRawRecipes(data);
      applyPantryFilter(data, pantryItems, title);

      const updatedHistory = addSearchHistory(title);
      setHistory(updatedHistory);
    } catch (error) {
      console.error(error);
      setStatus("Error loading recipes.");
    }
  }

  async function loadRandomRecipes() {
    try {
      setStatus("Loading random recipes...");
      setRawRecipes([]);
      setFilteredRecipes([]);
      setCurrentPage(1);
      setCurrentQuery("random");

      const data = await fetchRandomRecipes(5);
      setRawRecipes(data);
      setFilteredRecipes(data);
      setPantryItems([]);
      setPantryInput("");
      setStatus("Showing 5 random recipes.");
    } catch (error) {
      console.error(error);
      setStatus("Error loading recipes.");
    }
  }

  function applyPantryFilter(allRecipes, items, query) {
    if (items.length === 0) {
      setFilteredRecipes(allRecipes);
      setStatus(
        allRecipes.length === 0
          ? `No recipes found for "${query}".`
          : `Found ${allRecipes.length} recipe(s).`
      );
    } else {
      const filtered = filterAndSortRecipesByPantry(allRecipes, items);
      setFilteredRecipes(filtered);
      setStatus(
        filtered.length === 0
          ? "No recipes match your pantry items."
          : `Found ${filtered.length} recipe(s) matching your pantry.`
      );
    }
  }

  function handlePantryApply() {
    const items = parsePantryInput(pantryInput);
    setPantryItems(items);
    setCurrentPage(1);
    applyPantryFilter(rawRecipes, items, currentQuery);
  }

  function handlePantryClear() {
    setPantryInput("");
    setPantryItems([]);
    setCurrentPage(1);
    applyPantryFilter(rawRecipes, [], currentQuery);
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

  function goToPage(page) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // 生成页码数组
  function getPageNumbers() {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  return (
    <main>
      {/* 搜索栏 */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search recipes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
        />
        <button onClick={handleSearch}>Search</button>
        <button className="secondary-button" onClick={loadRandomRecipes}>
          Random 5
        </button>
      </div>

      {/* 搜索历史 */}
      {history.length > 0 && (
        <section style={{ marginTop: "14px", marginBottom: "20px" }}>
          <div style={{ fontWeight: "bold", marginBottom: "8px" }}>
            Recent Searches
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {history.map((term) => (
              <button
                key={term}
                className="secondary-button"
                onClick={() => handleHistoryClick(term)}
              >
                {term}
              </button>
            ))}
            <button className="danger-button" onClick={() => { clearSearchHistory(); setHistory([]); }}>
              Clear
            </button>
          </div>
        </section>
      )}

      {/* Pantry */}
      <section className="pantry-section">
        <div className="pantry-header">
          <span style={{ fontWeight: "bold" }}>🥫 My Pantry</span>
          <span style={{ fontSize: "14px", color: "#888" }}>
            Enter ingredients you have, separated by commas
          </span>
        </div>
        <div className="pantry-input-row">
          <input
            type="text"
            placeholder="e.g. chicken, onion, garlic, tomato"
            value={pantryInput}
            onChange={(e) => setPantryInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handlePantryApply();
            }}
          />
          <button className="secondary-button" onClick={handlePantryApply}>
            Filter
          </button>
          <button className="danger-button" onClick={handlePantryClear}>
            Clear
          </button>
        </div>
        {pantryItems.length > 0 && (
          <div className="pantry-tags">
            {pantryItems.map((item) => (
              <span key={item} className="pantry-tag">{item}</span>
            ))}
          </div>
        )}
      </section>

      {/* 状态 */}
      <section className="status">{status}</section>

      {/* 食谱列表 */}
      <section className="recipe-list">
        {displayedRecipes.map((recipe) => (
          <RecipeCard key={recipe.id} recipe={recipe} />
        ))}
      </section>

      {/* 分页控件 */}
      {totalPages > 1 && (
        <nav className="pagination">
          <button
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => goToPage(currentPage - 1)}
          >
            ← Prev
          </button>

          {getPageNumbers().map((page) => (
            <button
              key={page}
              className={`pagination-btn ${page === currentPage ? "active" : ""}`}
              onClick={() => goToPage(page)}
            >
              {page}
            </button>
          ))}

          <button
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => goToPage(currentPage + 1)}
          >
            Next →
          </button>
        </nav>
      )}
    </main>
  );
}

export default HomePage;
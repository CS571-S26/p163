import { useEffect, useState } from "react";
import RecipeCard from "../components/RecipeCard";
import { fetchRecipesByTitle } from "../api";

function HomePage() {
  const [recipes, setRecipes] = useState([]);
  const [status, setStatus] = useState("Loading recipes...");
  const [search, setSearch] = useState("");

  async function loadRecipes(title = "chicken") {
    try {
      setStatus("Loading recipes...");
      setRecipes([]);

      const data = await fetchRecipesByTitle(title);

      if (!Array.isArray(data) || data.length === 0) {
        setStatus(`No recipes found for "${title}".`);
        return;
      }

      setStatus(`Found ${data.length} recipe(s) for "${title}".`);
      setRecipes(data);
    } catch (error) {
      console.error(error);
      setStatus(`Error: ${error.message}`);
    }
  }

  useEffect(() => {
    loadRecipes();
  }, []);

  function handleSearch() {
    const value = search.trim();
    loadRecipes(value || "chicken");
  }

  return (
    <main>
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search recipe title, e.g. soup"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      <section className="status">{status}</section>

      <section className="recipe-list">
        {recipes.map((recipe, index) => (
          <RecipeCard key={index} recipe={recipe} />
        ))}
      </section>
    </main>
  );
}

export default HomePage;
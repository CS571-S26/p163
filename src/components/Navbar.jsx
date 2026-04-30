import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const themeIcons = { system: "💻", light: "☀️", dark: "🌙" };
const themeLabels = { system: "System", light: "Light", dark: "Dark" };

function Navbar() {
  const { theme, cycleTheme } = useTheme();

  return (
    <header className="hero">
      <div className="hero-top-row">
        <h1>Recipe Finder</h1>
        <button
          className="theme-toggle-btn"
          onClick={cycleTheme}
          title={`Theme: ${themeLabels[theme]}`}
        >
          {themeIcons[theme]} {themeLabels[theme]}
        </button>
      </div>
      <div className="top-actions">
        <Link className="back-button" to="/">Home</Link>
        <Link className="back-button" to="/meal-plan">📅 Meal Plan</Link>
        <Link className="back-button" to="/shopping">Shopping List</Link>
        <Link className="back-button" to="/favorites">Favorites</Link>
      </div>
    </header>
  );
}

export default Navbar;
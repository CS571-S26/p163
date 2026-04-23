import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="hero">
      <h1>Recipe Finder</h1>
      <div className="top-actions">
        <Link className="back-button" to="/">Home</Link>
        <Link className="back-button" to="/shopping">Shopping List</Link>
        <Link className="back-button" to="/favorites">Favorites</Link>
      </div>
    </header>
  );
}

export default Navbar;
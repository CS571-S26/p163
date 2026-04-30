import { HashRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import DetailPage from "./pages/DetailPage";
import ShoppingPage from "./pages/ShoppingPage";
import ProductsPage from "./pages/ProductsPage";
import FavoritesPage from "./pages/FavoritesPage";
import MealPlanPage from "./pages/MealPlanPage";
import Navbar from "./components/Navbar";
import BackToTop from "./components/BackToTop";

function App() {
  return (
    <HashRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/detail" element={<DetailPage />} />
        <Route path="/shopping" element={<ShoppingPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/meal-plan" element={<MealPlanPage />} />
      </Routes>
      <BackToTop />
    </HashRouter>
  );
}

export default App;
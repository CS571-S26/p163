import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

// ===== 原有端点 =====
app.get("/api/recipes", async (req, res) => {
  try {
    const q = (req.query.title || "chicken").trim();
    const url = `https://api.api-ninjas.com/v1/recipe?query=${encodeURIComponent(q)}`;
    const response = await fetch(url, {
      method: "GET",
      headers: { "X-Api-Key": process.env.API_NINJAS_KEY }
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json(data);
    res.json(data);
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ===== 新增：TheMealDB 代理端点 =====

// 按名称搜索
app.get("/api/themealdb/search", async (req, res) => {
  try {
    const query = (req.query.s || "").trim();
    if (!query) return res.status(400).json({ error: "Missing search query" });

    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("TheMealDB search error:", error);
    res.status(500).json({ error: "Failed to search recipes" });
  }
});

// 按首字母搜索
app.get("/api/themealdb/letter", async (req, res) => {
  try {
    const f = (req.query.f || "").trim().charAt(0).toLowerCase();
    if (!f || !/[a-z]/.test(f))
      return res.status(400).json({ error: "Invalid letter" });

    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?f=${encodeURIComponent(f)}`
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("TheMealDB letter error:", error);
    res.status(500).json({ error: "Failed to search by letter" });
  }
});

// 随机获取
app.get("/api/themealdb/random", async (req, res) => {
  try {
    const response = await fetch(
      "https://www.themealdb.com/api/json/v1/1/random.php"
    );
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("TheMealDB random error:", error);
    res.status(500).json({ error: "Failed to get random recipe" });
  }
});

// ===== 增强版产品端点 =====
app.get("/api/products", async (req, res) => {
  try {
    const query = (req.query.query || "").trim().toLowerCase();
    if (!query) return res.status(400).json({ error: "Missing query parameter" });

    // 预设商品库（从 ProductsPage 迁移过来）
    const productDB = {
      chicken: [
        { id: "c-w1", title: "Chicken Breast Boneless Skinless", store: "Walmart", price: 5.97, image: "https://placehold.co/300x220?text=Chicken+Walmart", url: "https://www.walmart.com/" },
        { id: "c-wf1", title: "Organic Chicken Breast", store: "Whole Foods", price: 9.99, image: "https://placehold.co/300x220?text=Chicken+Whole+Foods", url: "https://www.wholefoodsmarket.com/" },
        { id: "c-t1", title: "Chicken Thighs Family Pack", store: "Target", price: 6.49, image: "https://placehold.co/300x220?text=Chicken+Target", url: "https://www.target.com/" },
      ],
      pasta: [
        { id: "p-w1", title: "Spaghetti Pasta 16 oz", store: "Walmart", price: 1.48, image: "https://placehold.co/300x220?text=Pasta+Walmart", url: "https://www.walmart.com/" },
        { id: "p-wf1", title: "Organic Penne Pasta", store: "Whole Foods", price: 2.99, image: "https://placehold.co/300x220?text=Pasta+Whole+Foods", url: "https://www.wholefoodsmarket.com/" },
        { id: "p-t1", title: "Penne Pasta", store: "Target", price: 1.89, image: "https://placehold.co/300x220?text=Pasta+Target", url: "https://www.target.com/" },
      ],
      peas: [
        { id: "pe-w1", title: "Frozen Sweet Peas", store: "Walmart", price: 1.72, image: "https://placehold.co/300x220?text=Peas+Walmart", url: "https://www.walmart.com/" },
        { id: "pe-wf1", title: "Organic Green Peas", store: "Whole Foods", price: 3.29, image: "https://placehold.co/300x220?text=Peas+Whole+Foods", url: "https://www.wholefoodsmarket.com/" },
        { id: "pe-t1", title: "Sweet Peas Steamable Bag", store: "Target", price: 2.19, image: "https://placehold.co/300x220?text=Peas+Target", url: "https://www.target.com/" },
      ],
      water: [
        { id: "wa-w1", title: "Purified Drinking Water", store: "Walmart", price: 1.28, image: "https://placehold.co/300x220?text=Water+Walmart", url: "https://www.walmart.com/" },
        { id: "wa-t1", title: "Spring Water", store: "Target", price: 1.49, image: "https://placehold.co/300x220?text=Water+Target", url: "https://www.target.com/" },
      ],
    };

    if (productDB[query]) {
      return res.json(productDB[query]);
    }

    // 默认回退
    res.json([
      { id: `${query}-w`, title: `${query} — Great Value Option`, store: "Walmart", price: 4.99, image: `https://placehold.co/300x220?text=${encodeURIComponent(query + " Walmart")}`, url: "https://www.walmart.com/" },
      { id: `${query}-wf`, title: `${query} — Organic Choice`, store: "Whole Foods", price: 6.49, image: `https://placehold.co/300x220?text=${encodeURIComponent(query + " Whole Foods")}`, url: "https://www.wholefoodsmarket.com/" },
      { id: `${query}-t`, title: `${query} — Everyday Pick`, store: "Target", price: 5.29, image: `https://placehold.co/300x220?text=${encodeURIComponent(query + " Target")}`, url: "https://www.target.com/" },
    ]);
  } catch (error) {
    console.error("Product API error:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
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

app.get("/api/recipes", async (req, res) => {
  try {
    const q = (req.query.title || "chicken").trim();

    const url = `https://api.api-ninjas.com/v1/recipe?query=${encodeURIComponent(q)}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-Api-Key": process.env.API_NINJAS_KEY
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({
      error: "Internal server error"
    });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const query = (req.query.query || "").trim();

    if (!query) {
      return res.status(400).json({ error: "Missing query parameter" });
    }

    // 先用 mock data，后面再换成 Walmart / Target API
    const mockProducts = [
      {
        title: `${query} - Great Value Option`,
        store: "Walmart",
        price: "$4.99"
      },
      {
        title: `${query} - Organic Choice`,
        store: "Target",
        price: "$6.49"
      },
      {
        title: `${query} - Premium Pack`,
        store: "Whole Foods",
        price: "$8.99"
      }
    ];

    res.json(mockProducts);
  } catch (error) {
    console.error("Product API error:", error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
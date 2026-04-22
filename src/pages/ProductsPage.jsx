import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

function ProductsPage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("Loading products...");

  const ingredient = (searchParams.get("ingredient") || "").trim();

  async function fetchProducts(ingredientName) {
    const normalized = ingredientName.toLowerCase();

    const mockDatabase = {
      chicken: [
        {
          title: "Chicken Breast Boneless Skinless",
          store: "Walmart",
          price: "$5.97",
          image: "https://placehold.co/300x220?text=Chicken+Walmart",
          url: "https://www.walmart.com/"
        },
        {
          title: "Organic Chicken Breast",
          store: "Whole Foods",
          price: "$9.99",
          image: "https://placehold.co/300x220?text=Chicken+Whole+Foods",
          url: "https://www.wholefoodsmarket.com/"
        },
        {
          title: "Chicken Thighs Family Pack",
          store: "Target",
          price: "$6.49",
          image: "https://placehold.co/300x220?text=Chicken+Target",
          url: "https://www.target.com/"
        }
      ],
      pasta: [
        {
          title: "Spaghetti Pasta 16 oz",
          store: "Walmart",
          price: "$1.48",
          image: "https://placehold.co/300x220?text=Pasta+Walmart",
          url: "https://www.walmart.com/"
        },
        {
          title: "Organic Penne Pasta",
          store: "Whole Foods",
          price: "$2.99",
          image: "https://placehold.co/300x220?text=Pasta+Whole+Foods",
          url: "https://www.wholefoodsmarket.com/"
        },
        {
          title: "Penne Pasta",
          store: "Target",
          price: "$1.89",
          image: "https://placehold.co/300x220?text=Pasta+Target",
          url: "https://www.target.com/"
        }
      ],
      peas: [
        {
          title: "Frozen Sweet Peas",
          store: "Walmart",
          price: "$1.72",
          image: "https://placehold.co/300x220?text=Peas+Walmart",
          url: "https://www.walmart.com/"
        },
        {
          title: "Organic Green Peas",
          store: "Whole Foods",
          price: "$3.29",
          image: "https://placehold.co/300x220?text=Peas+Whole+Foods",
          url: "https://www.wholefoodsmarket.com/"
        },
        {
          title: "Sweet Peas Steamable Bag",
          store: "Target",
          price: "$2.19",
          image: "https://placehold.co/300x220?text=Peas+Target",
          url: "https://www.target.com/"
        }
      ],
      water: [
        {
          title: "Purified Drinking Water",
          store: "Walmart",
          price: "$1.28",
          image: "https://placehold.co/300x220?text=Water+Walmart",
          url: "https://www.walmart.com/"
        },
        {
          title: "Spring Water",
          store: "Target",
          price: "$1.49",
          image: "https://placehold.co/300x220?text=Water+Target",
          url: "https://www.target.com/"
        }
      ]
    };

    if (mockDatabase[normalized]) {
      return mockDatabase[normalized];
    }

    return [
      {
        title: `${ingredientName} - Great Value Option`,
        store: "Walmart",
        price: "$4.99",
        image: `https://placehold.co/300x220?text=${encodeURIComponent(
          ingredientName + " Walmart"
        )}`,
        url: "https://www.walmart.com/"
      },
      {
        title: `${ingredientName} - Organic Choice`,
        store: "Whole Foods",
        price: "$6.49",
        image: `https://placehold.co/300x220?text=${encodeURIComponent(
          ingredientName + " Whole Foods"
        )}`,
        url: "https://www.wholefoodsmarket.com/"
      },
      {
        title: `${ingredientName} - Everyday Pick`,
        store: "Target",
        price: "$5.29",
        image: `https://placehold.co/300x220?text=${encodeURIComponent(
          ingredientName + " Target"
        )}`,
        url: "https://www.target.com/"
      }
    ];
  }

  useEffect(() => {
    async function load() {
      if (!ingredient) {
        setStatus("Missing ingredient query parameter.");
        setProducts([]);
        return;
      }

      try {
        setStatus("Loading products...");
        const data = await fetchProducts(ingredient);
        setProducts(data);

        if (!Array.isArray(data) || data.length === 0) {
          setStatus("No products found.");
        } else {
          setStatus(`Found ${data.length} product(s).`);
        }
      } catch (error) {
        console.error(error);
        setStatus("Error loading products.");
        setProducts([]);
      }
    }

    load();
  }, [ingredient]);

  return (
    <main className="detail-main">
      <section className="detail-card">
        <div className="product-page-header">
          <h2>{ingredient || "No ingredient selected"}</h2>
          <p>
            {ingredient
              ? `Showing product results for "${ingredient}"`
              : "Please go back and choose an ingredient."}
          </p>
        </div>

        <section className="status">{status}</section>

        <section className="product-grid">
          {products.map((product, index) => (
            <article key={index} className="store-product-card">
              <img
                className="store-product-image"
                src={product.image || "https://placehold.co/300x220?text=No+Image"}
                alt={product.title || "Product image"}
              />

              <div className="store-product-body">
                <h3 className="store-product-title">
                  {product.title || "Untitled Product"}
                </h3>

                <div className="store-product-meta">
                  <div><strong>Store:</strong> {product.store || "Unknown"}</div>
                  <div><strong>Price:</strong> {product.price || "N/A"}</div>
                </div>

                <div className="store-product-actions">
                  <a
                    className="primary-link-button"
                    href={product.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Product
                  </a>
                </div>
              </div>
            </article>
          ))}
        </section>
      </section>
    </main>
  );
}

export default ProductsPage;
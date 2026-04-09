const ingredientTitle = document.getElementById("ingredientTitle");
const pageSubtitle = document.getElementById("pageSubtitle");
const productStatus = document.getElementById("productStatus");
const productGrid = document.getElementById("productGrid");

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getIngredientFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return (params.get("ingredient") || "").trim();
}

// 先用 mock 数据，后面再换成真实 API
async function fetchProducts(ingredient) {
  const normalized = ingredient.toLowerCase();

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
      title: `${ingredient} - Great Value Option`,
      store: "Walmart",
      price: "$4.99",
      image: `https://placehold.co/300x220?text=${encodeURIComponent(ingredient + " Walmart")}`,
      url: "https://www.walmart.com/"
    },
    {
      title: `${ingredient} - Organic Choice`,
      store: "Whole Foods",
      price: "$6.49",
      image: `https://placehold.co/300x220?text=${encodeURIComponent(ingredient + " Whole Foods")}`,
      url: "https://www.wholefoodsmarket.com/"
    },
    {
      title: `${ingredient} - Everyday Pick`,
      store: "Target",
      price: "$5.29",
      image: `https://placehold.co/300x220?text=${encodeURIComponent(ingredient + " Target")}`,
      url: "https://www.target.com/"
    }
  ];
}

function renderProducts(products) {
  productGrid.innerHTML = "";

  if (!Array.isArray(products) || products.length === 0) {
    productStatus.textContent = "No products found.";
    return;
  }

  productStatus.textContent = `Found ${products.length} product(s).`;

  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "store-product-card";

    card.innerHTML = `
      <img
        class="store-product-image"
        src="${escapeHtml(product.image || "https://placehold.co/300x220?text=No+Image")}"
        alt="${escapeHtml(product.title || "Product image")}"
      />

      <div class="store-product-body">
        <h3 class="store-product-title">${escapeHtml(product.title || "Untitled Product")}</h3>

        <div class="store-product-meta">
          <div><strong>Store:</strong> ${escapeHtml(product.store || "Unknown")}</div>
          <div><strong>Price:</strong> ${escapeHtml(product.price || "N/A")}</div>
        </div>

        <div class="store-product-actions">
          <a
            class="primary-link-button"
            href="${escapeHtml(product.url || "#")}"
            target="_blank"
            rel="noopener noreferrer"
          >
            View Product
          </a>
        </div>
      </div>
    `;

    productGrid.appendChild(card);
  });
}

async function initPage() {
  const ingredient = getIngredientFromUrl();

  if (!ingredient) {
    ingredientTitle.textContent = "No ingredient selected";
    pageSubtitle.textContent = "Please go back and choose an ingredient.";
    productStatus.textContent = "Missing ingredient query parameter.";
    return;
  }

  ingredientTitle.textContent = ingredient;
  pageSubtitle.textContent = `Showing product results for "${ingredient}"`;

  try {
    productStatus.textContent = "Loading products...";
    const products = await fetchProducts(ingredient);
    renderProducts(products);
  } catch (error) {
    console.error(error);
    productStatus.textContent = `Error: ${error.message}`;
  }
}

initPage();
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Heart,
  Star,
  SlidersHorizontal,
  Sparkles,
  AlertCircle,
  RotateCcw
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import api from "../services/api";

function getProductId(item) {
  return item?._id || item?.id;
}

function Shop() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(
    () => searchParams.get("search") || ""
  );
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [category, setCategory] = useState(
    () => searchParams.get("category") || "All"
  );
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState("");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("nexcart_cart") || "[]");
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("nexcart_wishlist") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("nexcart_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("nexcart_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/categories")
      .then((res) => {
        if (!cancelled) {
          setCategories(res.data.categories || []);
        }
      })
      .catch(() => {
        // Categories fallback remains usable even if categories request fails separately
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { sort };
      if (search.trim()) params.search = search.trim();
      if (category && category !== "All") params.category = category;
      if (maxPrice !== "") params.maxPrice = maxPrice;

      const res = await api.get("/api/products", { params });
      setProducts(res.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load products from the server."
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, maxPrice, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Debounce typing in search bar for smooth filtering
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCat === "All") nextParams.delete("category");
    else nextParams.set("category", nextCat);
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("All");
    setMaxPrice("");
    setSort("featured");
    setSearchParams({}, { replace: true });
  };

  const addToCart = (product) => {
    const pid = getProductId(product);
    setCart((previous) => {
      const existing = previous.find((item) => getProductId(item) === pid);
      if (existing) {
        return previous.map((item) =>
          getProductId(item) === pid
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item
        );
      }
      return [...previous, { ...product, id: pid, quantity: 1 }];
    });
  };

  const isWishlisted = (product) => {
    const pid = getProductId(product);
    return wishlist.some((item) =>
      typeof item === "object" ? getProductId(item) === pid : item === pid
    );
  };

  const toggleWishlist = (product) => {
    const pid = getProductId(product);
    setWishlist((previous) => {
      const exists = previous.some((item) =>
        typeof item === "object" ? getProductId(item) === pid : item === pid
      );
      if (exists) {
        return previous.filter((item) =>
          typeof item === "object" ? getProductId(item) !== pid : item !== pid
        );
      }
      return [...previous, { ...product, id: pid }];
    });
  };

  const cartCount = cart.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  return (
    <div className="app">
      <Navbar />

      <main className="shop-page">
        <div className="shop-header">
          <div>
            <span className="auth-badge">
              <Sparkles size={13} /> SMART CATALOG
            </span>
            <h1>Discover Products</h1>
            <p>
              Explore real MongoDB-backed tech products with smart filtering.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/cart")}
            className="shop-cart-btn"
          >
            <ShoppingCart size={18} />
            Cart ({cartCount})
          </button>
        </div>

        <div className="shop-controls">
          <div className="shop-search-wrap">
            <Search size={18} />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products, brands, or tags (e.g. Apple, ANC, coding)..."
            />
          </div>

          <div className="shop-filter-selects">
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Max budget filter"
            >
              <option value="">Any Budget</option>
              <option value="10000">Under ₹10,000</option>
              <option value="25000">Under ₹25,000</option>
              <option value="50000">Under ₹50,000</option>
              <option value="100000">Under ₹1,00,000</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        <div className="shop-categories-bar">
          <span className="shop-cat-label">
            <SlidersHorizontal size={15} /> Categories:
          </span>

          <div className="shop-category-pills">
            <button
              type="button"
              onClick={() => handleCategoryChange("All")}
              className={`shop-cat-pill ${category === "All" ? "active" : ""}`}
            >
              All
            </button>

            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => handleCategoryChange(cat.name)}
                className={`shop-cat-pill ${
                  category.toLowerCase() === cat.name.toLowerCase()
                    ? "active"
                    : ""
                }`}
              >
                {cat.name}
                {typeof cat.productCount === "number" && (
                  <span className="shop-cat-count">{cat.productCount}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="shop-results-bar">
          <h2>Products ({products.length})</h2>
          {(search || category !== "All" || maxPrice) && (
            <button
              type="button"
              onClick={resetFilters}
              className="shop-reset-btn"
            >
              <RotateCcw size={14} /> Clear Filters
            </button>
          )}
        </div>

        {loading && (
          <div className="shop-state-box">
            <p>Loading products from MongoDB...</p>
          </div>
        )}

        {!loading && error && (
          <div className="auth-alert auth-alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchProducts}
              className="shop-retry-btn"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="shop-state-box">
            <h3>No matching products found</h3>
            <p>Try clearing filters or searching another keyword.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="auth-submit-btn"
            >
              Show All Products
            </button>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="shop-grid">
            {products.map((product) => {
              const pid = getProductId(product);
              const saved = isWishlisted(product);
              const discount =
                product.originalPrice && product.originalPrice > product.price
                  ? Math.round(
                      ((product.originalPrice - product.price) /
                        product.originalPrice) *
                        100
                    )
                  : 0;

              return (
                <article className="shop-card" key={pid}>
                  <div className="shop-card-img-wrap">
                    {discount > 0 && (
                      <span className="shop-discount-badge">
                        {discount}% OFF
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className={`shop-wish-btn ${saved ? "saved" : ""}`}
                      aria-label="Toggle wishlist"
                    >
                      <Heart size={18} fill={saved ? "#e5395b" : "none"} />
                    </button>

                    <img
                      src={product.image}
                      alt={product.name}
                      onClick={() =>
                        navigate(`/product/${pid}`, { state: { product } })
                      }
                    />
                  </div>

                  <div className="shop-card-meta">
                    <span className="shop-card-cat">
                      {product.categoryName || product.category?.name}
                    </span>
                    <span className="shop-card-rating">
                      <Star size={14} fill="#e6a000" color="#e6a000" />
                      {product.rating}
                    </span>
                  </div>

                  <p className="shop-card-brand">{product.brand}</p>
                  <h3
                    className="shop-card-title"
                    onClick={() =>
                      navigate(`/product/${pid}`, { state: { product } })
                    }
                  >
                    {product.name}
                  </h3>

                  <div className="shop-card-price-row">
                    <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>
                    {product.originalPrice > product.price && (
                      <span className="shop-card-mrp">
                        ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  <div className="shop-card-actions">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/product/${pid}`, { state: { product } })
                      }
                      className="shop-details-btn"
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="shop-add-btn"
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default Shop;

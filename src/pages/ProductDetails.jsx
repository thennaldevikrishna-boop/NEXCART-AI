import { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ShoppingCart,
  Heart,
  Star,
  ArrowLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Tag
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import api from "../services/api";

function getProductId(item) {
  return item?._id || item?.id;
}

function readWishlistMatch(productId) {
  if (!productId) return false;
  try {
    const saved = JSON.parse(localStorage.getItem("nexcart_wishlist") || "[]");
    return saved.some((item) =>
      typeof item === "object"
        ? getProductId(item) === productId
        : item === productId
    );
  } catch {
    return false;
  }
}

function ProductDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [product, setProduct] = useState(
    () => location.state?.product || null
  );
  const [loading, setLoading] = useState(() => !location.state?.product);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(() =>
    readWishlistMatch(getProductId(location.state?.product) || id)
  );

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    api
      .get(`/api/products/${id}`)
      .then((res) => {
        if (cancelled) return;
        const fetched = res.data.product;
        setProduct(fetched);
        setWishlisted(readWishlistMatch(getProductId(fetched)));
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        if (!location.state?.product) {
          setError(
            err.response?.data?.message || "Unable to load product details."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, location.state?.product]);

  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <div className="shop-state-box" style={{ margin: "60px 8%" }}>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="app">
        <Navbar />
        <div className="shop-state-box" style={{ margin: "60px 8%" }}>
          <AlertCircle size={32} color="#c62828" />
          <h2>Product not found</h2>
          <p>{error || "Please select a product from the shop."}</p>
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="auth-submit-btn"
          >
            Go to Shop
          </button>
        </div>
      </div>
    );
  }

  const pid = getProductId(product);
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

  const specEntries = product.specs ? Object.entries(product.specs) : [];

  const addToCart = () => {
    const savedCart = JSON.parse(localStorage.getItem("nexcart_cart") || "[]");
    const existing = savedCart.find((item) => getProductId(item) === pid);

    const updatedCart = existing
      ? savedCart.map((item) =>
          getProductId(item) === pid
            ? { ...item, quantity: (item.quantity || 1) + quantity }
            : item
        )
      : [...savedCart, { ...product, id: pid, quantity }];

    localStorage.setItem("nexcart_cart", JSON.stringify(updatedCart));
    setAdded(true);
  };

  const toggleWishlist = () => {
    const saved = JSON.parse(localStorage.getItem("nexcart_wishlist") || "[]");
    const exists = saved.some((item) =>
      typeof item === "object" ? getProductId(item) === pid : item === pid
    );

    const updated = exists
      ? saved.filter((item) =>
          typeof item === "object" ? getProductId(item) !== pid : item !== pid
        )
      : [...saved, { ...product, id: pid }];

    localStorage.setItem("nexcart_wishlist", JSON.stringify(updated));
    setWishlisted(!exists);
  };

  return (
    <div className="app">
      <Navbar />

      <main className="product-details-page">
        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="auth-back-link"
        >
          <ArrowLeft size={17} /> Back to Shop
        </button>

        <div className="product-details-grid">
          <div className="product-details-media">
            {discount > 0 && (
              <span className="shop-discount-badge">{discount}% OFF</span>
            )}
            <img src={product.image} alt={product.name} />
          </div>

          <div className="product-details-info">
            <div className="product-details-kicker">
              <span>{product.categoryName || product.category?.name}</span>
              {product.brand && <span>• {product.brand}</span>}
            </div>

            <h1>{product.name}</h1>

            <div className="product-details-rating">
              <Star size={17} fill="#e6a000" color="#e6a000" />
              <strong>{product.rating}</strong>
              <span>({product.numReviews || 0} reviews)</span>
              <span
                className={`stock-pill ${
                  product.stock > 0 ? "in-stock" : "out-stock"
                }`}
              >
                {product.stock > 0
                  ? `${product.stock} in stock`
                  : "Out of stock"}
              </span>
            </div>

            <div className="product-details-pricing">
              <h2>₹{Number(product.price || 0).toLocaleString("en-IN")}</h2>
              {product.originalPrice > product.price && (
                <span className="shop-card-mrp">
                  ₹{Number(product.originalPrice).toLocaleString("en-IN")}
                </span>
              )}
            </div>

            <p className="product-details-desc">{product.description}</p>

            {product.tags?.length > 0 && (
              <div className="product-tags-row">
                {product.tags.map((tag) => (
                  <span key={tag} className="product-tag-chip">
                    <Tag size={12} /> {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="product-qty-row">
              <span>Quantity:</span>
              <div className="product-qty-controls">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </button>
                <strong>{quantity}</strong>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(Math.min(product.stock || 10, quantity + 1))
                  }
                >
                  +
                </button>
              </div>
            </div>

            <div className="product-cta-row">
              <button
                type="button"
                onClick={addToCart}
                className="auth-submit-btn"
                disabled={product.stock === 0}
                style={{ gap: "9px" }}
              >
                <ShoppingCart size={17} />
                {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={toggleWishlist}
                className={`product-wish-btn ${wishlisted ? "saved" : ""}`}
              >
                <Heart
                  size={17}
                  fill={wishlisted ? "#e5395b" : "none"}
                  color={wishlisted ? "#e5395b" : "#363247"}
                />
                {wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
              </button>
            </div>

            {added && (
              <div className="auth-alert auth-alert-success" style={{ marginTop: "16px" }}>
                <CheckCircle2 size={17} />
                <span>Product added to cart successfully!</span>
              </div>
            )}

            <div className="product-trust-list">
              <p>
                <Truck size={17} /> Free fast delivery on NEXCART AI orders
              </p>
              <p>
                <ShieldCheck size={17} /> Verified product specifications & warranty
              </p>
              <p>
                <RotateCcw size={17} /> 7-day hassle-free replacement policy
              </p>
            </div>
          </div>
        </div>

        {specEntries.length > 0 && (
          <section className="product-specs-card">
            <h2>Technical Specifications</h2>
            <div className="product-specs-grid">
              {specEntries.map(([key, value]) => (
                <div key={key} className="product-spec-row">
                  <span>{key}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default ProductDetails;

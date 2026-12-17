
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Trash2, ArrowLeft } from "lucide-react";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const savedWishlist = JSON.parse(
      localStorage.getItem("nexcart_wishlist") || "[]"
    );
    setWishlist(savedWishlist);
  }, []);

  const removeFromWishlist = (id) => {
    const updatedWishlist = wishlist.filter(
      (item) => String(item.id || item._id) !== String(id)
    );

    setWishlist(updatedWishlist);
    localStorage.setItem(
      "nexcart_wishlist",
      JSON.stringify(updatedWishlist)
    );
  };

  const addToCart = (product) => {
    const cart = JSON.parse(
      localStorage.getItem("nexcart_cart") || "[]"
    );

    const productId = String(product.id || product._id);

    const existing = cart.find(
      (item) => String(item.id || item._id) === productId
    );

    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      cart.push({
        ...product,
        id: productId,
        quantity: 1
      });
    }

    localStorage.setItem("nexcart_cart", JSON.stringify(cart));
    alert(`${product.name} added to Cart!`);
  };

  return (
    <div style={{
      minHeight: "100vh",
      padding: "35px 20px",
      background: "#f7f5ff",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ maxWidth: "1100px", margin: "auto" }}>
        <Link to="/" style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          color: "#762bd1",
          textDecoration: "none",
          marginBottom: "25px"
        }}>
          <ArrowLeft size={18} /> Back to Home
        </Link>

        <h1 style={{ color: "#302044" }}>
          <Heart color="#e53968" /> My Wishlist
        </h1>

        <p style={{ color: "#777" }}>
          Your favourite products in one place.
        </p>

        {wishlist.length === 0 ? (
          <div style={{
            background: "white",
            padding: "55px 20px",
            borderRadius: "18px",
            textAlign: "center",
            marginTop: "25px"
          }}>
            <Heart size={55} color="#e53968" />
            <h2>Your Wishlist is Empty</h2>
            <p>Add your favourite products using NEXCART AI.</p>
            <Link to="/ai-assistant" style={{
              display: "inline-block",
              padding: "12px 22px",
              background: "#762bd1",
              color: "white",
              borderRadius: "9px",
              textDecoration: "none"
            }}>
              Explore with AI
            </Link>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))",
            gap: "22px",
            marginTop: "25px"
          }}>
            {wishlist.map((product) => (
              <div key={String(product.id || product._id)} style={{
                background: "white",
                borderRadius: "16px",
                padding: "18px",
                boxShadow: "0 5px 20px rgba(70,40,120,0.08)"
              }}>
                <img
                  src={product.image || "https://placehold.co/300x200?text=Product"}
                  alt={product.name}
                  style={{
                    width: "100%",
                    height: "180px",
                    objectFit: "contain"
                  }}
                />

                <h3>{product.name}</h3>
                <h2 style={{ color: "#762bd1" }}>
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </h2>

                <button
                  onClick={() => addToCart(product)}
                  style={{
                    width: "100%",
                    padding: "11px",
                    background: "#762bd1",
                    color: "white",
                    border: "none",
                    borderRadius: "9px",
                    cursor: "pointer",
                    marginBottom: "9px"
                  }}
                >
                  <ShoppingCart size={16} /> Add to Cart
                </button>

                <button
                  onClick={() => removeFromWishlist(product.id || product._id)}
                  style={{
                    width: "100%",
                    padding: "11px",
                    background: "#fff0f3",
                    color: "#e53968",
                    border: "none",
                    borderRadius: "9px",
                    cursor: "pointer"
                  }}
                >
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Wishlist;

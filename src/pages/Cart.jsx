
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ShoppingBag
} from "lucide-react";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("nexcart_cart") || "[]"
      );
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("nexcart_cart", JSON.stringify(cart));
  }, [cart]);

  const increaseQuantity = (id) => {
    setCart((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, quantity: (item.quantity || 1) + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCart((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: Math.max(1, (item.quantity || 1) - 1)
            }
          : item
      )
    );
  };

  const removeProduct = (id) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const total = cart.reduce(
    (sum, item) =>
      sum + item.price * (item.quantity || 1),
    0
  );

  const itemCount = cart.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );

  return (
    <div style={{
      minHeight: "100vh",
      padding: "40px 7%",
      background: "#ffffff",
      color: "#171725"
    }}>

      <button
        onClick={() => navigate("/shop")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 15px",
          background: "#f5f3fa",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        <ArrowLeft size={18} />
        Continue Shopping
      </button>

      <h1 style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        marginTop: "30px"
      }}>
        <ShoppingCart size={30} />
        My Shopping Cart
      </h1>

      <p style={{ color: "#777" }}>
        {itemCount} item(s) in your cart
      </p>

      {cart.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "70px 20px"
        }}>
          <ShoppingBag size={65} color="#7545ee" />

          <h2>Your Cart is Empty!</h2>

          <p style={{ color: "#777" }}>
            Discover amazing products at NEXCART AI.
          </p>

          <button
            onClick={() => navigate("/shop")}
            style={primaryButton}
          >
            Explore Products
          </button>
        </div>
      ) : (
        <>
          {cart.map((item) => {
            const quantity = item.quantity || 1;

            return (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "20px",
                  flexWrap: "wrap",
                  padding: "22px",
                  marginTop: "20px",
                  border: "1px solid #eee",
                  borderRadius: "14px",
                  boxShadow: "0 4px 15px rgba(0,0,0,0.04)"
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: "120px",
                    height: "120px",
                    objectFit: "contain",
                    background: "#f8f7fb",
                    borderRadius: "10px"
                  }}
                />

                <div style={{ flex: 1, minWidth: "160px" }}>
                  <h3>{item.name}</h3>

                  <p style={{ color: "#7545ee" }}>
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>

                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px"
                  }}>
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      style={quantityButton}
                    >
                      <Minus size={16} />
                    </button>

                    <strong>{quantity}</strong>

                    <button
                      onClick={() => increaseQuantity(item.id)}
                      style={quantityButton}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                <div>
                  <h3>
                    ₹{(item.price * quantity).toLocaleString("en-IN")}
                  </h3>

                  <button
                    onClick={() => removeProduct(item.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      color: "#e53935",
                      background: "none",
                      border: "none",
                      cursor: "pointer"
                    }}
                  >
                    <Trash2 size={17} />
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

          <div style={{
            maxWidth: "450px",
            marginLeft: "auto",
            marginTop: "30px",
            padding: "25px",
            border: "1px solid #eee",
            borderRadius: "14px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.04)"
          }}>
            <h2>Order Summary</h2>

            <div style={{
              display: "flex",
              justifyContent: "space-between"
            }}>
              <span>Items</span>
              <strong>{itemCount}</strong>
            </div>

            <hr style={{
              border: "none",
              borderTop: "1px solid #eee",
              margin: "18px 0"
            }} />

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "20px"
            }}>
              <strong>Total</strong>
              <strong>
                ₹{total.toLocaleString("en-IN")}
              </strong>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              style={{
                ...primaryButton,
                width: "100%",
                marginTop: "25px"
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const primaryButton = {
  padding: "14px 24px",
  background: "#7545ee",
  color: "#ffffff",
  border: "none",
  borderRadius: "9px",
  cursor: "pointer",
  fontWeight: "600"
};

const quantityButton = {
  width: "32px",
  height: "32px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#f2efff",
  color: "#7545ee",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

export default Cart;


import { useState } from "react";
import {
  Send,
  Bot,
  User,
  Sparkles,
  LoaderCircle,
  ShoppingCart,
  Heart
} from "lucide-react";
import api from "../services/api";

function AIAssistant() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! 👋 I'm NEXCART AI. Tell me what you're looking for, and I'll help you discover the right products!"
    }
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("/api/ai/chat", {
        message: userMessage
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.reply
        }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry! I'm temporarily unavailable. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Find product from MongoDB
  const findProduct = async () => {
    const productName = window.prompt(
      "Enter the exact product name recommended by NEXCART AI:"
    );

    if (!productName || !productName.trim()) return null;

    const response = await api.get("/api/products");

    const products =
      response.data.products ||
      response.data.data ||
      response.data;

    if (!Array.isArray(products)) {
      throw new Error("Unable to load products");
    }

    const product = products.find(
      (item) =>
        item.name?.toLowerCase() === productName.trim().toLowerCase()
    );

    if (!product) {
      alert("Product not found. Please enter the exact product name.");
      return null;
    }

    return {
      ...product,
      id: String(product._id || product.id)
    };
  };

  // Add to Cart
  const addToCart = async () => {
    try {
      const product = await findProduct();
      if (!product) return;

      const cart = JSON.parse(
        localStorage.getItem("nexcart_cart") || "[]"
      );

      const existing = cart.find(
        (item) => String(item.id || item._id) === product.id
      );

      if (existing) {
        existing.id = product.id;
        existing.quantity = (existing.quantity || 1) + 1;
      } else {
        cart.push({ ...product, quantity: 1 });
      }

      localStorage.setItem("nexcart_cart", JSON.stringify(cart));

      alert(`${product.name} added to your cart successfully!`);
    } catch (error) {
      console.error("Add to cart error:", error);
      alert("Unable to add product to cart.");
    }
  };

  // Add to Wishlist
  const addToWishlist = async () => {
    try {
      const product = await findProduct();
      if (!product) return;

      const wishlist = JSON.parse(
        localStorage.getItem("nexcart_wishlist") || "[]"
      );

      const exists = wishlist.some(
        (item) => String(item.id || item._id) === product.id
      );

      if (exists) {
        alert("This product is already in your Wishlist!");
        return;
      }

      wishlist.push(product);

      localStorage.setItem(
        "nexcart_wishlist",
        JSON.stringify(wishlist)
      );

      alert(`${product.name} added to Wishlist successfully! ❤️`);
    } catch (error) {
      console.error("Wishlist error:", error);
      alert("Unable to add product to Wishlist.");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f7f5ff",
      padding: "35px 15px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{
        maxWidth: "850px",
        margin: "auto",
        background: "white",
        borderRadius: "22px",
        overflow: "hidden",
        boxShadow: "0 10px 35px rgba(70,40,120,0.10)"
      }}>
        <div style={{
          background: "linear-gradient(120deg,#6426c7,#a855f7)",
          color: "white",
          padding: "25px"
        }}>
          <h2>
            <Sparkles size={22} /> NEXCART AI
          </h2>
          <p>Beyond Shopping, Into Smart Discovery.</p>
          <small>Your intelligent shopping assistant</small>
        </div>

        <div style={{
          height: "430px",
          overflowY: "auto",
          padding: "22px",
          display: "flex",
          flexDirection: "column",
          gap: "18px"
        }}>
          {messages.map((msg, index) => (
            <div key={index} style={{
              display: "flex",
              justifyContent:
                msg.role === "user" ? "flex-end" : "flex-start",
              gap: "10px",
              alignItems: "flex-start"
            }}>
              {msg.role === "assistant" && <Bot color="#782bd1" />}

              <div style={{
                maxWidth: "78%",
                padding: "14px 17px",
                borderRadius: "15px",
                background:
                  msg.role === "user" ? "#762bd1" : "#f1eaff",
                color: msg.role === "user" ? "white" : "#302044",
                lineHeight: 1.6
              }}>
                {msg.content}

                {msg.role === "assistant" && index > 0 && (
                  <div style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "9px",
                    marginTop: "14px"
                  }}>
                    <button
                      onClick={addToCart}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "7px",
                        padding: "10px 14px",
                        background: "#762bd1",
                        color: "white",
                        border: "none",
                        borderRadius: "9px",
                        cursor: "pointer"
                      }}
                    >
                      <ShoppingCart size={17} />
                      Add to Cart
                    </button>

                    <button
                      onClick={addToWishlist}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "7px",
                        padding: "10px 14px",
                        background: "#fff",
                        color: "#762bd1",
                        border: "1px solid #762bd1",
                        borderRadius: "9px",
                        cursor: "pointer"
                      }}
                    >
                      <Heart size={17} />
                      Add to Wishlist
                    </button>
                  </div>
                )}
              </div>

              {msg.role === "user" && <User color="#762bd1" />}
            </div>
          ))}

          {loading && (
            <div style={{ color: "#762bd1" }}>
              <LoaderCircle size={18} />
              NEXCART AI is thinking...
            </div>
          )}
        </div>

        <form onSubmit={sendMessage} style={{
          display: "flex",
          gap: "10px",
          padding: "18px",
          borderTop: "1px solid #eee"
        }}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask NEXCART AI anything..."
            style={{
              flex: 1,
              padding: "15px",
              border: "1px solid #ddd",
              borderRadius: "12px",
              fontSize: "15px"
            }}
          />

          <button
            type="submit"
            disabled={loading || !message.trim()}
            style={{
              background: "#762bd1",
              color: "white",
              border: "none",
              padding: "0 22px",
              borderRadius: "12px",
              cursor: "pointer"
            }}
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default AIAssistant;

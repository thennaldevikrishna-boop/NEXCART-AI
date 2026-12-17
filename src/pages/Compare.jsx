
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, GitCompareArrows, Sparkles, X } from "lucide-react";
import api from "../services/api";

function Compare() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(["", ""]);
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/api/products");
        const data = response.data;
        setProducts(Array.isArray(data) ? data : data.products || []);
      } catch {
        setError("Unable to load products. Please check your backend.");
      }
    };
    fetchProducts();
  }, []);

  const first = products.find(
    (p) => String(p._id || p.id) === selected[0]
  );
  const second = products.find(
    (p) => String(p._id || p.id) === selected[1]
  );

  const compareWithAI = async () => {
    if (!first || !second) {
      setError("Please select two products.");
      return;
    }

    setLoading(true);
    setError("");
    setAiResult("");

    try {
      const response = await api.post("/api/ai/chat", {
        message: `Compare these two products using only the available product information. 
Product 1: ${JSON.stringify(first)}
Product 2: ${JSON.stringify(second)}
Compare their price, features, brand and specifications. 
Give a clear winner and explain which product is better for different customer needs.`
      });

      setAiResult(
        response.data.reply || "No AI response received."
      );
    } catch {
      setError("AI comparison failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const changeProduct = (index, value) => {
    setSelected((old) =>
      old.map((item, i) => (i === index ? value : item))
    );
    setAiResult("");
  };

  const cardStyle = {
    background: "white",
    padding: "22px",
    borderRadius: "16px",
    boxShadow: "0 5px 20px rgba(60,30,100,0.08)"
  };

  const labelStyle = {
    color: "#6b5b7e",
    fontSize: "14px",
    marginBottom: "7px"
  };

  const valueStyle = {
    color: "#302044",
    fontWeight: "600"
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f7f5ff",
      padding: "35px 20px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ maxWidth: "1050px", margin: "auto" }}>
        <Link to="/shop" style={{
          color: "#762bd1",
          textDecoration: "none",
          display: "inline-flex",
          gap: "8px",
          alignItems: "center"
        }}>
          <ArrowLeft size={18} /> Back to Shop
        </Link>

        <div style={{ textAlign: "center", margin: "30px 0" }}>
          <GitCompareArrows size={42} color="#762bd1" />
          <h1 style={{ color: "#302044" }}>
            Smart Product Comparison
          </h1>
          <p style={{ color: "#777" }}>
            Compare products and let NEXCART AI find your best choice.
          </p>
        </div>

        {error && (
          <p style={{ color: "#d32f2f", textAlign: "center" }}>
            {error}
          </p>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
          gap: "20px"
        }}>
          {[0, 1].map((index) => {
            const product = index === 0 ? first : second;

            return (
              <div key={index} style={cardStyle}>
                <h3 style={{ color: "#762bd1" }}>
                  Product {index + 1}
                </h3>

                <select
                  value={selected[index]}
                  onChange={(e) => changeProduct(index, e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px",
                    border: "1px solid #ddd",
                    borderRadius: "9px",
                    marginBottom: "20px"
                  }}
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option
                      key={p._id || p.id}
                      value={String(p._id || p.id)}
                    >
                      {p.name}
                    </option>
                  ))}
                </select>

                {product ? (
                  <div>
                    <img
                      src={product.image || "https://placehold.co/400x250?text=Product"}
                      alt={product.name}
                      style={{
                        width: "100%",
                        height: "190px",
                        objectFit: "contain"
                      }}
                    />
                    <h2 style={{ color: "#302044" }}>
                      {product.name}
                    </h2>
                    <h2 style={{ color: "#762bd1" }}>
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </h2>
                    <p style={labelStyle}>
                      Brand: <span style={valueStyle}>{product.brand || "Not specified"}</span>
                    </p>
                    <p style={labelStyle}>
                      Category: <span style={valueStyle}>{product.category?.name || product.category || "Not specified"}</span>
                    </p>
                    <p style={labelStyle}>
                      Stock: <span style={valueStyle}>{product.stock ?? "Not specified"}</span>
                    </p>
                    <p style={labelStyle}>
                      Rating: <span style={valueStyle}>{product.rating ?? "Not specified"}</span>
                    </p>
                    <p style={{ color: "#555", lineHeight: 1.5 }}>
                      {product.description || "No description available."}
                    </p>
                  </div>
                ) : (
                  <p style={{ color: "#999", textAlign: "center", padding: "40px 0" }}>
                    Select a product to compare
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={compareWithAI}
          disabled={!first || !second || loading || selected[0] === selected[1]}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "10px",
            width: "100%",
            padding: "16px",
            marginTop: "25px",
            background: "#762bd1",
            color: "white",
            border: "none",
            borderRadius: "12px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            opacity: loading || !first || !second || selected[0] === selected[1] ? 0.6 : 1
          }}
        >
          <Sparkles size={20} />
          {loading ? "AI is comparing..." : "Compare with NEXCART AI"}
        </button>

        {aiResult && (
          <div style={{
            ...cardStyle,
            marginTop: "25px",
            border: "1px solid #e2d3ff"
          }}>
            <h2 style={{ color: "#762bd1" }}>
              <Sparkles size={22} /> AI Comparison Result
            </h2>
            <p style={{
              color: "#42364e",
              lineHeight: 1.8,
              whiteSpace: "pre-wrap"
            }}>
              {aiResult}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Compare;

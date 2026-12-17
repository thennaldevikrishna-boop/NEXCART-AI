
import { useEffect, useState } from "react";
import { Sparkles, TrendingDown, Tag, Search } from "lucide-react";
import api from "../services/api";

function DealIntelligence() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState("");
  const [error, setError] = useState("");
  const [budget, setBudget] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/api/products");
        const data = response.data;
        setProducts(Array.isArray(data) ? data : data.products || []);
      } catch {
        setError("Unable to load products.");
      }
    };

    fetchProducts();
  }, []);

  const analyzeDeals = async () => {
    setLoading(true);
    setError("");
    setAiResult("");

    try {
      const response = await api.post("/api/ai/chat", {
        message: `Analyze the following available products from our store.

Customer budget: ${budget ? "₹" + budget : "No fixed budget"}.

Find the best value-for-money products.
Compare their prices, brands, features and ratings when available.
Recommend the best deals based only on actual available product data.
Do not invent discounts, original prices or savings.
Clearly mention that actual discounts are not available if no discount data exists.

Products:
${JSON.stringify(products)}

Give a clear deal analysis and final recommendation.`
      });

      setAiResult(response.data.reply || "No analysis received.");
    } catch {
      setError("AI deal analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f7f5ff",
      padding: "40px 20px",
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ maxWidth: "1000px", margin: "auto" }}>

        <div style={{ textAlign: "center", marginBottom: "35px" }}>
          <TrendingDown size={48} color="#762bd1" />

          <h1 style={{ color: "#302044", fontSize: "32px" }}>
            AI Deal Intelligence
          </h1>

          <p style={{ color: "#777", lineHeight: 1.6 }}>
            Discover smarter deals and find the best value for your money.
          </p>
        </div>

        <div style={{
          background: "white",
          padding: "28px",
          borderRadius: "18px",
          boxShadow: "0 5px 25px rgba(70,40,120,0.08)"
        }}>
          <label style={{
            display: "block",
            fontWeight: "bold",
            color: "#302044",
            marginBottom: "10px"
          }}>
            Your Budget (Optional)
          </label>

          <div style={{
            display: "flex",
            alignItems: "center",
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "0 12px",
            marginBottom: "22px"
          }}>
            <span style={{ color: "#762bd1" }}>₹</span>

            <input
              type="number"
              min="1"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Enter your budget"
              style={{
                width: "100%",
                padding: "14px",
                border: "none",
                outline: "none",
                fontSize: "16px"
              }}
            />
          </div>

          <button
            onClick={analyzeDeals}
            disabled={loading || products.length === 0}
            style={{
              width: "100%",
              padding: "16px",
              background: "#762bd1",
              color: "white",
              border: "none",
              borderRadius: "10px",
              fontSize: "16px",
              fontWeight: "bold",
              cursor: "pointer",
              opacity: loading || products.length === 0 ? 0.6 : 1
            }}
          >
            <Sparkles size={18} />
            {loading ? "Analyzing Deals..." : "Analyze Best Deals with AI"}
          </button>

          <p style={{
            textAlign: "center",
            color: "#888",
            fontSize: "13px",
            marginTop: "12px"
          }}>
            <Tag size={15} /> {products.length} store products available for analysis
          </p>

          {error && (
            <p style={{ color: "#d32f2f", marginTop: "15px" }}>
              {error}
            </p>
          )}
        </div>

        {aiResult && (
          <div style={{
            background: "white",
            padding: "28px",
            borderRadius: "16px",
            marginTop: "25px",
            border: "1px solid #e2d3ff",
            boxShadow: "0 5px 20px rgba(70,40,120,0.06)"
          }}>
            <h2 style={{ color: "#762bd1" }}>
              <Sparkles size={22} /> Your Deal Report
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

        <div style={{
          textAlign: "center",
          marginTop: "30px",
          color: "#888"
        }}>
          <Search size={22} color="#762bd1" />
          <p>Find value. Shop smarter. Choose better.</p>
        </div>

      </div>
    </div>
  );
}

export default DealIntelligence;


import { useState } from "react";
import { Sparkles, Wallet, IndianRupee, ShoppingBag } from "lucide-react";
import api from "../services/api";

function BudgetLab() {
  const [budget, setBudget] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const findProducts = async () => {
    if (!budget || Number(budget) <= 0) {
      setError("Please enter a valid budget.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await api.post("/api/ai/chat", {
        message: `I have a budget of ₹${budget}.
Category: ${category}.

Recommend the best available products within my budget.
Only recommend products from the available product database.
Do not invent prices or product details.
Compare their features, prices and value for money.
Give me the best recommendation.
If no products match, clearly tell me.`
      });

      setResult(response.data.reply || "No recommendations received.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to get AI recommendations. Please try again."
      );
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
      <div style={{ maxWidth: "850px", margin: "auto" }}>

        <div style={{ textAlign: "center", marginBottom: "35px" }}>
          <Wallet size={48} color="#762bd1" />

          <h1 style={{ color: "#302044", fontSize: "32px" }}>
            AI Budget Lab
          </h1>

          <p style={{ color: "#777", lineHeight: 1.6 }}>
            Your budget. Your needs. Our intelligence.
            Find the smartest products for your money.
          </p>
        </div>

        <div style={{
          background: "white",
          padding: "30px",
          borderRadius: "18px",
          boxShadow: "0 5px 25px rgba(70,40,120,0.08)"
        }}>
          <label style={{
            display: "block",
            color: "#302044",
            fontWeight: "bold",
            marginBottom: "10px"
          }}>
            Enter Your Budget
          </label>

          <div style={{
            display: "flex",
            alignItems: "center",
            border: "1px solid #ddd",
            borderRadius: "10px",
            padding: "0 14px",
            marginBottom: "22px"
          }}>
            <IndianRupee color="#762bd1" size={20} />

            <input
              type="number"
              min="1"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Example: 25000"
              style={{
                width: "100%",
                padding: "15px",
                border: "none",
                outline: "none",
                fontSize: "16px"
              }}
            />
          </div>

          <label style={{
            display: "block",
            color: "#302044",
            fontWeight: "bold",
            marginBottom: "10px"
          }}>
            Select Category
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              width: "100%",
              padding: "14px",
              border: "1px solid #ddd",
              borderRadius: "10px",
              marginBottom: "25px",
              background: "white"
            }}
          >
            <option>All</option>
            <option>Mobiles</option>
            <option>Laptops</option>
            <option>Audio</option>
            <option>Wearables</option>
            <option>Accessories</option>
            <option>Smart Home</option>
          </select>

          <button
            onClick={findProducts}
            disabled={loading}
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
              opacity: loading ? 0.7 : 1
            }}
          >
            <Sparkles size={18} />
            {loading ? "Finding Best Products..." : "Find Best Products with AI"}
          </button>

          {error && (
            <p style={{ color: "#d32f2f", marginTop: "15px" }}>
              {error}
            </p>
          )}
        </div>

        {result && (
          <div style={{
            background: "white",
            padding: "25px",
            borderRadius: "16px",
            marginTop: "25px",
            border: "1px solid #e2d3ff",
            boxShadow: "0 5px 20px rgba(70,40,120,0.06)"
          }}>
            <h2 style={{ color: "#762bd1" }}>
              <Sparkles size={22} /> Your AI Recommendations
            </h2>

            <p style={{
              color: "#42364e",
              lineHeight: 1.8,
              whiteSpace: "pre-wrap"
            }}>
              {result}
            </p>
          </div>
        )}

        <div style={{
          textAlign: "center",
          marginTop: "30px",
          color: "#888"
        }}>
          <ShoppingBag size={22} color="#762bd1" />
          <p>Smart spending starts with NEXCART AI.</p>
        </div>

      </div>
    </div>
  );
}

export default BudgetLab;

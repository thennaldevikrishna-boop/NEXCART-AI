
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  ArrowLeft,
  ShoppingBag,
  Calendar,
  CreditCard,
  MapPin,
  RefreshCw
} from "lucide-react";

import api from "../services/api";

function Orders() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/orders");

      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load orders from MongoDB."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#fff",
      color: "#171725",
      padding: "40px 7%"
    }}>

      <button onClick={() => navigate("/")} style={backButton}>
        <ArrowLeft size={18} />
        Back to Home
      </button>

      <h1 style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        marginTop: "30px"
      }}>
        <Package size={32} color="#7545ee" />
        My Orders
      </h1>

      <p style={{ color: "#777" }}>
        Track and review your NEXCART AI purchases.
      </p>

      <button onClick={fetchOrders} style={refreshButton}>
        <RefreshCw size={16} /> Refresh Orders
      </button>

      {loading ? (
        <p>Loading orders from MongoDB...</p>
      ) : error ? (
        <div>
          <p style={{ color: "red" }}>{error}</p>
          <button onClick={fetchOrders}>Try Again</button>
        </div>
      ) : orders.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: "70px 20px"
        }}>
          <ShoppingBag size={65} color="#7545ee" />
          <h2>No Orders Yet</h2>
          <p style={{ color: "#777" }}>
            Your MongoDB orders will appear here.
          </p>
          <button
            onClick={() => navigate("/shop")}
            style={primaryButton}
          >
            Start Shopping
          </button>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order._id} style={cardStyle}>

            <div style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "12px"
            }}>
              <div>
                <h3>Order #{order._id?.slice(-8)}</h3>

                <p style={{ color: "#777" }}>
                  <Calendar size={15} />{" "}
                  {new Date(order.createdAt).toLocaleString("en-IN")}
                </p>
              </div>

              <span style={statusStyle}>
                {order.status}
              </span>
            </div>

            <hr />

            <h3>Products</h3>

            {(order.products || []).map((item, index) => (
              <div key={`${item.product}-${index}`} style={productStyle}>
                <img
                  src={item.image}
                  alt={item.name}
                  style={imageStyle}
                />

                <div>
                  <strong>{item.name}</strong>
                  <p>Quantity: {item.quantity}</p>
                  <p>
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}

            <hr />

            <p>
              <CreditCard size={17} /> Payment: {order.paymentMethod}
            </p>

            <p>
              <MapPin size={17} /> Delivery: {order.customer?.address}
            </p>

            <h2 style={{ color: "#7545ee" }}>
              Total: ₹{Number(order.total).toLocaleString("en-IN")}
            </h2>
          </div>
        ))
      )}
    </div>
  );
}

const backButton = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px 15px",
  background: "#f5f3fa",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const primaryButton = {
  padding: "13px 24px",
  background: "#7545ee",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const refreshButton = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px 15px",
  marginTop: "20px",
  cursor: "pointer"
};

const cardStyle = {
  marginTop: "25px",
  padding: "25px",
  border: "1px solid #eee",
  borderRadius: "14px",
  boxShadow: "0 4px 15px rgba(0,0,0,0.04)"
};

const productStyle = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
  padding: "12px 0"
};

const imageStyle = {
  width: "65px",
  height: "65px",
  objectFit: "contain",
  background: "#f8f7fb",
  borderRadius: "8px"
};

const statusStyle = {
  color: "#16834a",
  background: "#e8f7ee",
  padding: "8px 13px",
  borderRadius: "20px",
  height: "fit-content"
};

export default Orders;

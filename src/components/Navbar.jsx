
import { Link, useNavigate } from "react-router-dom";

import {
  Heart,
  ShoppingBag,
  User,
  LogOut,
  Sparkles,
  GitCompareArrows,
  Wallet,
  BadgePercent
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Navbar({ showHomeAnchors = false }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="navbar">
      <Link className="logo" to="/">
        NEXCART<span> AI</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>

        <Link to="/shop">Shop</Link>

        <Link to="/ai-assistant">
          <Sparkles size={16} />
          AI Assistant
        </Link>

        <Link to="/compare">
          <GitCompareArrows size={16} />
          Compare
        </Link>

        <Link to="/budget-lab">
          <Wallet size={16} />
          Budget Lab
        </Link>

        <Link to="/deal-intelligence">
          <BadgePercent size={16} />
          Deal Intelligence
        </Link>

        <Link to="/orders">My Orders</Link>

        <Link to="/wishlist">Wishlist</Link>

        {isAuthenticated && (
          <Link to="/profile">Profile</Link>
        )}

        {showHomeAnchors && (
          <>
            <a href="#features">Intelligence</a>
            <a href="#about">About</a>
          </>
        )}
      </div>

      <div className="nav-actions">
        <Link to="/wishlist" aria-label="Wishlist">
          <Heart />
        </Link>

        <Link to="/cart" aria-label="Shopping Cart">
          <ShoppingBag />
        </Link>

        {isAuthenticated ? (
          <div className="nav-auth-group">
            <Link
              to="/profile"
              className="login-btn nav-user-pill"
            >
              <User size={16} />
              <span>
                {user?.name?.split(" ")[0] || "Profile"}
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="logout-btn"
              title="Sign Out"
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <Link to="/login" className="login-btn">
            <User size={17} />
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;

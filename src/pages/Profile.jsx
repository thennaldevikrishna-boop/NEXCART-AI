import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Calendar,
  LogOut,
  Save,
  Package,
  Heart,
  ShoppingBag,
  Sparkles,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user, refreshProfile, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    refreshProfile()
      .then((freshUser) => {
        if (cancelled || !freshUser) return;
        setName(freshUser.name || "");
        setPhone(freshUser.phone || "");
        setAddress(freshUser.address || "");
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err.response?.data?.message ||
            "Unable to load latest profile data from server."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [refreshProfile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const data = await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim()
      });
      setSuccess(data.message || "Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const initials = (user?.name || "N")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : "Recently joined";

  return (
    <div className="app">
      <Navbar />

      <main className="profile-page">
        <div className="profile-header">
          <div className="profile-identity">
            <div className="profile-avatar">{initials}</div>
            <div>
              <span className="auth-badge">
                <Sparkles size={13} /> VERIFIED NEXCART MEMBER
              </span>
              <h1>{user?.name || "NEXCART Member"}</h1>
              <p className="profile-email">
                <Mail size={15} /> {user?.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="profile-logout-btn"
          >
            <LogOut size={17} /> Sign Out
          </button>
        </div>

        <div className="profile-grid">
          <section className="profile-card">
            <h2>Account Details</h2>
            <p className="profile-card-sub">
              Synced securely with your MongoDB Atlas profile.
            </p>

            {loadingProfile ? (
              <p className="profile-loading-note">
                Refreshing profile from MongoDB...
              </p>
            ) : (
              <form className="auth-form" onSubmit={handleSave}>
                <label className="auth-field">
                  <span>Full Name</span>
                  <div className="auth-input-wrap">
                    <User size={18} />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      minLength={2}
                      maxLength={80}
                      required
                    />
                  </div>
                </label>

                <label className="auth-field">
                  <span>Email Address (read-only)</span>
                  <div className="auth-input-wrap auth-input-disabled">
                    <Mail size={18} />
                    <input type="email" value={user?.email || ""} disabled />
                  </div>
                </label>

                <label className="auth-field">
                  <span>Phone Number</span>
                  <div className="auth-input-wrap">
                    <Phone size={18} />
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </label>

                <label className="auth-field">
                  <span>Default Delivery Address</span>
                  <div className="auth-input-wrap">
                    <MapPin size={18} />
                    <input
                      type="text"
                      placeholder="House / Street, City, PIN"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      maxLength={300}
                    />
                  </div>
                </label>

                {error && (
                  <div className="auth-alert auth-alert-error" role="alert">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div className="auth-alert auth-alert-success">
                    <CheckCircle2 size={17} />
                    <span>{success}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-submit-btn profile-save-btn"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving changes..." : "Save Profile"}
                </button>
              </form>
            )}
          </section>

          <aside className="profile-sidebar">
            <div className="profile-card">
              <h2>Session & Security</h2>

              <div className="profile-meta-list">
                <div className="profile-meta-item">
                  <ShieldCheck size={18} />
                  <div>
                    <strong>JWT Protected Session</strong>
                    <span>Authenticated via encrypted Bearer token</span>
                  </div>
                </div>

                <div className="profile-meta-item">
                  <Calendar size={18} />
                  <div>
                    <strong>Member Since</strong>
                    <span>{memberSince}</span>
                  </div>
                </div>

                <div className="profile-meta-item">
                  <User size={18} />
                  <div>
                    <strong>Account Role</strong>
                    <span className="profile-role-badge">
                      {user?.role || "customer"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-card">
              <h2>Quick Actions</h2>
              <div className="profile-quick-links">
                <Link to="/orders" className="profile-quick-link">
                  <Package size={18} /> My Orders
                </Link>
                <Link to="/wishlist" className="profile-quick-link">
                  <Heart size={18} /> Saved Wishlist
                </Link>
                <Link to="/cart" className="profile-quick-link">
                  <ShoppingBag size={18} /> Shopping Cart
                </Link>
                <Link to="/shop" className="profile-quick-link">
                  <Sparkles size={18} /> Explore NEXCART AI Shop
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Profile;

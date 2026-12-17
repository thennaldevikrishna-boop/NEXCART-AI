import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem("nexcart_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem("nexcart_user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("nexcart_token"));
  const [user, setUser] = useState(() => readStoredUser());
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem("nexcart_token"))
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem("nexcart_token");
    localStorage.removeItem("nexcart_user");
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem("nexcart_token", nextToken);
    localStorage.setItem("nexcart_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  // Verify stored JWT and restore fresh MongoDB user profile on page refresh
  useEffect(() => {
    const storedToken = localStorage.getItem("nexcart_token");
    if (!storedToken) return;

    let cancelled = false;

    api
      .get("/api/auth/profile")
      .then((res) => {
        if (cancelled) return;
        const freshUser = res.data.user;
        localStorage.setItem("nexcart_user", JSON.stringify(freshUser));
        setUser(freshUser);
        setToken(storedToken);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 401) {
          clearSession();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [clearSession]);

  const login = async (email, password) => {
    const response = await api.post("/api/auth/login", {
      email: email.trim(),
      password
    });

    persistSession(response.data.token, response.data.user);
    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await api.post("/api/auth/register", {
      name: name.trim(),
      email: email.trim(),
      password
    });

    return response.data;
  };

  const logout = async () => {
    try {
      if (localStorage.getItem("nexcart_token")) {
        await api.post("/api/auth/logout");
      }
    } catch {
      // Clear local session even if server is unreachable or token already expired
    } finally {
      clearSession();
    }
  };

  const refreshProfile = useCallback(async () => {
    const response = await api.get("/api/auth/profile");
    const freshUser = response.data.user;
    localStorage.setItem("nexcart_user", JSON.stringify(freshUser));
    setUser(freshUser);
    return freshUser;
  }, []);

  const updateProfile = async (profileData) => {
    const response = await api.put("/api/auth/profile", profileData);
    const updatedUser = response.data.user;
    localStorage.setItem("nexcart_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        authLoading,
        login,
        register,
        logout,
        refreshProfile,
        updateProfile,
        clearSession
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}

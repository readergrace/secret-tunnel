import { createContext, useContext, useState, useEffect } from "react";

const API = "https://fsa-jwt-practice.herokuapp.com";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [location, setLocation] = useState("GATE");
  const [error, setError] = useState(null);

  // Load token from sessionStorage on first load (extension)
  useEffect(() => {
    const saved = sessionStorage.getItem("token");
    if (saved) {
      setToken(saved);
      setLocation("TABLET");
    }
  }, []);

  // Keep sessionStorage in sync
  useEffect(() => {
    if (token) {
      sessionStorage.setItem("token", token);
    } else {
      sessionStorage.removeItem("token");
    }
  }, [token]);

  const signup = async (username) => {
    setError(null);
    try {
      const res = await fetch(`${API}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.message || "Signup failed");
      }
      setToken(data.token);
      setLocation("TABLET");
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const authenticate = async () => {
    setError(null);
    if (!token) {
      const msg = "No token available. Please sign up first.";
      setError(msg);
      throw new Error(msg);
    }
    try {
      const res = await fetch(`${API}/authenticate`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Authentication failed");
      }
      setLocation("TUNNEL");
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = { location, token, error, signup, authenticate };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw Error("useAuth must be used within an AuthProvider");
  return context;
}

/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import api from "../services/api.js";

export const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser && typeof parsedUser === "object") {
        return { token: storedToken, user: parsedUser };
      }
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  } catch {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }

  return { token: null, user: null };
}

export function AuthProvider({ children }) {
  const [initialAuth] = useState(readStoredAuth);
  const [user, setUser] = useState(initialAuth.user);
  const [token, setToken] = useState(initialAuth.token);
  const [loading] = useState(false);

  const login = async (email, password) => {
    try {
      const response = await api.post("/api/auth/login", { email, password });
      const { token: newToken, user: loggedInUser } = response.data || {};

      if (!newToken || !loggedInUser) {
        throw new Error(
          response.data?.message || "Could not reach the server. Please try again."
        );
      }

      localStorage.setItem("token", newToken);
      localStorage.setItem("user", JSON.stringify(loggedInUser));
      setToken(newToken);
      setUser(loggedInUser);

      return loggedInUser;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Could not reach the server. Please try again.";
      throw new Error(message, { cause: error });
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

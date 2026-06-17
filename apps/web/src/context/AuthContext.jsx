import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("mindcare_token") || "");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    async function bootstrap() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const result = await apiRequest("/auth/me", { token });
        setUser(result.user);
      } catch {
        localStorage.removeItem("mindcare_token");
        setToken("");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token && user),
      async login(email, password) {
        const result = await apiRequest("/auth/login", {
          method: "POST",
          body: { email, password },
        });
        localStorage.setItem("mindcare_token", result.token);
        setToken(result.token);
        setUser(result.user);
      },
      async signup(name, email, password) {
        const result = await apiRequest("/auth/signup", {
          method: "POST",
          body: { name, email, password },
        });
        localStorage.setItem("mindcare_token", result.token);
        setToken(result.token);
        setUser(result.user);
      },
      logout() {
        localStorage.removeItem("mindcare_token");
        setToken("");
        setUser(null);
      },
      setUser,
    }),
    [loading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

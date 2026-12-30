import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, clearAuthToken, getAuthToken, getRefreshToken, setAuthTokens } from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const hasToken = Boolean(getAuthToken() || getRefreshToken());
    const onAdminPath =
      typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
    if (!hasToken && !onAdminPath) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setAdmin(data.data?.admin || null);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
    const onExpired = () => setAdmin(null);
    window.addEventListener("portfolio:auth-expired", onExpired);
    return () => window.removeEventListener("portfolio:auth-expired", onExpired);
  }, [checkSession]);

  const login = async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);
    if (data.data?.accessToken || data.data?.refreshToken) {
      setAuthTokens(data.data.accessToken, data.data.refreshToken);
    }
    setAdmin(data.data?.admin || null);
    return data.data?.admin;
  };

  const logout = async () => {
    try {
      const rt = getRefreshToken();
      await api.post("/auth/logout", rt ? { refreshToken: rt } : {});
    } finally {
      clearAuthToken();
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        login,
        logout,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

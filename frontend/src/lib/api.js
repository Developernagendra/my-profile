import axios from "axios";

const normalizeApiUrl = (raw) => {
  const value = String(raw || "/api/v1").trim().replace(/\/+$/, "");
  if (!value) return "/api/v1";
  if (value.endsWith("/api/v1")) return value;
  return `${value}/api/v1`;
};

export const API_BASE_URL = normalizeApiUrl(import.meta.env.VITE_API_URL);

export const API_ORIGIN = API_BASE_URL.replace(/\/api\/v1$/, "");

/**
 * Resolves stored media URLs safely across local dev and split Vercel/Render production.
 * - Full https:// URLs (e.g. Cloudinary) are returned unchanged.
 * - /uploads/... paths are resolved against the Render backend origin so images never 404 on Vercel.
 * - Bundled /images/... paths remain relative to the Vercel frontend origin.
 */
export const resolveMediaUrl = (rawUrl) => {
  const url = String(rawUrl || "").trim();
  if (!url) return "";
  if (/^https?:\/\//i.test(url) || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/") && API_ORIGIN) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
};

const ACCESS_TOKEN_KEY = "portfolio_admin_access_token";
const REFRESH_TOKEN_KEY = "portfolio_admin_refresh_token";

export const getAuthToken = () => {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY) || "";
  } catch {
    return "";
  }
};

export const getRefreshToken = () => {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY) || "";
  } catch {
    return "";
  }
};

export const setAuthTokens = (accessToken, refreshToken) => {
  try {
    if (accessToken) localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    // ignore storage errors
  }
};

export const setAuthToken = (token) => {
  try {
    if (token) localStorage.setItem(ACCESS_TOKEN_KEY, token);
    else localStorage.removeItem(ACCESS_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

export const clearAuthToken = () => {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

// Attach Bearer token & let browser set exact multipart boundary for FormData
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (typeof FormData !== "undefined" && config.data instanceof FormData && config.headers) {
    delete config.headers["Content-Type"];
  }
  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve();
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || "";

    const isAuthRoute =
      url.includes("/auth/login") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout");

    // Only attempt refresh on 401 (never on 403 Forbidden from Cloudinary/role checks)
    if (status === 401 && !originalRequest?._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const storedRefresh = getRefreshToken();
        const refreshRes = await api.post(
          "/auth/refresh",
          storedRefresh ? { refreshToken: storedRefresh } : {}
        );
        const newToken = refreshRes.data?.data?.accessToken;
        if (newToken) setAuthToken(newToken);
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        clearAuthToken();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("portfolio:auth-expired"));
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  return (
    error?.response?.data?.message ||
    (Array.isArray(error?.response?.data?.errors) && error.response.data.errors[0]?.message) ||
    error?.message ||
    fallback
  );
};

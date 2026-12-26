import axios from "axios";
import { getBackendUrl } from "../../lib/backend";

/**
 * Axios instance for the optional Crypto-Care backend (auth, watchlist, subscriptions).
 * Configure the address with NEXT_PUBLIC_API_URL (defaults to http://localhost:8000).
 */
const instance = axios.create({
  baseURL: getBackendUrl(),
  withCredentials: false,
  timeout: 6000,
});

instance.interceptors.request.use(
  (config) => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("REACT_TOKEN_AUTH") : null;
      if (raw && !config.headers.Authorization) {
        let token = raw;
        try {
          token = JSON.parse(raw);
        } catch {
          /* keep raw token */
        }
        if (token) config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      /* ignore storage errors */
    }
    return config;
  },
  (err) => Promise.reject(err)
);

instance.interceptors.response.use(
  (response) => response,
  (err) => Promise.reject(err)
);

export default instance;

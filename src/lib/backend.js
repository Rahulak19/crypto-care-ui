import { getStoredToken } from "./token";

/**
 * Backend (auth / subscriptions) lives on a separate service (default: localhost:8000).
 * Override with NEXT_PUBLIC_API_URL when deploying.
 */
export function getBackendUrl() {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
}

/**
 * @param {string} path
 * @param {{ method?: string, body?: any, token?: string, timeout?: number }} [options]
 */
export async function backendRequest(path, { method = "GET", body, token, timeout = 4000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const authToken = token || getStoredToken();
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const url = `${getBackendUrl()}${path.startsWith("/") ? "" : "/"}${path}`;

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let payload = null;
    const text = await res.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!res.ok) {
      const message =
        payload?.message ||
        payload?.error ||
        (res.status === 401 ? "Invalid username or password." : `Request failed (${res.status}).`);
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }
    return payload;
  } catch (err) {
    if (err?.name === "AbortError") {
      const timeoutError = new Error("The server took too long to respond.");
      timeoutError.code = "TIMEOUT";
      throw timeoutError;
    }
    if (err instanceof TypeError) {
      const networkError = new Error("Unable to reach the server.");
      networkError.code = "NETWORK";
      throw networkError;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

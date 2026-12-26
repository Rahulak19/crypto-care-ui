/* Shared formatting helpers for token storage. Token is stored as a JSON string
   under the legacy key so existing sessions keep working. */

export const TOKEN_STORAGE_KEY = "REACT_TOKEN_AUTH";

function safeWindow() {
  return typeof window !== "undefined" ? window : null;
}

export function getStoredToken() {
  const win = safeWindow();
  if (!win) return null;
  try {
    const raw = win.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return null;
    // Tokens used to be stored via JSON.stringify(token). Support both formats.
    try {
      const parsed = JSON.parse(raw);
      return typeof parsed === "string" ? parsed : raw;
    } catch {
      return raw;
    }
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  const win = safeWindow();
  if (!win) return;
  try {
    win.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(token ?? ""));
    win.dispatchEvent(new Event("crypto-care:auth"));
  } catch {
    /* ignore quota / privacy mode errors */
  }
}

export function clearStoredToken() {
  const win = safeWindow();
  if (!win) return;
  try {
    win.localStorage.removeItem(TOKEN_STORAGE_KEY);
    win.dispatchEvent(new Event("crypto-care:auth"));
  } catch {
    /* ignore */
  }
}

export function isAuthenticated() {
  return Boolean(getStoredToken());
}

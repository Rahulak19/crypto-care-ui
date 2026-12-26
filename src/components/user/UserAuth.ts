import { backendRequest } from "../../lib/backend";
import { clearStoredToken } from "../../lib/token";

/**
 * Authentication is optional in Crypto-Care. When the backend is reachable these
 * functions talk to it; when it isn't, callers get a clear, human-readable error
 * and can still continue to the dashboard as a guest.
 */

export const createAccount = async (
  name: string,
  email: string,
  password: string,
  confirm_password: string,
  mobile_number: string
) => {
  return backendRequest("/user", {
    method: "POST",
    body: {
      name,
      email,
      password,
      confirm_password,
      mobile_number,
    },
    timeout: 6000,
  });
};

export const authenticate = async (username: string, password: string) => {
  const data = await backendRequest("/user/signIn", {
    method: "POST",
    body: { username, password },
    timeout: 6000,
  });

  const token = data?.token ?? data?.data?.token ?? data?.access_token;
  if (!token) {
    throw new Error(data?.message || "Login succeeded but no token was returned.");
  }

  let userInfo: any = null;
  try {
    userInfo = await backendRequest("/user/userInfo", { token, timeout: 4000 });
  } catch {
    // Some backends return the profile together with the login response.
    userInfo = data?.data ?? null;
  }

  return {
    ...(userInfo && typeof userInfo === "object" ? userInfo : {}),
    token,
  };
};

export const logout = async () => {
  try {
    await backendRequest("/user/signOut", { method: "POST", timeout: 1500 });
  } catch {
    /* logging out locally must always succeed */
  }
  clearStoredToken();
  if (typeof window !== "undefined") {
    window.location.replace("/login");
  }
};

export const addSubscribe = async (planId: any) => {
  return backendRequest("/subscription/subscribe", {
    method: "POST",
    body: { plan_id: planId },
    timeout: 6000,
  });
};

export const addWatchlist = async (coinId: any) => {
  return backendRequest("/watchlist/add", {
    method: "POST",
    body: { coin_uuid: coinId },
  });
};

export const removeWatchlist = async (coinId: any) => {
  return backendRequest("/watchlist/remove", {
    method: "POST",
    body: { coin_uuid: coinId },
  });
};

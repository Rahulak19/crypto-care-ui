"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "crypto_care_watchlist_v1";
const EVENT_NAME = "crypto-care:watchlist";

export const DEFAULT_WATCHLIST = ["bitcoin", "ethereum", "binancecoin"];

const listeners = new Set();
let snapshot = null;

function readFromStorage() {
  if (typeof window === "undefined") return DEFAULT_WATCHLIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_WATCHLIST;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_WATCHLIST;
    return parsed.filter((item) => typeof item === "string");
  } catch {
    return DEFAULT_WATCHLIST;
  }
}

function getSnapshot() {
  if (snapshot === null) snapshot = readFromStorage();
  return snapshot;
}

function getServerSnapshot() {
  return DEFAULT_WATCHLIST;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) {
      snapshot = readFromStorage();
      emit();
    }
  };
  const onCustom = () => {
    snapshot = readFromStorage();
    listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT_NAME, onCustom);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT_NAME, onCustom);
  };
}

function persist(next) {
  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function addToWatchlist(id) {
  if (!id) return;
  const current = getSnapshot();
  if (current.includes(id)) return;
  persist([...current, id]);
}

export function removeFromWatchlist(id) {
  const current = getSnapshot();
  if (!current.includes(id)) return;
  persist(current.filter((item) => item !== id));
}

export function toggleWatchlist(id) {
  if (getSnapshot().includes(id)) removeFromWatchlist(id);
  else addToWatchlist(id);
}

/** Returns the current list of watchlisted coin ids (persisted in localStorage). */
export function useWatchlist() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

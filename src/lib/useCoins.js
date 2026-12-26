"use client";

import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { GetAllCoins } from "../components/redux/actions/CoinAction";

/**
 * Ensures the market data is fetched exactly once, no matter how many components
 * use it. Provides normalised loading / error / retry helpers.
 */
export function useMarketData() {
  const dispatch = useDispatch();
  const coinState = useSelector((state) => state.coins);
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    if (!coinState?.available && !coinState?.loading) {
      requested.current = true;
      dispatch(GetAllCoins());
    }
  }, [coinState?.available, coinState?.loading, dispatch]);

  const retry = () => {
    requested.current = true;
    dispatch(GetAllCoins());
  };

  const loading =
    Boolean(coinState?.loading) || (!coinState?.available && !coinState?.error);

  return {
    coins: coinState?.data?.data?.coins || [],
    stats: coinState?.data?.data?.stats || null,
    loading,
    error: coinState?.error || null,
    available: Boolean(coinState?.available),
    retry,
  };
}

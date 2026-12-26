"use client";

import React from "react";
import { useSelector } from "react-redux";
import { StarOutlined } from "@ant-design/icons";
import CoinList from "./CoinList";
import { useWatchlist } from "../../../lib/watchlist";

/**
 * Coins saved in the personal watchlist (persisted in localStorage, so it works
 * with or without an account). Selecting a coin updates the details panel.
 */
const WatchlistCurrencies = ({ coinUuid, setCoinUuid }) => {
  const coinState = useSelector((state) => state.coins);
  const watchlist = useWatchlist();
  const allCoins = coinState?.data?.data?.coins || [];

  if (!coinState?.available) return null;

  const byUuid = new Map(allCoins.map((coin) => [coin.uuid, coin]));
  const coins = watchlist.map((id) => byUuid.get(id)).filter(Boolean);

  if (watchlist.length === 0) {
    return (
      <div className="watchlist-empty">
        <StarOutlined aria-hidden="true" />
        <p>Your watchlist is empty.</p>
        <span>Open any coin and press “Add to watchlist”.</span>
      </div>
    );
  }

  if (coins.length === 0) {
    return (
      <p className="coin-list__empty">
        Watchlisted coins are not in the current top 100 list.
      </p>
    );
  }

  return <CoinList coins={coins} activeUuid={coinUuid} onSelect={setCoinUuid} />;
};

export default WatchlistCurrencies;

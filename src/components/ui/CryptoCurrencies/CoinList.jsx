"use client";

import React from "react";
import { RiseOutlined, FallOutlined } from "@ant-design/icons";
import { formatPercent, formatPrice, isPositiveChange } from "../../../lib/format";

/**
 * Compact, accessible coin list used in the dashboard sidebar and watchlist.
 */
const CoinList = ({ coins = [], activeUuid, onSelect, showMarketMeta = true, emptyMessage }) => {
  if (!coins.length) {
    return <p className="coin-list__empty">{emptyMessage || "No coins to show."}</p>;
  }

  return (
    <ul className="coin-list">
      {coins.map((coin) => {
        const up = isPositiveChange(coin.change);
        const active = coin.uuid === activeUuid;
        return (
          <li key={coin.uuid}>
            <button
              type="button"
              className={`coin-row ${active ? "coin-row--active" : ""}`}
              onClick={() => onSelect?.(coin.uuid)}
              aria-pressed={active}
            >
              <span className="coin-row__identity">
                <img
                  className="coin-row__icon"
                  src={coin.iconUrl}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.style.visibility = "hidden";
                  }}
                />
                <span className="coin-row__text">
                  <span className="coin-row__name">{coin.name}</span>
                  <span className="coin-row__symbol">{coin.symbol}</span>
                </span>
              </span>
              {showMarketMeta ? (
                <span className="coin-row__meta">
                  <span className="coin-row__price">{formatPrice(coin.price)}</span>
                  <span className={`change-pill change-pill--sm ${up ? "change-pill--up" : "change-pill--down"}`}>
                    {up ? <RiseOutlined /> : <FallOutlined />}
                    {formatPercent(coin.change)}
                  </span>
                </span>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

export default CoinList;

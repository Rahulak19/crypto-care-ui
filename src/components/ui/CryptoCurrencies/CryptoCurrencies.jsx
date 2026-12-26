"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Input, Select } from "antd";
import {
  SearchOutlined,
  StockOutlined,
  RiseOutlined,
  FallOutlined,
  StarFilled,
  StarOutlined,
} from "@ant-design/icons";
import PageHeader from "../common/PageHeader";
import { CardsSkeleton, EmptyState, ErrorState } from "../common/States";
import { useMarketData } from "../../../lib/useCoins";
import { toggleWatchlist, useWatchlist } from "../../../lib/watchlist";
import {
  formatCompactUsd,
  formatPercent,
  formatPrice,
  isPositiveChange,
} from "../../../lib/format";

const PAGE_SIZE = 24;

const SORT_OPTIONS = [
  { value: "marketCap", label: "Market cap" },
  { value: "price", label: "Price" },
  { value: "change", label: "24h change" },
  { value: "name", label: "Name (A–Z)" },
];

const toNum = (value) => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
};

const CryptoCurrencies = () => {
  const { coins, loading, error, available, retry } = useMarketData();
  const watchlist = useWatchlist();
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("marketCap");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? coins.filter(
          (c) => c.name?.toLowerCase().includes(q) || c.symbol?.toLowerCase().includes(q)
        )
      : coins.slice();

    list.sort((a, b) => {
      if (sortBy === "price") return toNum(b.price) - toNum(a.price);
      if (sortBy === "change") return toNum(b.change) - toNum(a.change);
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      return (a.rank ?? Number.MAX_SAFE_INTEGER) - (b.rank ?? Number.MAX_SAFE_INTEGER);
    });
    return list;
  }, [coins, query, sortBy]);

  const visible = filtered.slice(0, visibleCount);

  return (
    <div className="page-container">
      <PageHeader
        icon={<StockOutlined />}
        title="Cryptocurrency Markets"
        subtitle="Live prices and market caps for the top 100 coins, refreshed every minute."
      />

      {loading && !available ? (
        <CardsSkeleton count={8} />
      ) : error && !available ? (
        <ErrorState title="Market data unavailable" message={error} onRetry={retry} />
      ) : (
        <>
          <div className="toolbar">
            <Input
              className="toolbar__search"
              size="large"
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search by name or symbol"
              aria-label="Search cryptocurrencies"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            />
            <div className="toolbar__group">
              <span className="toolbar__label" aria-hidden="true">
                Sort by
              </span>
              <Select
                size="large"
                value={sortBy}
                onChange={setSortBy}
                options={SORT_OPTIONS}
                aria-label="Sort cryptocurrencies"
                style={{ minWidth: 170 }}
                popupClassName="dark-dropdown"
              />
            </div>
          </div>

          <p className="toolbar__count" aria-live="polite">
            Showing {visible.length} of {filtered.length} coins
          </p>

          {visible.length === 0 ? (
            <EmptyState
              icon={<SearchOutlined />}
              title="No coins match your search"
              message="Try a different name or symbol."
              action={
                <button type="button" className="btn-secondary" onClick={() => setQuery("")}>
                  Clear search
                </button>
              }
            />
          ) : (
            <>
              <div className="market-grid">
                {visible.map((coin) => {
                  const up = isPositiveChange(coin.change);
                  const saved = watchlist.includes(coin.uuid);
                  return (
                    <article className="market-card" key={coin.uuid}>
                      <Link
                        href={`/crypto/${encodeURIComponent(coin.uuid)}`}
                        className="market-card__link"
                        aria-label={`View ${coin.name} details`}
                      >
                        <div className="market-card__top">
                          <img
                            className="market-card__icon"
                            src={coin.iconUrl}
                            alt=""
                            width={40}
                            height={40}
                            loading="lazy"
                            decoding="async"
                            onError={(event) => {
                              event.currentTarget.style.visibility = "hidden";
                            }}
                          />
                          <div className="market-card__identity">
                            <span className="market-card__name">{coin.name}</span>
                            <span className="market-card__symbol">
                              {coin.symbol}
                              {coin.rank ? ` · #${coin.rank}` : ""}
                            </span>
                          </div>
                        </div>

                        <div className="market-card__price-row">
                          <span className="market-card__price">{formatPrice(coin.price)}</span>
                          <span
                            className={`change-pill ${
                              up ? "change-pill--up" : "change-pill--down"
                            }`}
                          >
                            {up ? <RiseOutlined /> : <FallOutlined />}
                            {formatPercent(coin.change)}
                          </span>
                        </div>

                        <div className="market-card__meta">
                          <div>
                            <span className="market-card__meta-label">Market cap</span>
                            <span className="market-card__meta-value">
                              {formatCompactUsd(coin.marketCap)}
                            </span>
                          </div>
                          <div>
                            <span className="market-card__meta-label">24h volume</span>
                            <span className="market-card__meta-value">
                              {formatCompactUsd(coin["24hVolume"])}
                            </span>
                          </div>
                        </div>
                      </Link>

                      <button
                        type="button"
                        className={`market-card__star ${saved ? "market-card__star--active" : ""}`}
                        onClick={() => toggleWatchlist(coin.uuid)}
                        aria-pressed={saved}
                        aria-label={
                          saved
                            ? `Remove ${coin.name} from watchlist`
                            : `Add ${coin.name} to watchlist`
                        }
                        title={saved ? "Remove from watchlist" : "Add to watchlist"}
                      >
                        {saved ? <StarFilled /> : <StarOutlined />}
                      </button>
                    </article>
                  );
                })}
              </div>

              {visibleCount < filtered.length ? (
                <div className="load-more">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    Show more coins ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default CryptoCurrencies;

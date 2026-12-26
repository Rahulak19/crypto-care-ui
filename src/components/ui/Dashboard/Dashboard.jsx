"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useSelector } from "react-redux";
import Home from "../Home/Home";
import { formatCompactUsd, formatNumber } from "../../../lib/format";

const ThreeBackground = dynamic(() => import("../ThreeBackground/ThreeBackground"), {
  ssr: false,
  loading: () => null,
});

const Dashboard = () => {
  const coinState = useSelector((state) => state.coins);
  const stats = coinState?.data?.data?.stats || null;
  const loading = Boolean(coinState?.loading);
  const available = Boolean(coinState?.available);

  const statCards = [
    {
      label: "Total market cap",
      value: stats ? formatCompactUsd(stats.totalMarketCap) : null,
    },
    {
      label: "24h trading volume",
      value: stats ? formatCompactUsd(stats.total24hVolume) : null,
    },
    {
      label: "BTC dominance",
      value:
        stats && stats.btcDominance != null
          ? `${Number(stats.btcDominance).toFixed(1)}%`
          : stats
            ? "—"
            : null,
    },
    {
      label: "Active currencies",
      value: stats ? formatNumber(stats.totalCoins, 0) : null,
    },
  ];

  return (
    <>
      <section className="dashboard-hero" aria-labelledby="dashboard-hero-title">
        <ThreeBackground />
        <div className="dashboard-hero__content">
          <span className="dashboard-hero__eyebrow">Live market overview</span>
          <h1 id="dashboard-hero-title" className="dashboard-hero__title">
            Market Dashboard
          </h1>
          <p className="dashboard-hero__subtitle">
            Real-time prices, charts and analytics for the world&apos;s leading cryptocurrencies —
            no account required.
          </p>

          <div className="dashboard-hero__stats">
            {statCards.map((card) => (
              <div className="stat-card" key={card.label}>
                <span className="stat-card__label">{card.label}</span>
                {card.value != null ? (
                  <span className="stat-card__value">{card.value}</span>
                ) : loading || !available ? (
                  <span className="skeleton stat-card__skeleton" aria-hidden="true" />
                ) : (
                  <span className="stat-card__value">—</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Home />
    </>
  );
};

export default Dashboard;

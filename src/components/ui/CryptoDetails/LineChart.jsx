"use client";

import React, { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { ReloadOutlined } from "@ant-design/icons";
import {
  formatPercent,
  formatPrice,
  isPositiveChange,
  toNumber,
} from "../../../lib/format";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

/** Compact price label for the Y axis (handles sub-cent coins too). */
function formatAxisTick(value) {
  const n = toNumber(value);
  if (n === null) return "";
  const abs = Math.abs(n);
  if (abs === 0) return "$0";
  if (abs >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (abs >= 1) return `$${n.toFixed(2)}`;
  if (abs >= 0.01) return `$${n.toFixed(4)}`;
  return `$${n.toPrecision(3)}`;
}

function formatAxisLabel(timestampSeconds, timeframe) {
  const date = new Date(timestampSeconds * 1000);
  if (Number.isNaN(date.getTime())) return "";
  if (timeframe === "24h") {
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  if (timeframe === "1y") {
    return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatFullDate(timestampSeconds) {
  const date = new Date(timestampSeconds * 1000);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const TIMEFRAME_LABELS = {
  "24h": "24H",
  "7d": "7D",
  "30d": "30D",
  "3m": "3M",
  "1y": "1Y",
};

/**
 * Price history line chart. Chart.js is loaded on the client only (the parent
 * imports this module via next/dynamic with ssr:false).
 */
const LineChart = ({
  history = [],
  change,
  timeframe = "7d",
  currentPrice,
  loading = false,
  error = null,
  onRetry,
}) => {
  const hasHistory = Array.isArray(history) && history.length > 0;
  const changeNumber = toNumber(change);
  const changeUp = changeNumber !== null && changeNumber >= 0;

  const series = useMemo(() => {
    if (!hasHistory) return { labels: [], values: [], timestamps: [] };
    const labels = [];
    const values = [];
    const timestamps = [];
    for (let i = 0; i < history.length; i += 1) {
      const point = history[i];
      const price = toNumber(point?.price);
      const ts = toNumber(point?.timestamp);
      if (price === null || ts === null) continue;
      timestamps.push(ts);
      labels.push(formatAxisLabel(ts, timeframe));
      values.push(price);
    }
    return { labels, values, timestamps };
  }, [history, hasHistory, timeframe]);

  const data = useMemo(() => {
    const up = isPositiveChange(changeNumber);
    const lineColor = changeNumber === null ? "#6c63ff" : up ? "#00d4aa" : "#ff4d6d";
    const fillColor =
      changeNumber === null
        ? "rgba(108, 99, 255, 0.12)"
        : up
          ? "rgba(0, 212, 170, 0.12)"
          : "rgba(255, 77, 109, 0.12)";

    return {
      labels: series.labels,
      datasets: [
        {
          label: "Price (USD)",
          data: series.values,
          fill: true,
          backgroundColor: fillColor,
          borderColor: lineColor,
          borderWidth: 2,
          pointBackgroundColor: lineColor,
          pointBorderColor: "rgba(10, 11, 15, 0.9)",
          pointRadius: series.values.length > 90 ? 0 : 3,
          pointHoverRadius: 6,
          pointHitRadius: 12,
          tension: 0.35,
          spanGaps: true,
        },
      ],
    };
  }, [series, changeNumber]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#1a1d27",
          titleColor: "#8b92a5",
          bodyColor: "#ffffff",
          borderColor: "rgba(108, 99, 255, 0.3)",
          borderWidth: 1,
          padding: 12,
          displayColors: false,
          callbacks: {
            title: (items) => {
              const index = items[0]?.dataIndex;
              const ts = index != null ? series.timestamps[index] : null;
              return ts != null ? formatFullDate(ts) : "";
            },
            label: (context) => `Price: ${formatPrice(context.parsed.y)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: "rgba(255, 255, 255, 0.04)", drawBorder: false },
          ticks: {
            color: "#6b7387",
            font: { size: 11 },
            maxTicksLimit: 7,
            maxRotation: 0,
            autoSkip: true,
          },
        },
        y: {
          beginAtZero: false,
          position: "right",
          grid: { color: "rgba(255, 255, 255, 0.04)", drawBorder: false },
          ticks: {
            color: "#6b7387",
            font: { size: 11 },
            maxTicksLimit: 6,
            callback: (value) => formatAxisTick(value),
          },
        },
      },
    }),
    [series.timestamps]
  );

  return (
    <div className="chart-body" aria-busy={loading}>
      <div className="chart-meta">
        <div className="chart-meta__item">
          <span className="chart-meta__label">Current price</span>
          <strong className="chart-meta__value">{formatPrice(currentPrice)}</strong>
        </div>
        <div className="chart-meta__item">
          <span className="chart-meta__label">
            {TIMEFRAME_LABELS[timeframe] || timeframe} change
          </span>
          <strong
            className={`chart-meta__value ${
              changeNumber === null ? "" : changeUp ? "text-up" : "text-down"
            }`}
          >
            {changeNumber === null ? "—" : formatPercent(changeNumber)}
          </strong>
        </div>
      </div>

      <div className="chart-stage">
        {error && !hasHistory ? (
          <div className="chart-message" role="alert">
            <p className="chart-message__title">Price history unavailable</p>
            <p className="chart-message__text">{error}</p>
            {onRetry ? (
              <button type="button" className="btn-secondary" onClick={onRetry}>
                <ReloadOutlined /> Try again
              </button>
            ) : null}
          </div>
        ) : !hasHistory && !loading ? (
          <div className="chart-message">
            <p className="chart-message__title">No price history for this range</p>
            <p className="chart-message__text">
              Try selecting a different timeframe.
            </p>
          </div>
        ) : (
          <>
            <div className="chart-canvas" aria-hidden={loading || !hasHistory}>
              {hasHistory ? <Line data={data} options={options} /> : null}
            </div>
            {loading ? (
              <div className="chart-overlay" role="status" aria-live="polite">
                <span className="spinner" aria-hidden="true" />
                <span>Loading price history…</span>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};

export default LineChart;

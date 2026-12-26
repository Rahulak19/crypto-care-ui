"use client";

import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { Select } from "antd";
import {
  ArrowLeftOutlined,
  PlusOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import {
  GetIndividualCoinDetails,
  GetIndividualCoinDetailsThree,
  GetIndividualCoinDetailsTwo,
} from "../../redux/actions/IndividualCoinAction";
import PageHeader from "../common/PageHeader";
import {
  formatCompactUsd,
  formatNumber,
  formatPercent,
  formatPrice,
  isPositiveChange,
  toNumber,
} from "../../../lib/format";

/**
 * Coin ids are CoinGecko ids (the format used throughout the app).
 * The list is intentionally focused on well-known, liquid assets.
 */
const COIN_OPTIONS = [
  { value: "bitcoin", label: "Bitcoin (BTC)" },
  { value: "ethereum", label: "Ethereum (ETH)" },
  { value: "tether", label: "Tether (USDT)" },
  { value: "usd-coin", label: "USD Coin (USDC)" },
  { value: "binancecoin", label: "BNB (BNB)" },
  { value: "ripple", label: "XRP (XRP)" },
  { value: "solana", label: "Solana (SOL)" },
  { value: "cardano", label: "Cardano (ADA)" },
  { value: "dogecoin", label: "Dogecoin (DOGE)" },
  { value: "tron", label: "TRON (TRX)" },
  { value: "chainlink", label: "Chainlink (LINK)" },
  { value: "polkadot", label: "Polkadot (DOT)" },
  { value: "litecoin", label: "Litecoin (LTC)" },
  { value: "shiba-inu", label: "Shiba Inu (SHIB)" },
  { value: "avalanche-2", label: "Avalanche (AVAX)" },
  { value: "dai", label: "Dai (DAI)" },
  { value: "bitcoin-cash", label: "Bitcoin Cash (BCH)" },
  { value: "stellar", label: "Stellar (XLM)" },
  { value: "monero", label: "Monero (XMR)" },
  { value: "uniswap", label: "Uniswap (UNI)" },
];

const DEFAULTS = ["bitcoin", "ethereum", "solana"];

const renderCell = (content, loading) => {
  if (loading) {
    return (
      <span className="compare-loading" aria-label="Loading">
        …
      </span>
    );
  }
  if (content === null || content === undefined || content === "") {
    return <span className="compare-empty">—</span>;
  }
  return content;
};

const StatRow = ({ label, cells }) => (
  <div className="compare-row">
    <div className="compare-cell compare-cell--label">{label}</div>
    {cells.map((cell, index) => (
      <div className="compare-cell" key={index}>
        {cell}
      </div>
    ))}
  </div>
);

const CoinSelector = ({ value, onChange, coin, loading, label }) => (
  <div className="compare-selector">
    <div className="compare-selector__icon-wrap">
      {coin?.iconUrl ? (
        <img
          className="compare-selector__icon"
          src={coin.iconUrl}
          alt=""
          width={36}
          height={36}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.visibility = "hidden";
          }}
        />
      ) : (
        <span className="compare-selector__icon compare-selector__icon--empty" aria-hidden="true">
          {loading ? <span className="spinner spinner--sm" /> : <PlusOutlined />}
        </span>
      )}
    </div>
    <Select
      showSearch
      allowClear
      size="large"
      value={value || undefined}
      placeholder={label}
      options={COIN_OPTIONS}
      optionFilterProp="label"
      onChange={onChange}
      aria-label={label}
      className="compare-selector__select"
      popupClassName="dark-dropdown"
      listHeight={260}
    />
  </div>
);

const CoinCompare = () => {
  const dispatch = useDispatch();

  const [compareItemOne, setCompareItemOne] = React.useState(DEFAULTS[0]);
  const [compareItemTwo, setCompareItemTwo] = React.useState(DEFAULTS[1]);
  const [compareItemThree, setCompareItemThree] = React.useState(DEFAULTS[2]);

  useEffect(() => {
    if (compareItemOne) dispatch(GetIndividualCoinDetails(compareItemOne));
  }, [compareItemOne, dispatch]);

  useEffect(() => {
    if (compareItemTwo) dispatch(GetIndividualCoinDetailsTwo(compareItemTwo));
  }, [compareItemTwo, dispatch]);

  useEffect(() => {
    if (compareItemThree) dispatch(GetIndividualCoinDetailsThree(compareItemThree));
  }, [compareItemThree, dispatch]);

  const stateOne = useSelector((state) => state.getCoinDetails);
  const stateTwo = useSelector((state) => state.getCoinDetailsTwo);
  const stateThree = useSelector((state) => state.getCoinDetailsThree);

  const resolve = (state, coinId) => {
    const coin = state?.data?.data?.coin;
    if (!coinId) return { coin: null, loading: false, error: null };
    if (coin && coin.uuid === coinId) {
      return { coin, loading: false, error: null };
    }
    const error = state?.error || null;
    return { coin: null, loading: !error, error };
  };

  const col1 = resolve(stateOne, compareItemOne);
  const col2 = resolve(stateTwo, compareItemTwo);
  const col3 = resolve(stateThree, compareItemThree);
  const columns = [col1, col2, col3];
  const selectors = [
    { value: compareItemOne, set: setCompareItemOne, label: "Select coin 1" },
    { value: compareItemTwo, set: setCompareItemTwo, label: "Select coin 2" },
    { value: compareItemThree, set: setCompareItemThree, label: "Select coin 3" },
  ];

  const errors = columns
    .map((column, index) =>
      column.error
        ? `Couldn't load details for ${COIN_OPTIONS.find((o) => o.value === selectors[index].value)?.label || "the selected coin"}: ${column.error}`
        : null
    )
    .filter(Boolean);

  const changeCell = (coin, loading) => {
    if (!coin) return renderCell(null, loading);
    const change = toNumber(coin.change24h);
    if (change === null) return <span className="compare-empty">—</span>;
    const up = isPositiveChange(change);
    return (
      <span className={`change-pill change-pill--sm ${up ? "change-pill--up" : "change-pill--down"}`}>
        {formatPercent(change)}
      </span>
    );
  };

  const row = (label, pick) => ({
    label,
    cells: columns.map((column) =>
      renderCell(
        column.coin ? pick(column.coin) : null,
        column.loading
      )
    ),
  });

  const valueRows = [
    row("Rank", (c) => (c.rank != null ? `#${c.rank}` : null)),
    row("Price (USD)", (c) => (c.price != null ? formatPrice(c.price) : null)),
    { label: "24h Change", cells: columns.map((column) => changeCell(column.coin, column.loading)) },
    row("Market Cap", (c) => (c.marketCap != null ? formatCompactUsd(c.marketCap) : null)),
    row("24h Volume", (c) => (c["24hVolume"] != null ? formatCompactUsd(c["24hVolume"]) : null)),
    row("All-Time High", (c) => (c.allTimeHigh?.price != null ? formatPrice(c.allTimeHigh.price) : null)),
  ];

  const infoRows = [
    row("Circulating Supply", (c) =>
      c.circulatingSupply != null ? formatNumber(c.circulatingSupply, 0) : null
    ),
    row("Total Supply", (c) => (c.totalSupply != null ? formatNumber(c.totalSupply, 0) : null)),
    row("Max Supply", (c) => (c.maxSupply != null ? formatNumber(c.maxSupply, 0) : "No cap")),
    row("Fully Diluted Valuation", (c) =>
      c.fullyDilutedValuation != null ? formatCompactUsd(c.fullyDilutedValuation) : null
    ),
    row("Hashing Algorithm", (c) => c.hashingAlgorithm || null),
    row("24h High", (c) => (c.high24h != null ? formatPrice(c.high24h) : null)),
    row("24h Low", (c) => (c.low24h != null ? formatPrice(c.low24h) : null)),
  ];

  return (
    <div className="page-container">
      <Link href="/dashboard" className="back-link">
        <ArrowLeftOutlined /> Back to dashboard
      </Link>

      <PageHeader
        icon={<SwapOutlined />}
        title="Coin Comparison"
        subtitle="Compare price, market cap, supply and trading activity side by side."
      />

      {errors.length ? (
        <div className="inline-alert" role="alert">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      ) : null}

      <section className="compare-card" aria-label="Coin comparison table">
        <div className="compare-scroll">
          <div className="compare-grid">
            <div className="compare-row compare-row--head">
              <div className="compare-cell compare-cell--label">
                <span className="compare-heading">Coin</span>
                <span className="compare-heading__hint">Select up to 3 assets</span>
              </div>
              {selectors.map((selector, index) => (
                <CoinSelector
                  key={index}
                  value={selector.value}
                  onChange={(value) => selector.set(value || "")}
                  coin={columns[index].coin}
                  loading={columns[index].loading}
                  label={selector.label}
                />
              ))}
            </div>

            <div className="compare-group-title">Value statistics</div>
            {valueRows.map((item) => (
              <StatRow key={item.label} label={item.label} cells={item.cells} />
            ))}

            <div className="compare-group-title">Supply &amp; other info</div>
            {infoRows.map((item) => (
              <StatRow key={item.label} label={item.label} cells={item.cells} />
            ))}
          </div>
        </div>
      </section>

      <p className="table-hint">Swipe horizontally to see all coins on smaller screens.</p>
    </div>
  );
};

export default CoinCompare;

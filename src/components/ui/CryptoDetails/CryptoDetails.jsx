"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  MoneyCollectOutlined,
  DollarCircleOutlined,
  FundOutlined,
  ExclamationCircleOutlined,
  StopOutlined,
  TrophyOutlined,
  CheckOutlined,
  NumberOutlined,
  ThunderboltOutlined,
  SwapOutlined,
  ArrowLeftOutlined,
  GlobalOutlined,
  StarOutlined,
  StarFilled,
  LinkOutlined,
  ReadOutlined,
  RiseOutlined,
  FallOutlined,
  CheckCircleOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import { GetIndividualCoinDetails } from "../../redux/actions/IndividualCoinAction";
import { GetCryptoHistory } from "../../redux/actions/CryptoHistoryAction";
import { CoinDetailsSkeleton, ErrorState } from "../common/States";
import { toggleWatchlist, useWatchlist } from "../../../lib/watchlist";
import { TIME_FRAMES, DEFAULT_COIN_UUID } from "../../../lib/crypto";
import {
  formatCompactUsd,
  formatDate,
  formatNumber,
  formatPercent,
  formatPrice,
  isPositiveChange,
  toNumber,
} from "../../../lib/format";

const LineChart = dynamic(() => import("./LineChart"), {
  ssr: false,
  loading: () => (
    <div className="chart-stage chart-stage--placeholder" aria-hidden="true">
      <span className="skeleton skeleton--block" />
    </div>
  ),
});

const StatRow = ({ icon, label, value, hint }) => (
  <div className="stat-row">
    <span className="stat-row__icon" aria-hidden="true">
      {icon}
    </span>
    <div className="stat-row__text">
      <span className="stat-row__label">{label}</span>
      {hint ? <span className="stat-row__hint">{hint}</span> : null}
    </div>
    <span className="stat-row__value">{value === null || value === undefined || value === "" ? "—" : value}</span>
  </div>
);

const CoinDescription = ({ text }) => {
  const [expanded, setExpanded] = useState(false);
  const isLong = typeof text === "string" && text.length > 420;

  return (
    <div className="coin-about">
      <p className={`coin-about__text ${!expanded && isLong ? "coin-about__text--clamped" : ""}`}>
        {text}
      </p>
      {isLong ? (
        <button
          type="button"
          className="text-button"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      ) : null}
    </div>
  );
};

const CryptoDetails = ({ coinUuid = DEFAULT_COIN_UUID }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [timeperiod, setTimeperiod] = useState("7d");
  const watchlist = useWatchlist();

  const coinState = useSelector((state) => state.getCoinDetails);
  const historyState = useSelector((state) => state.getCryptoHistory);

  useEffect(() => {
    if (!coinUuid) return;
    dispatch(GetIndividualCoinDetails(coinUuid));
  }, [coinUuid, dispatch]);

  useEffect(() => {
    if (!coinUuid) return;
    dispatch(GetCryptoHistory(coinUuid, timeperiod));
  }, [coinUuid, timeperiod, dispatch]);

  const detail = coinState?.data?.data?.coin;
  // Guard against showing the previously selected coin while the next loads.
  const coin = detail && detail.uuid === coinUuid ? detail : null;
  const coinLoading = Boolean(coinState?.loading) || (!coin && !coinState?.error);
  const coinError = !coin ? coinState?.error : null;

  const historyPayload = historyState?.data?.data;
  const historyMatches =
    Boolean(historyPayload) &&
    historyPayload.coin === coinUuid &&
    historyPayload.timeframe === timeperiod;
  const history = historyMatches ? historyPayload : null;
  const historyError = history ? null : historyState?.error;
  const historyLoading =
    Boolean(historyState?.loading) || (!history && !historyError);

  const retryCoin = () => {
    if (coinUuid) dispatch(GetIndividualCoinDetails(coinUuid));
  };
  const retryHistory = () => {
    if (coinUuid) dispatch(GetCryptoHistory(coinUuid, timeperiod));
  };

  if (coinError && !coin) {
    return (
      <div className="page-container">
        <Link href="/cryptocurrencies" className="back-link">
          <ArrowLeftOutlined /> All markets
        </Link>
        <ErrorState
          title="Couldn't load coin details"
          message={coinError}
          onRetry={retryCoin}
          action={
            <button
              type="button"
              className="btn-ghost"
              onClick={() => router.push("/dashboard")}
            >
              Back to dashboard
            </button>
          }
        />
      </div>
    );
  }

  if (!coin) {
    return (
      <div className="page-container">
        <Link href="/cryptocurrencies" className="back-link">
          <ArrowLeftOutlined /> All markets
        </Link>
        <span className="sr-only" role="status">
          Loading {coinUuid} details…
        </span>
        <CoinDetailsSkeleton />
        {coinLoading ? null : (
          <ErrorState title="Coin unavailable" message="Try refreshing the page." onRetry={retryCoin} />
        )}
      </div>
    );
  }

  const price = coin.price;
  const change24h = toNumber(coin.change24h);
  const changeUp = isPositiveChange(change24h);
  const saved = watchlist.includes(coin.uuid);
  const allTimeHigh = coin.allTimeHigh?.price;
  const athPercent = toNumber(coin.allTimeHigh?.changePercent);

  const valueStats = [
    {
      title: "Price",
      value: formatPrice(price),
      icon: <DollarCircleOutlined />,
      hint: "Current price in USD",
    },
    {
      title: "Market cap",
      value: formatCompactUsd(coin.marketCap),
      icon: <DollarCircleOutlined />,
      hint: "Total value of circulating supply",
    },
    {
      title: "24h trading volume",
      value: formatCompactUsd(coin["24hVolume"]),
      icon: <ThunderboltOutlined />,
      hint: "Volume traded in the last 24 hours",
    },
    {
      title: "24h price change",
      value: (
        <span className={change24h === null ? "" : changeUp ? "text-up" : "text-down"}>
          {formatPercent(change24h)}
        </span>
      ),
      icon: changeUp ? <RiseOutlined /> : <FallOutlined />,
      hint: "Change over the last 24 hours",
    },
    {
      title: "All-time high",
      value: formatPrice(allTimeHigh),
      icon: <TrophyOutlined />,
      hint:
        allTimeHigh != null && athPercent !== null
          ? `${formatPercent(athPercent)} from ATH`
          : "Highest price on record",
    },
    {
      title: "Market cap rank",
      value: coin.rank != null ? `#${coin.rank}` : "—",
      icon: <NumberOutlined />,
      hint: "Ranking by market capitalisation",
    },
  ];

  const infoStats = [
    {
      title: "Circulating supply",
      value: formatNumber(coin.circulatingSupply, 0),
      icon: <CheckCircleOutlined />,
      hint: "Coins publicly available",
    },
    {
      title: "Total supply",
      value: formatNumber(coin.totalSupply, 0),
      icon: <ExclamationCircleOutlined />,
      hint: "Coins in existence (mined or locked)",
    },
    {
      title: "Max supply",
      value: coin.maxSupply != null ? formatNumber(coin.maxSupply, 0) : "No cap",
      icon: <FundOutlined />,
      hint: "Maximum coins that can ever exist",
    },
    {
      title: "Fully diluted valuation",
      value: formatCompactUsd(coin.fullyDilutedValuation),
      icon: <MoneyCollectOutlined />,
      hint: "Market cap if max supply were circulating",
    },
    {
      title: "Supply verified",
      value: (
        <span className="stat-badge">
          {coin.supply?.confirmed ? (
            <>
              <CheckOutlined className="text-up" /> Verified
            </>
          ) : (
            <>
              <StopOutlined className="text-down" /> Unverified
            </>
          )}
        </span>
      ),
      icon: <ExclamationCircleOutlined />,
    },
    {
      title: "Hashing algorithm",
      value: coin.hashingAlgorithm || "—",
      icon: <NumberOutlined />,
    },
    {
      title: "Genesis date",
      value: coin.genesisDate ? formatDate(coin.genesisDate) : "—",
      icon: <CalendarOutlined />,
    },
  ];

  return (
    <div className="page-container coin-detail">
      <div className="coin-detail__topbar">
        <Link href="/cryptocurrencies" className="back-link">
          <ArrowLeftOutlined /> All markets
        </Link>
        <div className="coin-detail__actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => router.push("/compareCoin")}
          >
            <SwapOutlined /> Compare
          </button>
          <button
            type="button"
            className={saved ? "btn-outline-active" : "btn-primary"}
            onClick={() => toggleWatchlist(coin.uuid)}
            aria-pressed={saved}
          >
            {saved ? <StarFilled /> : <StarOutlined />}
            {saved ? "In watchlist · Remove" : "Add to watchlist"}
          </button>
        </div>
      </div>

      <header className="coin-hero">
        <div className="coin-hero__identity">
          <img
            className="coin-hero__icon"
            src={coin.iconUrl}
            alt=""
            width={64}
            height={64}
            onError={(event) => {
              event.currentTarget.style.visibility = "hidden";
            }}
          />
          <div className="coin-hero__text">
            <h1 className="coin-hero__name">
              {coin.name} <span className="coin-hero__symbol">{coin.symbol}</span>
            </h1>
            <div className="coin-hero__badges">
              {coin.rank != null ? (
                <span className="chip">Rank #{coin.rank}</span>
              ) : null}
              {coin.categories?.slice(0, 2).map((category) => (
                <span className="chip chip--muted" key={category}>
                  {category}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="coin-hero__price-wrap">
          <span className="coin-hero__price">{formatPrice(price)}</span>
          <span
            className={`change-pill ${changeUp ? "change-pill--up" : "change-pill--down"}`}
          >
            {changeUp ? <RiseOutlined /> : <FallOutlined />}
            {formatPercent(change24h)}
            <span className="change-pill__period">24h</span>
          </span>
        </div>
      </header>

      <section className="chart-card" aria-label={`${coin.name} price history`}>
        <div className="chart-card__toolbar">
          <div>
            <h2 className="chart-card__title">{coin.name} price chart</h2>
            <p className="chart-card__subtitle">Price history in USD</p>
          </div>
          <div className="timeframe-group" role="group" aria-label="Select timeframe">
            {TIME_FRAMES.map((frame) => {
              const active = timeperiod === frame.value;
              return (
                <button
                  key={frame.value}
                  type="button"
                  className={`timeframe-btn ${active ? "timeframe-btn--active" : ""}`}
                  aria-pressed={active}
                  onClick={() => setTimeperiod(frame.value)}
                >
                  {frame.label}
                </button>
              );
            })}
          </div>
        </div>

        <LineChart
          coinName={coin.name}
          currentPrice={price}
          history={history?.history || []}
          change={history?.change}
          timeframe={timeperiod}
          loading={historyLoading}
          error={historyError}
          onRetry={retryHistory}
        />
      </section>

      <div className="coin-stats-grid">
        <section className="panel">
          <h2 className="panel__title">{coin.name} value statistics</h2>
          <p className="panel__subtitle">
            Key market metrics for {coin.name}, including price, market cap and trading
            volume.
          </p>
          <div className="stat-list">
            {valueStats.map((stat) => (
              <StatRow
                key={stat.title}
                icon={stat.icon}
                label={stat.title}
                value={stat.value}
                hint={stat.hint}
              />
            ))}
          </div>
        </section>

        <section className="panel">
          <h2 className="panel__title">Supply &amp; other info</h2>
          <p className="panel__subtitle">
            Supply details and network information for {coin.name}.
          </p>
          <div className="stat-list">
            {infoStats.map((stat) => (
              <StatRow
                key={stat.title}
                icon={stat.icon}
                label={stat.title}
                value={stat.value}
                hint={stat.hint}
              />
            ))}
          </div>
        </section>
      </div>

      <div className="coin-about-grid">
        <section className="panel">
          <h2 className="panel__title">
            <ReadOutlined aria-hidden="true" /> What is {coin.name}?
          </h2>
          <CoinDescription key={coin.uuid} text={coin.description} />
          {coin.categories?.length ? (
            <div className="tag-row" aria-label="Categories">
              {coin.categories.map((category) => (
                <span className="tag" key={category}>
                  {category}
                </span>
              ))}
            </div>
          ) : null}
        </section>

        <section className="panel">
          <h2 className="panel__title">
            <LinkOutlined aria-hidden="true" /> {coin.name} links
          </h2>
          {coin.links?.length ? (
            <ul className="link-list">
              {coin.links.map((link) => (
                <li key={`${link.type}-${link.url}`}>
                  <a
                    className="link-item"
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="link-item__type">{link.type}</span>
                    <span className="link-item__name">{link.name}</span>
                    <GlobalOutlined aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No public links listed for this coin.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default CryptoDetails;

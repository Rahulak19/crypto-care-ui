"use client";

import React, { useState } from "react";
import {
  MinusOutlined,
  PlusOutlined,
  StarOutlined,
  StockOutlined,
} from "@ant-design/icons";
import CoinList from "../CryptoCurrencies/CoinList";
import WatchlistCurrencies from "../CryptoCurrencies/WatchlistCurrencies";
import CryptoDetails from "../CryptoDetails/CryptoDetails";
import { ErrorState, ListSkeleton } from "../common/States";
import { useMarketData } from "../../../lib/useCoins";
import { useWatchlist } from "../../../lib/watchlist";
import { DEFAULT_COIN_UUID } from "../../../lib/crypto";

const SIDEBAR_COIN_LIMIT = 15;

const SidebarSection = ({ id, title, icon, count, open, onToggle, children }) => (
  <section className="sidebar-section">
    <h2 className="sidebar-section__heading">
      <button
        type="button"
        className="sidebar-section__toggle"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={id}
      >
        <span className="sidebar-section__title">
          <span className="sidebar-section__icon" aria-hidden="true">
            {icon}
          </span>
          {title}
          {typeof count === "number" ? (
            <span className="sidebar-section__count">{count}</span>
          ) : null}
        </span>
        <span className="sidebar-section__chevron" aria-hidden="true">
          {open ? <MinusOutlined /> : <PlusOutlined />}
        </span>
      </button>
    </h2>
    {open ? (
      <div id={id} className="sidebar-section__body">
        {children}
      </div>
    ) : null}
  </section>
);

const Home = () => {
  const { coins, loading, error, available, retry } = useMarketData();
  const watchlist = useWatchlist();
  const [coinUuid, setCoinUuid] = useState(DEFAULT_COIN_UUID);
  const [openWatchlist, setOpenWatchlist] = useState(true);
  const [openCoins, setOpenCoins] = useState(true);

  const topCoins = coins.slice(0, SIDEBAR_COIN_LIMIT);

  const sidebarContent = (
    <>
      {loading && !available ? (
        <ListSkeleton rows={6} />
      ) : error && !available ? (
        <ErrorState compact title="Couldn't load coins" message={error} onRetry={retry} />
      ) : (
        <CoinList
          coins={topCoins}
          activeUuid={coinUuid}
          onSelect={setCoinUuid}
          emptyMessage="No coins available right now."
        />
      )}
    </>
  );

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar" aria-label="Coin navigation">
        <SidebarSection
          id="watchlist-panel"
          title="Watchlist"
          icon={<StarOutlined />}
          count={watchlist.length}
          open={openWatchlist}
          onToggle={() => setOpenWatchlist((open) => !open)}
        >
          {loading && !available ? (
            <ListSkeleton rows={3} />
          ) : error && !available ? (
            <p className="coin-list__empty">Watchlist will appear once market data loads.</p>
          ) : (
            <WatchlistCurrencies coinUuid={coinUuid} setCoinUuid={setCoinUuid} />
          )}
        </SidebarSection>

        <SidebarSection
          id="coins-panel"
          title="Cryptocurrencies"
          icon={<StockOutlined />}
          count={coins.length || undefined}
          open={openCoins}
          onToggle={() => setOpenCoins((open) => !open)}
        >
          {sidebarContent}
        </SidebarSection>
      </aside>

      <section className="dashboard-details" aria-label="Selected coin details">
        <CryptoDetails coinUuid={coinUuid} setCoinUuid={setCoinUuid} />
      </section>
    </div>
  );
};

export default Home;

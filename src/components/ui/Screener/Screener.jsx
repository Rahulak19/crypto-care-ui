"use client";

import React from "react";
import { StockOutlined } from "@ant-design/icons";
import ScreenerFilter from "./ScreenerFilter";
import ScreenerSearch from "./ScreenerSearch";
import ScreenerTable from "./ScreenerTable";

const Screener = ({
  coins = [],
  loading = false,
  filters = [],
  onRemoveFilter,
  search = "",
  onSearchChange,
}) => (
  <section className="screener-results panel" aria-label="Screener results">
    <header className="screener-results__head">
      <div>
        <h2 className="screener-results__title">
          <StockOutlined aria-hidden="true" /> Screener results
        </h2>
        <p className="screener-results__count" aria-live="polite">
          {loading
            ? "Loading market data…"
            : `${coins.length} coin${coins.length === 1 ? "" : "s"} ${
                coins.length === 1 ? "matches" : "match"
              } your query`}
        </p>
      </div>
      <div className="screener-results__search">
        <ScreenerSearch value={search} onChange={onSearchChange} />
      </div>
    </header>

    {filters.length > 0 ? (
      <ScreenerFilter filters={filters} onRemove={onRemoveFilter} label="Applied filters" />
    ) : null}

    <ScreenerTable coins={coins} loading={loading} />
  </section>
);

export default Screener;

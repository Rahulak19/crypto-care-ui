"use client";

import React, { useMemo, useRef, useState } from "react";
import { Input, Select } from "antd";
import {
  CaretRightOutlined,
  FilterOutlined,
  PlusCircleOutlined,
} from "@ant-design/icons";
import PageHeader from "../common/PageHeader";
import { CardsSkeleton, ErrorState } from "../common/States";
import Screener from "./Screener";
import ScreenerFilter from "./ScreenerFilter";
import {
  CATEGORY_OPTIONS,
  OPERATOR_OPTIONS,
  applyFilters,
  filtersSignature,
  parseFilterValue,
} from "./filterUtils";
import { useMarketData } from "../../../lib/useCoins";

let filterSequence = 0;
const nextFilterId = () => {
  filterSequence += 1;
  return `filter-${Date.now()}-${filterSequence}`;
};

const ScreenerForm = () => {
  const { coins, loading, error, available, retry } = useMarketData();

  const [category, setCategory] = useState("marketCap");
  const [operator, setOperator] = useState(">");
  const [value, setValue] = useState("");
  const [pending, setPending] = useState([]);
  const [applied, setApplied] = useState([]);
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const resultsRef = useRef(null);

  const addFilter = () => {
    if (!category || !operator) {
      setFormError("Choose a category and an operator.");
      return;
    }
    const parsed = parseFilterValue(value);
    if (parsed === null) {
      setFormError(
        "Enter a valid number. You can use K, M, B or T suffixes — for example 500B for market cap."
      );
      return;
    }
    if (category === "rank" && (!Number.isInteger(parsed) || parsed < 1)) {
      setFormError("Rank must be a whole number of 1 or more.");
      return;
    }
    setPending((items) => [...items, { id: nextFilterId(), category, operator, value: parsed }]);
    setValue("");
    setFormError("");
  };

  const removePending = (id) => setPending((items) => items.filter((item) => item.id !== id));
  const clearPending = () => {
    setPending([]);
    setFormError("");
  };

  const removeApplied = (id) => {
    setPending((items) => items.filter((item) => item.id !== id));
    setApplied((items) => items.filter((item) => item.id !== id));
  };

  const runQuery = () => {
    setFormError("");
    setApplied(pending.map((item) => ({ ...item })));
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  const hasUnappliedChanges = useMemo(
    () => filtersSignature(pending) !== filtersSignature(applied),
    [pending, applied]
  );

  const filteredCoins = useMemo(() => {
    const byFilters = applyFilters(coins, applied);
    const query = search.trim().toLowerCase();
    if (!query) return byFilters;
    return byFilters.filter(
      (coin) =>
        coin.name?.toLowerCase().includes(query) || coin.symbol?.toLowerCase().includes(query)
    );
  }, [coins, applied, search]);

  return (
    <div className="page-container screener-page">
      <PageHeader
        icon={<FilterOutlined />}
        title="Market Screener"
        subtitle="Build custom queries to filter the top 100 cryptocurrencies by live market data."
      />

      <section className="panel screener-builder" aria-label="Build a screener query">
        <div className="screener-builder__fields">
          <div className="field">
            <span className="field__label" id="screener-category-label">
              Category
            </span>
            <Select
              size="large"
              value={category}
              onChange={(val) => {
                setCategory(val);
                setFormError("");
              }}
              options={CATEGORY_OPTIONS}
              aria-labelledby="screener-category-label"
              popupClassName="dark-dropdown"
            />
          </div>

          <div className="field field--operator">
            <span className="field__label" id="screener-operator-label">
              Operator
            </span>
            <Select
              size="large"
              value={operator}
              onChange={(val) => {
                setOperator(val);
                setFormError("");
              }}
              options={OPERATOR_OPTIONS}
              aria-labelledby="screener-operator-label"
              popupClassName="dark-dropdown"
            />
          </div>

          <div className="field field--value">
            <span className="field__label" id="screener-value-label">
              Value
            </span>
            <Input
              size="large"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setFormError("");
              }}
              onPressEnter={addFilter}
              placeholder="e.g. 500B or 0.5"
              inputMode="decimal"
              aria-labelledby="screener-value-label"
            />
          </div>

          <button type="button" className="btn-secondary screener-builder__add" onClick={addFilter}>
            <PlusCircleOutlined /> Add filter
          </button>
        </div>

        {formError ? (
          <p className="form-error" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="screener-builder__footer">
          <div className="screener-builder__preview">
            {pending.length > 0 ? (
              <ScreenerFilter
                filters={pending}
                onRemove={removePending}
                onClear={clearPending}
                label="Query filters"
              />
            ) : (
              <div className="query-example">
                <span className="query-example__label">Example query</span>
                <span className="query-example__text">
                  Market cap <b>&lt;</b> $500B <i>AND</i> Price <b>&gt;</b> $100 <i>AND</i> Rank{" "}
                  <b>&le;</b> 50
                </span>
              </div>
            )}
          </div>

          <div className="screener-builder__actions">
            {hasUnappliedChanges ? (
              <span className="screener-builder__dirty" role="status">
                Unapplied changes
              </span>
            ) : null}
            <button type="button" className="btn-primary screener-builder__run" onClick={runQuery}>
              <CaretRightOutlined /> Run query
            </button>
          </div>
        </div>
      </section>

      <div ref={resultsRef}>
        {loading && !available ? (
          <CardsSkeleton count={4} />
        ) : error && !available ? (
          <ErrorState title="Market data unavailable" message={error} onRetry={retry} />
        ) : (
          <Screener
            coins={filteredCoins}
            loading={loading}
            filters={applied}
            onRemoveFilter={removeApplied}
            search={search}
            onSearchChange={setSearch}
          />
        )}
      </div>
    </div>
  );
};

export default ScreenerForm;

"use client";

import React from "react";
import { CloseOutlined, FilterOutlined } from "@ant-design/icons";
import { CATEGORY_LABELS, describeFilterValue } from "./filterUtils";

/**
 * Renders a list of screener filters as removable chips.
 * Used both for the pending query (builder) and the applied filters (results).
 */
const ScreenerFilter = ({
  filters = [],
  onRemove,
  onClear,
  label = "Active filters",
  className = "",
}) => {
  if (!Array.isArray(filters) || filters.length === 0) return null;

  return (
    <div className={`filter-bar ${className}`} role="group" aria-label={label}>
      <span className="filter-bar__label">
        <FilterOutlined aria-hidden="true" /> {label}
      </span>
      <ul className="filter-bar__list">
        {filters.map((filter) => {
          const categoryLabel = CATEGORY_LABELS[filter.category] || filter.category;
          const valueLabel = describeFilterValue(filter.category, filter.value);
          return (
            <li className="filter-chip filter-chip--query" key={filter.id}>
              <span className="filter-chip__category">{categoryLabel}</span>
              <span className="filter-chip__operator">{filter.operator}</span>
              <span className="filter-chip__value">{valueLabel}</span>
              {onRemove ? (
                <button
                  type="button"
                  className="filter-chip__remove"
                  onClick={() => onRemove(filter.id)}
                  aria-label={`Remove filter: ${categoryLabel} ${filter.operator} ${valueLabel}`}
                >
                  <CloseOutlined />
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      {onClear && filters.length > 1 ? (
        <button type="button" className="text-button filter-bar__clear" onClick={onClear}>
          Clear all
        </button>
      ) : null}
    </div>
  );
};

export default ScreenerFilter;

import { formatCompactUsd, formatPrice, toNumber } from "../../../lib/format";

export const CATEGORY_OPTIONS = [
  { value: "marketCap", label: "Market cap (USD)" },
  { value: "price", label: "Price (USD)" },
  { value: "change", label: "24h change (%)" },
  { value: "rank", label: "Market cap rank" },
];

export const OPERATOR_OPTIONS = [">", "<", "==", ">=", "<="].map((value) => ({
  value,
  label: value,
}));

export const CATEGORY_LABELS = CATEGORY_OPTIONS.reduce((acc, option) => {
  acc[option.value] = option.label;
  return acc;
}, {});

const FIELD_BY_CATEGORY = {
  marketCap: "marketCap",
  price: "price",
  change: "change",
  rank: "rank",
};

/**
 * Parses a user-entered filter value. Supports plain numbers as well as
 * shorthand suffixes (K / M / B / T), e.g. "500B" → 500000000000.
 */
export function parseFilterValue(input) {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  const raw = String(input ?? "")
    .trim()
    .toLowerCase()
    .replace(/,/g, "");
  if (!raw) return null;
  const match = raw.match(/^(-?\d+(?:\.\d+)?)\s*([kmbt])?$/);
  if (!match) return null;
  const base = parseFloat(match[1]);
  if (!Number.isFinite(base)) return null;
  const multipliers = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 };
  const multiplier = match[2] ? multipliers[match[2]] : 1;
  return base * multiplier;
}

export function describeFilterValue(category, value) {
  if (category === "marketCap") return formatCompactUsd(value);
  if (category === "price") return formatPrice(value);
  if (category === "change") return `${value}%`;
  if (category === "rank") return `#${value}`;
  return String(value);
}

/** Returns the coins that satisfy every filter (AND semantics). */
export function applyFilters(coins, filters) {
  if (!Array.isArray(coins)) return [];
  if (!Array.isArray(filters) || filters.length === 0) return coins;
  return coins.filter((coin) =>
    filters.every((filter) => {
      const field = FIELD_BY_CATEGORY[filter.category];
      const actual = toNumber(coin?.[field]);
      if (actual === null) return false;
      switch (filter.operator) {
        case ">":
          return actual > filter.value;
        case "<":
          return actual < filter.value;
        case "==":
          return actual === filter.value;
        case ">=":
          return actual >= filter.value;
        case "<=":
          return actual <= filter.value;
        default:
          return true;
      }
    })
  );
}

/** Stable signature used to detect unapplied changes between pending and applied filters. */
export function filtersSignature(filters) {
  return JSON.stringify(
    (filters || []).map(({ category, operator, value }) => ({ category, operator, value }))
  );
}

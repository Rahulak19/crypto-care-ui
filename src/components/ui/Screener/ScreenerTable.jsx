"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Table } from "antd";
import { RiseOutlined, FallOutlined } from "@ant-design/icons";
import {
  formatCompactUsd,
  formatPercent,
  formatPrice,
  isPositiveChange,
} from "../../../lib/format";

const CoinCell = ({ coin }) => (
  <span className="screener-coin">
    <img
      className="screener-coin__icon"
      src={coin.iconUrl}
      alt=""
      width={28}
      height={28}
      loading="lazy"
      decoding="async"
      onError={(event) => {
        event.currentTarget.style.visibility = "hidden";
      }}
    />
    <span className="screener-coin__text">
      <Link
        href={`/crypto/${encodeURIComponent(coin.uuid)}`}
        className="screener-coin__name"
        onClick={(event) => event.stopPropagation()}
      >
        {coin.name}
      </Link>
      <span className="screener-coin__symbol">{coin.symbol}</span>
    </span>
  </span>
);

const numeric = (value) => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : -Infinity;
};

const ScreenerTable = ({ coins = [], loading = false }) => {
  const router = useRouter();

  const columns = useMemo(
    () => [
      {
        title: "Coin",
        key: "coin",
        dataIndex: "name",
        render: (_, coin) => <CoinCell coin={coin} />,
        sorter: (a, b) => (a.name || "").localeCompare(b.name || ""),
      },
      {
        title: "Price",
        dataIndex: "price",
        key: "price",
        align: "right",
        render: (price) => <span className="table-number">{formatPrice(price)}</span>,
        sorter: (a, b) => numeric(a.price) - numeric(b.price),
      },
      {
        title: "24h change",
        dataIndex: "change",
        key: "change",
        align: "right",
        render: (change) => {
          const up = isPositiveChange(change);
          return (
            <span className={`change-pill change-pill--sm ${up ? "change-pill--up" : "change-pill--down"}`}>
              {up ? <RiseOutlined /> : <FallOutlined />}
              {formatPercent(change)}
            </span>
          );
        },
        sorter: (a, b) => numeric(a.change) - numeric(b.change),
      },
      {
        title: "Market cap",
        dataIndex: "marketCap",
        key: "marketCap",
        align: "right",
        render: (value) => <span className="table-number">{formatCompactUsd(value)}</span>,
        sorter: (a, b) => numeric(a.marketCap) - numeric(b.marketCap),
      },
      {
        title: "24h volume",
        dataIndex: "24hVolume",
        key: "24hVolume",
        align: "right",
        render: (value) => <span className="table-number">{formatCompactUsd(value)}</span>,
        sorter: (a, b) => numeric(a["24hVolume"]) - numeric(b["24hVolume"]),
      },
      {
        title: "Rank",
        dataIndex: "rank",
        key: "rank",
        align: "right",
        render: (rank) => (rank != null ? `#${rank}` : "—"),
        sorter: (a, b) => numeric(a.rank) - numeric(b.rank),
      },
    ],
    []
  );

  return (
    <Table
      className="screener-table"
      rowKey="uuid"
      dataSource={coins}
      columns={columns}
      loading={loading}
      size="middle"
      scroll={{ x: 860 }}
      pagination={{
        pageSize: 10,
        showSizeChanger: false,
        hideOnSinglePage: true,
        showTotal: (total) => `${total} coin${total === 1 ? "" : "s"}`,
      }}
      onRow={(record) => ({
        onClick: () => router.push(`/crypto/${encodeURIComponent(record.uuid)}`),
        style: { cursor: "pointer" },
      })}
      locale={{
        emptyText: (
          <div className="table-empty">
            No coins match the current query. Try loosening a filter or clearing your search.
          </div>
        ),
      }}
    />
  );
};

export default ScreenerTable;

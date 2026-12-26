"use client";

import React from "react";
import { Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const ScreenerSearch = ({
  value = "",
  onChange,
  placeholder = "Search by name or symbol",
}) => (
  <Input
    className="screener-search"
    size="large"
    allowClear
    prefix={<SearchOutlined />}
    placeholder={placeholder}
    aria-label="Search screener results"
    value={value}
    onChange={(event) => onChange?.(event.target.value)}
  />
);

export default ScreenerSearch;

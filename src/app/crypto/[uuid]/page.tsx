"use client";

import React from "react";
import { useParams } from "next/navigation";
import CryptoDetails from "../../../components/ui/CryptoDetails/CryptoDetails";
import { DEFAULT_COIN_UUID } from "../../../lib/crypto";

export default function CoinDetailsPage() {
  const params = useParams();
  const raw = Array.isArray(params?.uuid) ? params.uuid[0] : params?.uuid;
  let coinId = DEFAULT_COIN_UUID;
  if (raw) {
    try {
      coinId = decodeURIComponent(raw);
    } catch {
      coinId = raw;
    }
  }

  return <CryptoDetails key={coinId} coinUuid={coinId} />;
}

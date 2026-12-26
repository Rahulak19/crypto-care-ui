import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Market Screener",
  description: "Filter the top 100 cryptocurrencies by market cap, price, 24h change and rank.",
};

export default function ScreenerLayout({ children }: { children: ReactNode }) {
  return children;
}

import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Crypto Markets",
  description:
    "Browse live prices, 24h changes, market caps and trading volume for the top 100 cryptocurrencies.",
};

export default function CryptoCurrenciesLayout({ children }: { children: ReactNode }) {
  return children;
}

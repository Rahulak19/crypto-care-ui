import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Compare Coins",
  description: "Compare price, market cap, supply and trading activity for up to three coins side by side.",
};

export default function CompareLayout({ children }: { children: ReactNode }) {
  return children;
}

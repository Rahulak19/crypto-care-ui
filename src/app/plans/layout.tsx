import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Subscription Plans",
  description: "Optional Crypto·Care subscription plans. The dashboard, screener, news and watchlist stay free.",
};

export default function PlansLayout({ children }: { children: ReactNode }) {
  return children;
}

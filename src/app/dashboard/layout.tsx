import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Live crypto market overview with total market cap, 24h volume, BTC dominance and interactive price charts.",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return children;
}

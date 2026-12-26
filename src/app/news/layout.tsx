import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Crypto News",
  description: "The latest cryptocurrency headlines and market updates from leading publishers.",
};

export default function NewsLayout({ children }: { children: ReactNode }) {
  return children;
}

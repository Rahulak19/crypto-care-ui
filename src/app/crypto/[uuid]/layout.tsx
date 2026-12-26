import type { Metadata } from "next";
import type { ReactNode } from "react";

type Props = { params: Promise<{ uuid: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { uuid } = await params;
  let id = uuid;
  try {
    id = decodeURIComponent(uuid);
  } catch {
    /* keep raw segment */
  }
  const name = id
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
  return {
    title: name ? `${name} Price & Chart` : "Coin Details",
    description: `Live price, market statistics, price chart and links for ${name || "this coin"}.`,
  };
}

export default function CoinDetailsLayout({ children }: { children: ReactNode }) {
  return children;
}

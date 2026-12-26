import type { Metadata, Viewport } from "next";
import { Providers } from "./providers";
import ClientLayoutShell from "./client-layout-shell";
import "antd/dist/antd.css";
import "ant-design-draggable-modal/dist/index.css";
import "../styles/App.scss";

export const metadata: Metadata = {
  title: {
    default: "Crypto·Care | Real-Time Crypto Dashboard",
    template: "%s | Crypto·Care",
  },
  description:
    "Track live cryptocurrency prices, compare coins, build custom market screeners and follow the latest crypto news — no account required.",
  applicationName: "Crypto·Care",
  keywords: ["crypto", "cryptocurrency", "bitcoin", "ethereum", "dashboard", "screener", "market data"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0b0f",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://api.coingecko.com" />
        <link rel="dns-prefetch" href="https://api.coingecko.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers>
          <ClientLayoutShell>{children}</ClientLayoutShell>
        </Providers>
      </body>
    </html>
  );
}

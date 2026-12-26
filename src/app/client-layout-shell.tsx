"use client";

import React from "react";
import Header from "../components/ui/Header/Header";

export default function ClientLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="main" tabIndex={-1}>
        <div className="routes">{children}</div>
      </main>
      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <span className="footer__logo" aria-hidden="true">
              ₿
            </span>
            CRYPTO<span className="footer__dot">·</span>CARE
          </div>
          <p className="footer__note">
            Live market data by CoinGecko. News from public crypto feeds. For information only — not
            financial advice.
          </p>
          <p className="footer__copy">© {new Date().getFullYear()} Crypto-Care. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

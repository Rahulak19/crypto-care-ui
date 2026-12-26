"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, Dropdown } from "antd";
import {
  MenuOutlined,
  CloseOutlined,
  UserOutlined,
  PoweroffOutlined,
  DashboardOutlined,
  LineChartOutlined,
  ReadOutlined,
  DollarCircleOutlined,
  StockOutlined,
} from "@ant-design/icons";
import { logout } from "../../user/UserAuth";
import { getStoredToken } from "../../../lib/token";
import classes from "./Header.module.scss";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: <DashboardOutlined /> },
  { href: "/cryptocurrencies", label: "Markets", icon: <StockOutlined /> },
  { href: "/screener", label: "Screener", icon: <LineChartOutlined /> },
  { href: "/news", label: "News", icon: <ReadOutlined /> },
  { href: "/plans", label: "Plans", icon: <DollarCircleOutlined /> },
];

const Header = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  // Auth is optional: read the token on the client and stay in sync with other tabs.
  useEffect(() => {
    const sync = () => setAuthenticated(Boolean(getStoredToken()));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("crypto-care:auth", sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("crypto-care:auth", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock page scroll + close on Escape while the mobile drawer is open.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
  };

  const accountMenu = {
    items: [
      {
        key: "logout",
        icon: <PoweroffOutlined style={{ color: "#ff4d6d" }} />,
        label: <span style={{ color: "#ff4d6d", fontWeight: 600 }}>Sign out</span>,
        onClick: handleLogout,
      },
    ],
  };

  const isActive = (href) =>
    pathname === href || (href !== "/dashboard" && pathname?.startsWith(`${href}/`));

  return (
    <header className={classes.header}>
      <div className={classes.header__content}>
        <Link href="/dashboard" className={classes.logo} aria-label="Crypto Care — go to dashboard">
          <span className={classes.logoMark} aria-hidden="true">
            ₿
          </span>
          <span className={classes.logoText}>
            CRYPTO<span className={classes.logoDot}>·</span>CARE
          </span>
        </Link>

        <nav
          id="main-navigation"
          className={`${classes.nav} ${menuOpen ? classes.navOpen : ""}`}
          aria-label="Main navigation"
        >
          <ul className={classes.navList}>
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`${classes.navLink} ${active ? classes.navLinkActive : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={classes.navIcon} aria-hidden="true">
                      {link.icon}
                    </span>
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className={classes.authActions}>
            {authenticated ? (
              <Dropdown menu={accountMenu} trigger={["click"]} placement="bottomRight">
                <button type="button" className={classes.avatarButton} aria-label="Open account menu">
                  <Avatar size={34} icon={<UserOutlined />} className={classes.avatar} />
                </button>
              </Dropdown>
            ) : (
              <>
                <Link href="/login" className={classes.ghostButton} onClick={() => setMenuOpen(false)}>
                  Sign in
                </Link>
                <Link href="/signup" className={classes.primaryButton} onClick={() => setMenuOpen(false)}>
                  Get started
                </Link>
              </>
            )}
          </div>
        </nav>

        <button
          type="button"
          className={classes.toggle}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
        >
          {menuOpen ? <CloseOutlined /> : <MenuOutlined />}
        </button>
      </div>

      {menuOpen && (
        <div className={classes.backdrop} onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}
    </header>
  );
};

export default Header;

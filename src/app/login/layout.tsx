import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Crypto·Care account. Login is optional — the dashboard works without one.",
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}

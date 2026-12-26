import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create an optional Crypto·Care account to subscribe to a plan.",
};

export default function SignupLayout({ children }: { children: ReactNode }) {
  return children;
}

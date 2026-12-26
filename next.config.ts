import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // @ant-design/icons ships a large barrel file — import only what is used.
    optimizePackageImports: ["@ant-design/icons"],
  },
};

export default nextConfig;

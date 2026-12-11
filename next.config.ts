import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Allow opening the dev server from a phone on LAN / Hotspot / localhost IP (dev only)
  allowedDevOrigins: [
    "192.168.*.*",
    "172.*.*.*",
    "10.*.*.*",
    "127.0.0.1",
    "*.local",
  ],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
